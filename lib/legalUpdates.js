// Validates and applies the changes proposed by the scheduled legal refresh
// (scripts/refresh-db.mjs). Changes go live WITHOUT human review, so these checks
// stand in for a reviewer. Nothing is ever lost: modified and removed rules are
// copied to `archived_rules`, which the app doesn't read.
//
// To undo a change, revert its commit. The refresh remembers which sources it has
// already judged, so it won't re-apply the change from the same source.

export const STATES = { "Himachal Pradesh": "HP", Maharashtra: "MH", Karnataka: "KA", Punjab: "PB" };
const PROPERTY_TYPES = ["agricultural", "residential", "commercial", "industrial"];
const TXN_TYPES = ["sale_deed", "gift_deed", "rent_agreement"];
const KINDS = ["restriction", "check"];
const MAX_DUTY_NOTICES = 3;
const TEXT_FIELDS = ["act", "section", "summary", "who_is_blocked", "what_is_blocked", "permission_process", "penalty_for_violation", "nri_applicability"];
const MIN_QUOTE = 40;
const MAX_AGE_DAYS = 730;
const DAY = 86400000;

const norm = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
const isText = (s) => typeof s === "string" && s.trim().length > 0;

/** The stored rule or national law a change names. */
export const findTarget = (db, id) => [...db.eligibility_rules, ...(db.central_laws || [])].find((r) => r.chunk_id === id);

/**
 * "duty" reports a stamp duty or registration fee change for a state. The rates feed a
 * calculator, so they are never rewritten: a notice is shown beside them instead.
 *
 * @param {object} c { action, target, change, status, date, url, quote, confidence, rule }
 * @param {{url: string, text: string}[]} sources what was actually fetched
 * @returns {string|null} why it was rejected, or null if it may be applied
 */
export function rejectReason(c, sources, db, today) {
  if (!c || !["add", "modify", "remove", "duty"].includes(c.action)) return "unknown action";
  if (!isText(c.change)) return "no change described";
  if (c.confidence !== "high") return "confidence is not high";
  if (c.status !== "in_force") return "not confirmed as in force";

  const time = /^\d{4}-\d{2}-\d{2}$/.test(c.date || "") ? Date.parse(c.date) : NaN;
  if (Number.isNaN(time)) return "no valid date";
  const age = (Date.parse(today) - time) / DAY;
  if (age < 0) return "dated in the future";
  if (age > MAX_AGE_DAYS) return "too old to be a new change";

  const source = sources.find((s) => s.url === c.url);
  if (!source) return "cited a source that was not fetched";
  const quote = norm(c.quote);
  if (quote.length < MIN_QUOTE) return "supporting quote is too short";
  if (!norm(source.text).includes(quote)) return "quote does not appear in the cited source";

  if (c.action === "duty") {
    if (!STATES[c.target]) return "duty change is not for a covered state";
    return (db.stamp_duty?.[c.target]?.recent_changes || []).some((x) => x.source_url === c.url) ? "that duty change is already noted" : null;
  }

  const rules = db.eligibility_rules;
  if (c.action === "add") {
    const r = c.rule || {};
    if (!STATES[r.state]) return "new rule is not for a covered state";
    if (!["act", "summary", "who_is_blocked", "what_is_blocked"].every((k) => isText(r[k]))) return "new rule is incomplete";
    const types = r.property_types_affected;
    if (!Array.isArray(types) || !types.length || !types.every((t) => PROPERTY_TYPES.includes(t))) return "new rule has invalid property types";
    const deals = r.transaction_types_affected;
    if (!Array.isArray(deals) || !deals.length || !deals.every((t) => TXN_TYPES.includes(t))) return "new rule has invalid deal types";
    if (!KINDS.includes(r.kind)) return "new rule does not say if it is a restriction or a check";
    if (isText(r.section) && rules.some((x) => x.state === r.state && norm(x.act) === norm(r.act) && norm(x.section) === norm(r.section))) return "that section already has a rule";
    return null;
  }

  const target = findTarget(db, c.target);
  if (!target) return "target rule does not exist";
  if (c.action === "modify" && !isText(c.rule?.summary)) return "modified rule has no summary";
  if (c.action === "remove" && !target.state) return "national laws can be modified but not removed";
  // With no rules left for a state, the app would wrongly look like "no restrictions".
  if (c.action === "remove" && rules.filter((r) => r.state === target.state).length === 1) return "would leave the state with no rules";
  return null;
}

function cleanFields(rule = {}) {
  const out = {};
  TEXT_FIELDS.forEach((k) => { if (isText(rule[k])) out[k] = rule[k].trim().slice(0, 1500); });
  if (Array.isArray(rule.exceptions)) out.exceptions = rule.exceptions.filter(isText).map((s) => s.slice(0, 400));
  return out;
}

/** Applies one accepted change and returns a new db; the input is not mutated. */
export function applyChange(db, c, today) {
  const evidence = { action: c.action, change: c.change.trim().slice(0, 500), effective_date: c.date, source_url: c.url, quote: c.quote.trim().slice(0, 600), applied_on: today };
  const fresh = { recent_amendments: evidence.change, confidence: "MEDIUM - updated automatically, not reviewed by a person", last_verified: today, auto_update: evidence };
  if (c.action === "duty") {
    const duty = db.stamp_duty[c.target];
    const recent_changes = [evidence, ...(duty.recent_changes || [])].slice(0, MAX_DUTY_NOTICES);
    return { ...db, stamp_duty: { ...db.stamp_duty, [c.target]: { ...duty, recent_changes } }, metadata: { ...db.metadata, last_auto_update: today } };
  }

  const national = (db.central_laws || []).findIndex((r) => r.chunk_id === c.target);
  if (national >= 0) {
    const old = db.central_laws[national];
    const updated = { ...old, ...fresh, relevance: c.rule.summary.trim().slice(0, 1500) };
    // These describe the old law, so they can't be carried over.
    ["key_sections", "penalty", "note", "check_title", "check_how"].forEach((k) => delete updated[k]);
    if (isText(c.rule.penalty_for_violation)) updated.penalty = c.rule.penalty_for_violation.trim().slice(0, 1500);
    return {
      ...db,
      central_laws: db.central_laws.with(national, updated),
      archived_rules: [...(db.archived_rules || []), { archived_on: today, reason: evidence, rule: old }],
      metadata: { ...db.metadata, last_auto_update: today },
    };
  }

  const rules = [...db.eligibility_rules];
  const archived = [...(db.archived_rules || [])];

  if (c.action === "add") {
    const prefix = `${STATES[c.rule.state]}-AUTO-${today.replaceAll("-", "")}-`;
    let n = 1;
    while ([...rules, ...archived.map((a) => a.rule)].some((r) => r.chunk_id === prefix + n)) n++;
    rules.push({ chunk_id: prefix + n, state: c.rule.state, category: "automatic_update", kind: c.rule.kind, property_types_affected: c.rule.property_types_affected, transaction_types_affected: c.rule.transaction_types_affected, ...cleanFields(c.rule), ...fresh, related_chunks: [] });
  } else {
    const i = rules.findIndex((r) => r.chunk_id === c.target);
    archived.push({ archived_on: today, reason: evidence, rule: rules[i] });
    if (c.action === "remove") rules.splice(i, 1);
    else {
      const updated = { ...rules[i], ...cleanFields(c.rule), ...fresh, act: rules[i].act, section: rules[i].section };
      // These quote or illustrate the old law, so they can't be carried over.
      ["section_text_excerpt", "case_law_anchor", "check_title", "check_how"].forEach((k) => delete updated[k]);
      rules[i] = updated;
    }
  }
  return { ...db, eligibility_rules: rules, archived_rules: archived, metadata: { ...db.metadata, last_auto_update: today } };
}
