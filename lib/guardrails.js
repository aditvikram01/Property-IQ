// Guardrails around the AI's answers. The AI writes explanations; it does not get
// to decide facts. Pure functions, no network.
//
// Eligibility (applyEligibilityGuardrails):
//   - The rule engine alone can declare a serious block, and its blocks always show.
//   - An AI finding must name a rule it was actually given, or it is dropped.
//   - Citations and links are filled in from our database, never from the AI.
//   - Standard property checks come ready-written from the database, not the AI.
//   - The verdict is computed from the surviving findings, not taken from the AI.
// Contracts (applyContractGuardrails):
//   - Risks found by our fixed rules (contractRules.js) always show, rated high.
//   - A finding the AI itself ruled out on re-reading the contract is dropped.
//   - Quotes must appear in the contract; laws must appear in the supplied sources.

import { buildLocalEligibilityReport } from "../src/lib/eligibilityReport.js";

const RANK = { low: 1, medium: 2, high: 3, critical: 4 };
const LEVEL = ["low", "low", "medium", "high", "critical"];
const isText = (s) => typeof s === "string" && s.trim().length > 0;
const norm = (s) => String(s || "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const NRI_TALK = /\b(NRIs?|OCIs?|PIOs?|FEMA|RBI|non[- ]resident indians?)\b/i;

// Rule-engine check → the stored rule it enforces.
export const RULE_FOR = {
  HP118: "HP-LR-001", HP118_PROOF: "HP-LR-001", HP118_BUILT: "HP-LR-001",
  MH63: "MH-LR-001", MH63_PROOF: "MH-LR-001", MH55: "MH-RC-001",
  KA5: "KA-LR-003", PB4: "PB-RC-001",
  FEMA: "CENTRAL-FEMA-001", MINOR: "CENTRAL-MINOR-001", LEASE_REG: "CENTRAL-REG-001",
};

/** Everything the AI may cite, keyed by the id it must quote. */
export function citableRules(ctx) {
  const out = new Map();
  const add = (id, legalBasis, url = "", auto = false, mayRestrict = false) => out.set(id, { legalBasis, url, auto, mayRestrict });
  ctx.eligibility_rules.forEach((r) => add(r.chunk_id, `${r.act}${r.section ? `, ${r.section}` : ""}`, r.auto_update?.source_url || r.source_url || "", Boolean(r.auto_update) && r.kind !== "check", r.kind !== "check"));
  ctx.definitions.forEach((d) => add(d.chunk_id, d.source || d.term));
  ctx.central_laws.forEach((c) => add(c.chunk_id, `${c.act}, ${c.year}${c.key_sections ? ` (${c.key_sections})` : ""}`, c.auto_update?.source_url || c.source_url));
  if (ctx.stamp_duty) add("STAMP-DUTY", `${ctx.state} stamp duty rates`);
  if (ctx.jurisdiction) add("JURISDICTION", `${ctx.state} registration jurisdiction rules`);
  if (ctx.languages) add("LANGUAGE", `${ctx.state} registration language rules`);
  return out;
}

function engineFindings(form, ctx) {
  const stored = new Map([...ctx.eligibility_rules, ...ctx.central_laws].map((r) => [r.chunk_id, r]));
  const local = buildLocalEligibilityReport(form);
  const findings = [...local.blockers, ...local.notes.filter((n) => n.level === "MEDIUM")].map((r) => {
    const ruleId = RULE_FOR[r.code] || null;
    const f = { ruleId, severity: r.level.toLowerCase(), title: r.title, explanation: r.body, legalBasis: r.source, source: r.lawLink || null };
    // The scheduled refresh changed or removed this law, so the engine's hard-coded
    // version may be out of date. Don't claim a hard block, but don't wave it through.
    const rule = ruleId && stored.get(ruleId);
    if (ruleId && f.severity === "critical" && (!rule || rule.auto_update)) {
      return { ...f, severity: "high", title: "The law on this changed recently, so get it confirmed before you pay.", explanation: `This purchase was blocked under the earlier rule. ${rule?.auto_update ? `A recent change was found: ${rule.auto_update.change} ` : ""}Ask a registered advocate to confirm how it applies to you.`, source: rule?.auto_update?.source_url || f.source };
    }
    return f;
  });
  return { local, findings };
}

/**
 * @param {object} ai the AI's parsed report
 * @param {object} form
 * @param {object} ctx retrieveContext(form)
 */
export function applyEligibilityGuardrails(ai, form, ctx) {
  const citable = citableRules(ctx);
  const { local, findings: engine } = engineFindings(form, ctx);
  const enforced = new Set(engine.map((f) => f.ruleId).filter(Boolean));
  const checks = (ctx.checks || []).filter((c) => !enforced.has(c.chunk_id));
  const covered = new Set(checks.map((c) => c.chunk_id));
  const removed = [];
  const offTopic = (...texts) => !ctx.isNRI && NRI_TALK.test(texts.join(" "));

  const aiFindings = [];
  for (const f of Array.isArray(ai.findings) ? ai.findings : []) {
    const rule = citable.get(f?.ruleId);
    if (!rule || !isText(f.title) || !isText(f.explanation)) { removed.push("not tied to a stored rule"); continue; }
    if (offTopic(f.title, f.explanation)) { removed.push("about NRIs, but the buyer is not one"); continue; }
    if (enforced.has(f.ruleId)) { removed.push("already covered by the rule engine"); continue; }
    if (covered.has(f.ruleId)) { removed.push("already a standard check"); continue; }
    // If the engine didn't block, the AI may only raise it as something to check.
    // Automatically updated rules are the exception: the engine doesn't know them.
    const max = rule.auto ? RANK.high : rule.mayRestrict ? RANK.medium : RANK.low;
    const severity = LEVEL[Math.min(RANK[String(f.severity).toLowerCase()] || RANK.medium, max)];
    aiFindings.push({ ruleId: f.ruleId, severity, title: f.title.trim(), explanation: f.explanation.trim(), legalBasis: rule.legalBasis, source: rule.url || null });
  }

  const standard = checks.map((c) => ({ ruleId: c.chunk_id, severity: "low", title: c.check_title, explanation: c.check_how, legalBasis: citable.get(c.chunk_id)?.legalBasis || c.act, source: citable.get(c.chunk_id)?.url || null }));
  const findings = [...engine, ...aiFindings, ...standard].sort((a, b) => RANK[b.severity] - RANK[a.severity]);
  const verdict = (findings[0]?.severity || "low").toUpperCase();

  // The AI's own words are only kept if it reached the same verdict.
  const aiVerdict = String(ai.verdict || "").toUpperCase().replace("CLEAR", "LOW");
  const agrees = aiVerdict === verdict && isText(ai.summary) && !offTopic(ai.summary);
  const summary = agrees ? ai.summary.trim()
    : verdict === local.top ? local.verdict.headline
    : verdict === "HIGH" ? "There is a serious point you need to clear before you go ahead. Read the first item below before you pay anything."
    : "No outright block came up, but there are points to check before you go ahead, listed below.";

  const urls = new Set([...[...citable.values()].map((r) => r.url), ...ctx.guides.map((g) => g.url), ...findings.map((f) => f.source)].filter(Boolean));
  const sources = (Array.isArray(ai.sources) ? ai.sources : []).filter((s) => s && isText(s.title) && urls.has(s.url));
  const known = new Set(sources.map((s) => s.url));
  findings.forEach((f) => { if (f.source && !known.has(f.source)) { known.add(f.source); sources.push({ title: f.legalBasis, url: f.source }); } });

  const steps = (Array.isArray(ai.actionPlan) ? ai.actionPlan : []).filter((s) => s && isText(s.step) && !offTopic(s.step, s.detail));
  const exceptions = (Array.isArray(ai.exceptions) ? ai.exceptions : []).filter((e) => isText(e) && !offTopic(e));
  return {
    ...ai, verdict, summary, findings, sources, exceptions, actionPlan: steps,
    confidence: ["high", "medium", "low"].includes(ai.confidence) ? ai.confidence : "low",
    guardrails: { aiVerdict: aiVerdict || null, corrected: aiVerdict !== verdict, removed },
  };
}

/**
 * @param {object} risk the AI's parsed risk report
 * @param {string} contract
 * @param {string} grounding the legal sources the AI was given
 * @param {object[]} fixed fixedContractRisks(contract)
 * @param {string} language what the reader chose
 */
export function applyContractGuardrails(risk, contract, grounding, fixed = [], language = "English") {
  const text = norm(contract);
  const laws = norm(grounding);
  const all = (Array.isArray(risk?.findings) ? risk.findings : []).filter((f) => f && isText(f.risk) && isText(f.why));
  const ruledOut = (f) => String(f.stillARisk) === "false";
  const matches = (f, hit) => {
    const quote = norm(f.clauseQuote), ours = norm(hit.clauseQuote);
    return f.ruleId === hit.ruleId || (quote.length > 10 && (ours.includes(quote) || quote.includes(ours)));
  };

  // Our rules decide these. The AI's words are used only to translate them.
  const certain = fixed.map(({ ruleId, ...hit }) => {
    const said = language === "English" ? null : all.find((f) => f.ruleId === ruleId && !ruledOut(f));
    return said ? { ...hit, risk: said.risk, why: said.why, suggestion: isText(said.suggestion) ? said.suggestion : hit.suggestion } : hit;
  });

  const rest = all.filter((f) => !ruledOut(f) && !fixed.some((hit) => matches(f, hit))).map((raw) => {
    const f = { ...raw };
    ["crossCheck", "stillARisk", "ruleId"].forEach((k) => delete f[k]);
    const quote = norm(f.clauseQuote);
    const law = norm(f.legalBasis);
    return {
      ...f,
      clauseQuote: quote && text.includes(quote) ? f.clauseQuote : "",
      legalBasis: law.length > 5 && laws.includes(law) ? f.legalBasis : null,
    };
  });
  return { ...risk, summary: isText(risk?.summary) ? risk.summary : "", findings: [...certain, ...rest] };
}
