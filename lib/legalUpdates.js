// Publishing gate for the nightly legal refresh (scripts/refresh-db.mjs).
//
// Updates go live WITHOUT human review, so these checks stand in for the
// reviewer. An accepted update is ADDED to a rule's `auto_updates`; the original
// verified rule text is never rewritten.
//
// To withdraw a bad update, set `"disabled": true` on it instead of deleting it:
// it stops being used, and the next refresh won't add it back.

const MIN_QUOTE = 40;
const MAX_AGE_DAYS = 730;
const DAY = 86400000;
const norm = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();

/**
 * @param {object} c candidate from the AI: { change, status, date, url, quote, confidence }
 * @param {{url: string, text: string}[]} sources what was actually fetched
 * @param {object[]} existing the rule's current auto_updates
 * @param {string} today YYYY-MM-DD
 * @returns {string|null} why it was rejected, or null if it may be published
 */
export function rejectReason(c, sources, existing, today) {
  if (!c || !norm(c.change)) return "no change described";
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

  const isDoc = /indiankanoon\.org\/doc\//.test(c.url);
  if (existing.some((u) => norm(u.quote) === quote || (isDoc && u.source_url === c.url))) return "already recorded";
  return null;
}

export function toUpdate(c, today) {
  return {
    summary: String(c.change).trim().slice(0, 500),
    effective_date: c.date,
    source_url: c.url,
    quote: String(c.quote).trim().slice(0, 600),
    added_on: today,
  };
}

/** Updates that should reach users. */
export function activeUpdates(rule) {
  return (rule.auto_updates || []).filter((u) => !u.disabled);
}
