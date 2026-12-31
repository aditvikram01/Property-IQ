import { test } from "node:test";
import assert from "node:assert/strict";
import { fixedContractRisks, sentences } from "./contractRules.js";
import { applyContractGuardrails } from "./guardrails.js";
import { OUTPUT_LANGUAGES } from "../src/lib/understand.js";

const RENT = "LEAVE AND LICENSE AGREEMENT at Pune, Maharashtra between Licensor and Licensee. ";
const HP_RENT = "RENT AGREEMENT at Shimla, Himachal Pradesh between Landlord and Tenant. ";
const SALE = "AGREEMENT TO SELL at Ludhiana, Punjab between Vendor and Purchaser. ";
const DEED = "SALE DEED at Mysuru, Karnataka between Vendor and Purchaser. ";
const ids = (t) => fixedContractRisks(t).map((r) => r.ruleId);

const BAD = [
  [RENT, "The security deposit of Rs. 1,50,000 is non-refundable under any circumstances.", "DEPOSIT_LOST"],
  [RENT, "The Licensee pays a non-refundable security deposit of Rs 50,000.", "DEPOSIT_LOST"],
  [RENT, "The deposit shall not be returned to the Licensee.", "DEPOSIT_LOST"],
  [RENT, "The deposit shall stand forfeited for any reason.", "DEPOSIT_LOST"],
  [SALE, "The Purchaser pays an advance of Rs 20,00,000 today, which is forfeited if the sale does not happen for any reason.", "ADVANCE_LOST"],
  [SALE, "The earnest money is non-refundable.", "ADVANCE_LOST"],
  [HP_RENT, "The Landlord may ask the Tenant to leave the same day without giving a reason.", "EVICT_NO_NOTICE"],
  [HP_RENT, "The Landlord may terminate this agreement at any time without any prior notice.", "EVICT_NO_NOTICE"],
  [HP_RENT, "The Tenant shall vacate on demand without notice.", "EVICT_NO_NOTICE"],
  [HP_RENT, "The owner can evict the tenant without reason or notice.", "EVICT_NO_NOTICE"],
  [SALE, "Ownership passes by General Power of Attorney and no sale deed will be registered.", "GPA_SALE"],
  [SALE, "The property is transferred through a registered GPA.", "GPA_SALE"],
  [DEED, "This sale is executed and completed through a General Power of Attorney dated 10th May 2026 granted by the Seller.", "GPA_SALE"],
  [RENT, "This agreement shall not be registered as it is below 12 months.", "SKIPS_REGISTRATION"],
  [RENT, "The parties agree not to register this agreement.", "SKIPS_REGISTRATION"],
  ["RENT AGREEMENT at Ludhiana, Punjab. ", "This agreement does not require registration.", "SKIPS_REGISTRATION"],
  [HP_RENT, "The lease is for 36 months. This lease shall not be registered.", "SKIPS_REGISTRATION"],
  [DEED, "This deed will not be registered.", "SKIPS_REGISTRATION"],
  [SALE, "No sale deed shall be executed.", "SKIPS_REGISTRATION"],
];
test("each serious clause is caught, rated high and quoted exactly", () => {
  for (const [head, clause, id] of BAD) {
    const [hit, ...rest] = fixedContractRisks(head + clause);
    assert.equal(hit?.ruleId, id, clause);
    assert.equal(rest.length, 0, `${clause} ${rest.map((r) => r.ruleId)}`);
    assert.equal(hit.severity, "high");
    assert.ok((head + clause).includes(hit.clauseQuote), clause);
  }
});

const FAIR = [
  [RENT, "The Licensee has paid a refundable deposit of Rs 50,000, to be returned within 7 days of vacating, less unpaid fees."],
  [RENT, "The deposit shall not be refunded until the Licensee hands over the keys."],
  [RENT, "The deposit shall not be treated as non-refundable."],
  [RENT, "The Licensee pays a non-refundable cleaning fee of Rs 1,000 and a refundable deposit of Rs 50,000."],
  [RENT, "The licence fee is payable in advance and is non-refundable."],
  [RENT, "This agreement shall be registered by the Licensor."],
  [RENT, "If this agreement is not registered within four months, the Licensor shall bear the penalty."],
  [RENT, "This agreement shall not be valid unless registered."],
  [RENT, "The Licensor may enter with 24 hours' notice."],
  [HP_RENT, "The Landlord shall not evict the Tenant without notice."],
  [HP_RENT, "The Tenant shall not leave the premises without notice to the Landlord."],
  [HP_RENT, "The Landlord may terminate without assigning any reason by giving one month's notice."],
  [HP_RENT, "Either party may end this agreement with one month's written notice."],
  [HP_RENT, "The lease is for 11 months. This lease shall not be registered."],
  [SALE, "If the Purchaser fails to pay the balance for any reason, the advance shall be forfeited."],
  [SALE, "The advance shall be refunded in full if the Vendor backs out for any reason."],
  [SALE, "This agreement to sell shall not be registered at this stage."],
  [DEED, "The sale is made by the Vendor represented by his power of attorney holder Shri Rao."],
  [DEED, "The Vendor sells the house through a power of attorney dated 10 May 2026 in favour of Shri Rao."],
  [DEED, "The property is not being sold by power of attorney."],
  [DEED, "The Vendor will compensate the Purchaser if the title proves defective."],
];
test("fair and conditional clauses that use similar words are left alone", () => {
  for (const [head, clause] of FAIR) assert.deepEqual(ids(head + clause), [], clause);
});

test("the law named depends on the state", () => {
  const law = (t) => fixedContractRisks(t)[0].legalBasis;
  assert.match(law(`${RENT}This agreement shall not be registered.`), /Maharashtra Rent Control Act/);
  assert.match(law("RENT AGREEMENT at Ludhiana, Punjab. This agreement shall not be registered."), /Punjab Rent Act/);
  assert.deepEqual(ids("RENT AGREEMENT at village Rampur, Punjab. This agreement shall not be registered."), []);
});

test("clauses are found across line breaks and quoted without their number", () => {
  const t = `${RENT}\n3. The security deposit of Rs. 1,50,000 is\nnon-refundable.\n4. Rent is Rs 5,000.`;
  assert.equal(fixedContractRisks(t)[0].clauseQuote, "The security deposit of Rs. 1,50,000 is\nnon-refundable.");
  assert.ok(sentences(t).includes("Rent is Rs 5,000."));
});

test("a fixed risk always shows as high, whatever the AI said", () => {
  const text = `${RENT}The security deposit is non-refundable. The Licensor may enter without notice.`;
  const fixed = fixedContractRisks(text);
  const ai = (patch) => ({ risk: "AI title", why: "AI why", severity: "medium", clauseQuote: "The security deposit is non-refundable.", legalBasis: null, ...patch });
  const other = ai({ risk: "Entry", clauseQuote: "The Licensor may enter without notice." });
  const run = (findings) => applyContractGuardrails({ summary: "", findings }, text, "law", fixed).findings;

  // Missed, ruled out or under-rated by the AI: same result, once, in our words.
  for (const findings of [[other], [ai({ stillARisk: false }), other], [ai(), other], [ai({ clauseQuote: "", ruleId: "DEPOSIT_LOST" }), other]]) {
    const out = run(findings);
    assert.deepEqual(out.map((f) => [f.risk, f.severity]), [[fixed[0].risk, "high"], ["Entry", "medium"]]);
  }
  assert.equal("ruleId" in run([])[0], false);
});

test("every fixed risk is translated into every language the page offers", () => {
  const scripts = { Hindi: /[\u0900-\u097F]/, Marathi: /[\u0900-\u097F]/, Punjabi: /[\u0A00-\u0A7F]/, Kannada: /[\u0C80-\u0CFF]/ };
  assert.deepEqual(OUTPUT_LANGUAGES.map((l) => l.label).filter((l) => l !== "English").sort(), Object.keys(scripts).sort());
  for (const [language, script] of Object.entries(scripts)) for (const [head, clause, id] of BAD) {
    const [hit] = fixedContractRisks(head + clause, language);
    assert.equal(hit.ruleId, id);
    for (const k of ["risk", "why", "suggestion"]) assert.match(hit[k], script, `${language} ${id} ${k}`);
  }
});
