// Picks the stored laws that apply to one buyer. Plain filtering, no AI. Shared by
// the AI's context (ragAgent.js), the guardrails and the browser's own report.

import { RAG_DB } from "./ragDatabase.js";

const PROPERTY = { Agricultural: "agricultural", Residential: "residential", Commercial: "commercial", Industrial: "industrial" };

function mapTxn(t) {
  if (/gift/i.test(t || "")) return "gift_deed";
  if (/rent|lease|licen/i.test(t || "")) return "rent_agreement";
  return "sale_deed";
}

export function profileOf(form) {
  return {
    state: form.propertyState,
    propType: PROPERTY[form.propType] || String(form.propType || "").toLowerCase(),
    txn: mapTxn(form.txnType),
    isNRI: form.buyerType === "NRI / OCI",
  };
}

/** Does this stored law matter here? A field that is missing means "applies to all". */
export function appliesTo(law, p) {
  return (!law.state || law.state === "ALL" || law.state === p.state)
    && (!law.states || law.states.includes(p.state))
    && (!law.property_types_affected || law.property_types_affected.includes(p.propType))
    && (!law.transaction_types_affected || law.transaction_types_affected.includes(p.txn))
    // A law can cover sales of every property type but rentals of only some.
    && (p.txn !== "rent_agreement" || !law.rent_property_types_affected || law.rent_property_types_affected.includes(p.propType))
    && (law.buyer !== "nri" || p.isNRI);
}

export const definitionsFor = (p) => RAG_DB.definitions.filter((d) => appliesTo(d, p));
export const rulesFor = (p) => RAG_DB.eligibility_rules.filter((r) => r.state === p.state && appliesTo(r, p));
export const centralLawsFor = (p) => RAG_DB.central_laws.filter((c) => appliesTo(c, p));

const MAX_CHECKS = 6;
// Title problems hurt the most buyers, so that check comes first, then state-specific ones.
const FIRST = ["CENTRAL-TPA-001"];

/** Ready-written "check this about the property" points, straight from the database. */
export function checksFor(rules, central, p) {
  const shown = (c) => c.check_title && (!c.show_for || (c.show_for.states.includes(p.state) && c.show_for.property_types.includes(p.propType)));
  const all = [...rules, ...central].filter(shown);
  return [...all.filter((c) => FIRST.includes(c.chunk_id)), ...all.filter((c) => !FIRST.includes(c.chunk_id))].slice(0, MAX_CHECKS);
}
