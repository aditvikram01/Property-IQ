// Fixed rules for the most serious contract risks. Plain pattern matching, no AI:
// a match is always reported, always "high". English contracts only.
//
// Each rule prefers to miss an unusual wording (the AI may still catch it) over
// flagging a fair clause, so conditional and negated sentences are skipped.

import { detectStateAndType } from "../src/lib/understand.js";
import { RISK_TEXT } from "./contractRulesText.js";

const LANDLORD = "(?:landlord|landlady|lessor|licensor|owner)";
const TENANT = "(?:tenant|lessee|licensee|occupant)";
const GAP = "(?:(?!\\b(?:not|never|cannot|no)\\b)[^.]){0,100}?"; // nearby, with no "not" between
const NO_NOTICE = "(?:without\\s+(?:(?:any\\s+|a\\s+)?(?:reason|cause)\\s+(?:or|and)\\s+)?(?:(?:giving|serving|issuing|any|a|prior|written|advance|formal|further)\\s+){0,4}notice|(?:on\\s+)?the\\s+same\\s+day)";
const re = (s) => new RegExp(s, "i");

const CONDITIONAL = /\b(if|unless|until|till|except|provided|in case|in the event|failing|where|before|save)\b/i;
const NEVER_BACK = /\bnon[- ]?refundable\b|\bnot\s+(?:be\s+)?(?:refundable|refunded|returned|returnable)\b|\bno\s+refund\b/i;
const NOT_NON_REFUNDABLE = /\b(?:not|never)\s+(?:be\s+)?(?:treated\s+as\s+)?non[- ]?refundable|(?<!non[- ]?)(?<!not )(?<!not be )\brefundable\b/i;
const ANY_REASON = /\b(?:for\s+any\s+reason|for\s+whatever\s+reason|under\s+any\s+circumstances?|under\s+no\s+circumstances|in\s+any\s+(?:event|case)|in\s+all\s+cases|whatsoever|regardless|irrespective)\b/i;

const DEPOSIT = /\bdeposit\b/i;
const DEPOSIT_LOST = /\bdeposit\b[^.]{0,90}\b(?:non[- ]?refundable|not\s+(?:be\s+)?(?:refund|return)|forfeit)|\bnon[- ]?refundable\s+(?:(?!and\b)\w+\s+){0,3}deposit\b|\bno\s+refund\s+of\s+(?:the\s+)?(?:\w+\s+)?deposit\b/i;
const ADVANCE = /(?<!\bin\s)\badvance\b(?!\s+(?:rent|notice|licen|payment\s+of\s+rent))|\bearnest\s+money\b|\btoken\s+(?:money|amount)\b|\bbooking\s+amount\b/i;
const BUYER_DEFAULT = /\b(?:purchaser|buyer|vendee)(?:'s)?\s+(?:own\s+)?(?:fails|defaults?|backs|withdraws|refuses|cancels|does\s+not|breach)/i;

const LANDLORD_ENDS = re(`\\b${LANDLORD}\\b${GAP}\\b(?:evict|terminate|cancel|remove|ask|require|end\\s+th|take\\s+(?:back\\s+)?possession)${GAP}\\b${NO_NOTICE}`);
const TENANT_OUT = re(`\\b${TENANT}\\s+(?:shall|must|will|may|can)\\s+(?:be\\s+(?:evicted|removed|asked\\s+to\\s+(?:leave|vacate))|vacate|leave)\\b[^.]{0,80}\\b${NO_NOTICE}`);
const TENANT_DEFAULT = /\b(?:breach|default|non[- ]?payment|fails?\s+to|violat|misuse)/i;

const GPA = /\b(?:ownership|title|property|sale|transfer|house|flat|plot|land)\b[^.]{0,60}\b(?:by|through|via|under|on\s+the\s+basis\s+of|by\s+virtue\s+of|by\s+way\s+of)\s+(?:(?:a|an|the|this|registered|unregistered|notarised|notarized|irrevocable|general|special)\s+){0,4}(?:power\s+of\s+attorney|gpa\b)/i;
const GPA_AGENT = /\b(?:holder|represented|acting|constituted|on\s+behalf|agent|executed\s+by)\b/i;
// "The Vendor sells through a power of attorney dated ..." may only say who signs a
// proper deed. It is a problem when the sale itself is completed that way.
const GPA_COMPLETES = /\b(?:sale|ownership|title|transfer)\b[^.]{0,40}\b(?:completed|effected|pass(?:es|ed)?|transferred|vests?)\b/i;

const NOT_REGISTERED = (subject) => re(`\\b${subject}\\b[^.]{0,60}\\b(?:shall|will|need|needs|is|does|do|may|would|must)\\s+not\\s+(?:\\w+\\s+){0,4}?(?:registered|registration|register)\\b`);
const NO_REGISTRATION = /\bno\s+registration\s+(?:is|will|shall|of)\b|\bagree[sd]?\s+not\s+to\s+register\b/i;
const NO_DEED = /\bno\s+(?:registered\s+)?(?:sale|gift|conveyance)\s+deed\b[^.]{0,40}\b(?:registered|executed|required|needed|necessary|made)\b/i;
const AGREEMENT_SKIPS = NOT_REGISTERED("(?:agreement|lease|licen[cs]e|document|deed)");
const DEED_SKIPS = NOT_REGISTERED("(?:deed|conveyance)");

/** Longest term stated for the agreement itself, in months. 0 if none is stated. */
function termMonths(text) {
  const found = [...text.matchAll(/\b(?:lease|licen[cs]e|tenancy|agreement|term)\b[^.]{0,40}?\b(\d{1,3})\s*(?:\([^)]*\)\s*)?(month|year)/gi)];
  return Math.max(0, ...found.map((m) => Number(m[1]) * (/year/i.test(m[2]) ? 12 : 1)));
}

/** The law that makes registering this rental compulsory, or null if none clearly does. */
function rentalRegistrationLaw(doc) {
  if (doc.state === "MAHARASHTRA") return "Maharashtra Rent Control Act, 1999, Section 55";
  // Only urban tenancies in Punjab fall under the 1995 Act.
  if (doc.state === "PUNJAB" && !/\b(?:village|rural)\b/i.test(doc.text)) return "Punjab Rent Act, 1995, Sections 4 and 20";
  return termMonths(doc.text) > 12 ? "Registration Act, 1908, Section 17" : null;
}

const RULES = [
  {
    id: "DEPOSIT_LOST",
    test: (s) => DEPOSIT.test(s) && DEPOSIT_LOST.test(s) && !NOT_NON_REFUNDABLE.test(s) && (NEVER_BACK.test(s) ? !CONDITIONAL.test(s) : ANY_REASON.test(s)),
    risk: "You can never get your deposit back",
    why: "This clause lets the owner keep the whole deposit even if you pay everything you owe and leave the place undamaged. A deposit is meant to be returned after fair deductions.",
    suggestion: "Do not sign until this says the deposit is refundable, lists what can be deducted, and gives a date for returning it.",
    improvedClause: "The security deposit is refundable and shall be returned within 15 days of vacating the premises, less unpaid dues and the cost of damage beyond normal wear and tear, supported by bills.",
  },
  {
    id: "ADVANCE_LOST",
    test: (s) => ADVANCE.test(s) && !DEPOSIT.test(s) && !BUYER_DEFAULT.test(s) && !NOT_NON_REFUNDABLE.test(s)
      && ((/\bforfeit/i.test(s) && ANY_REASON.test(s)) || (NEVER_BACK.test(s) && (ANY_REASON.test(s) || !CONDITIONAL.test(s)))),
    risk: "You lose your advance even if the sale fails through no fault of yours",
    why: "As written, the buyer loses the whole advance whatever the reason, including when the seller backs out or the title turns out to be bad.",
    suggestion: "Ask for the advance to be refunded in full if the seller backs out or the title is not clear. Limit any loss to cases where the buyer is at fault.",
    improvedClause: "If the sale does not take place because of the Vendor's default or a defect in title, the Vendor shall refund the entire advance within 15 days. Only if the Purchaser defaults without lawful reason may the Vendor retain a reasonable part of the advance as compensation.",
  },
  {
    id: "EVICT_NO_NOTICE",
    applies: (doc) => doc.rental,
    test: (s) => (LANDLORD_ENDS.test(s) || TENANT_OUT.test(s)) && !TENANT_DEFAULT.test(s) && !/\beither\s+party\b/i.test(s),
    law: (doc) => (rentalRegistrationLaw(doc)?.startsWith("Punjab") ? "Punjab Rent Act, 1995, Sections 4 and 20" : null),
    risk: "You can be made to leave without notice",
    why: "The owner could end the agreement and ask you to leave at once, even if you have paid on time and done nothing wrong.",
    suggestion: "Ask for a written notice period of at least one month that applies equally to both sides.",
    improvedClause: "Either party may end this agreement by giving the other at least one month's written notice.",
  },
  {
    id: "GPA_SALE",
    applies: (doc) => !doc.rental,
    test: (s) => GPA.test(s) && !GPA_AGENT.test(s) && (!/\bdated\b/i.test(s) || GPA_COMPLETES.test(s)) && !/\b(?:not|never|cannot)\b[^.]{0,60}(?:power\s+of\s+attorney|gpa)/i.test(s),
    law: () => "Transfer of Property Act 1882, Section 54; Suraj Lamp & Industries Pvt. Ltd. v. State of Haryana, (2012) 1 SCC 656",
    risk: "A power of attorney does not make you the owner",
    why: "Property is sold only by a registered sale deed. If you pay on a power of attorney, the seller can still be the legal owner and you could lose both the money and the property.",
    suggestion: "Do not pay until the seller agrees to sign and register a sale deed in your name.",
    improvedClause: "The Vendor shall execute a sale deed in favour of the Purchaser and present it for registration before the Sub-Registrar on payment of the balance price.",
  },
  {
    id: "SKIPS_REGISTRATION",
    test: (s, doc) => {
      if (NO_DEED.test(s)) return !CONDITIONAL.test(s);
      if (CONDITIONAL.test(s)) return false;
      if (doc.rental) return Boolean(rentalRegistrationLaw(doc)) && (AGREEMENT_SKIPS.test(s) || NO_REGISTRATION.test(s));
      // An agreement to sell is not always compulsorily registrable; a deed is.
      return DEED_SKIPS.test(s) || (NO_REGISTRATION.test(s) && !/agreement\s+to\s+sell/i.test(doc.text));
    },
    law: (doc) => (doc.rental ? rentalRegistrationLaw(doc) : "Registration Act, 1908, Section 17"),
    risk: "This document has to be registered, but the clause says it will not be",
    why: "The law requires this kind of document to be registered. Without that, you may not be able to rely on it in court if there is a dispute.",
    suggestion: "Remove this clause and register the document at the Sub-Registrar's office. Agree in writing who pays the cost.",
    improvedClause: "This document shall be registered with the competent Sub-Registrar within the time allowed by law, and the cost shall be shared as the parties agree.",
  },
];

/** Splits into sentences, keeping each exactly as written so the page can highlight it. */
export function sentences(text) {
  const marked = String(text)
    // Not after "Rs." and similar, nor after a clause number such as "3."
    .replace(/(?<!\b(?:Rs|No|Nos|Sr|Mr|Mrs|Ms|Dr|Smt|Sh|Shri|Sec|Art|St|Cl))(?<!(?:^|[.;:\n])\s*\d{1,2})([.;])(?=\s)/gi, "$1\u0000")
    .replace(/\n(?=\s*(?:\n|\(?(?:\d{1,2}|[a-z])[.)]\s))/gi, "\n\u0000");
  return marked.split("\u0000").map((s) => s.trim().replace(/^\(?(?:\d{1,2}(?:\.\d+)*|[a-z])[.)]\s+/i, "")).filter((s) => s.length > 10);
}

/** @returns {{ruleId, clauseQuote, risk, why, suggestion, improvedClause, legalBasis, severity, clauseRef}[]} */
export function fixedContractRisks(text, language = "English") {
  const { state, docType } = detectStateAndType(text);
  const doc = { text: String(text), state, rental: /lease|rent|licen[cs]e/i.test(docType || "") };
  const parts = sentences(text);
  const hits = [];
  for (const rule of RULES) {
    if (rule.applies && !rule.applies(doc)) continue;
    // Contracts wrap lines mid-sentence, and the patterns read "." as the end of a
    // sentence, so match on single-spaced text without the dots of "Rs." or "G.P.A.".
    const quote = parts.find((s) => rule.test(s.replace(/\s+/g, " ").replace(/\.(?!$)/g, ""), doc));
    if (!quote) continue;
    // "Ownership passes by GPA and no sale deed will be registered" is one problem.
    if (rule.id === "SKIPS_REGISTRATION" && hits.some((h) => h.ruleId === "GPA_SALE" && h.clauseQuote === quote)) continue;
    const { id, improvedClause } = rule;
    const [risk, why, suggestion] = RISK_TEXT[language]?.[id] || [rule.risk, rule.why, rule.suggestion];
    hits.push({ ruleId: id, clauseRef: risk, clauseQuote: quote, risk, severity: "high", why, suggestion, improvedClause, legalBasis: rule.law?.(doc) || null });
  }
  return hits;
}
