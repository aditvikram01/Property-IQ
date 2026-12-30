import { test } from "node:test";
import assert from "node:assert/strict";
import { applyEligibilityGuardrails, applyContractGuardrails } from "./guardrails.js";
import { retrieveContext, buildContextString } from "./ragAgent.js";
import { toEligibilityForm, buildLocalEligibilityReport } from "../src/lib/eligibilityReport.js";

const OUT = "Outside municipal / rural limits";
const form = (p) => toEligibilityForm({ from: "pb", to: "hp", txnType: "Sale Deed (Property Purchase)", propType: "Agricultural", municipalStatus: OUT, buyerType: "Indian Resident", gender: "Male", age: "35", buyingCapacity: "Individual", agri: "no", gpa: "no", ...p });
const run = (p, ai, patch = (c) => c) => { const f = form(p); return applyEligibilityGuardrails({ verdict: "LOW", summary: "All fine.", confidence: "high", findings: [], ...ai }, f, patch(retrieveContext(f))); };
const finding = (ruleId, severity, title = "A point.", explanation = "Some detail.") => ({ ruleId, severity, title, explanation, legalBasis: "Invented Act, 1999", source: "https://fake.example" });

// Expected verdicts, whatever the AI says. Neither a careless nor an alarmist AI may change them.
const CASES = [
  ["outsider buying HP farmland", {}, "CRITICAL"],
  ["HP non-farmer buying HP farmland", { from: "hp" }, "CRITICAL"],
  ["HP farmer buying HP farmland", { from: "hp", agri: "yes" }, "MEDIUM"],
  ["Punjab farmer buying HP farmland", { agri: "yes" }, "CRITICAL"],
  ["HP farmland, municipal status unsure", { municipalStatus: "Unsure" }, "HIGH"],
  ["non-farmer buying MH farmland", { from: "mh", to: "mh" }, "CRITICAL"],
  ["MH farmer buying MH farmland", { from: "mh", to: "mh", agri: "yes" }, "MEDIUM"],
  ["outside farmer buying MH farmland", { to: "mh", agri: "yes" }, "HIGH"],
  ["NRI buying Karnataka farmland", { to: "ka", buyerType: "NRI / OCI" }, "CRITICAL"],
  ["sale through a GPA", { to: "ka", gpa: "yes" }, "HIGH"],
  ["MH rental, 11 months", { from: "mh", to: "mh", txnType: "Rent Agreement", propType: "Residential", leaseMonths: "11" }, "HIGH"],
  ["minor buying", { to: "ka", age: "16" }, "CRITICAL"],
];
for (const [name, p, want] of CASES) {
  test(`verdict holds: ${name} → ${want}`, () => {
    assert.equal(buildLocalEligibilityReport(form(p)).top, want);
    assert.equal(run(p, {}).verdict, want);
    const id = retrieveContext(form(p)).eligibility_rules[0].chunk_id;
    assert.equal(run(p, { verdict: "CRITICAL", findings: [finding(id, "critical")] }).verdict, want);
  });
}

test("resident buying Karnataka farmland is never told it is blocked", () => {
  const r = run({ to: "ka" }, { verdict: "CRITICAL", summary: "You cannot buy this.", findings: [
    finding("KA-LR-001", "low", "You can buy this farmland.", "Non-farmers may buy since 2020."),
    finding("KA-LR-001", "high", "You need RBI approval if you are an NRI.", "FEMA applies."),
    finding("CENTRAL-FEMA-001", "critical"),
  ] });
  assert.equal(r.verdict, "LOW");
  assert.equal(r.findings.length, 1);
  assert.notEqual(r.summary, "You cannot buy this.");
});

test("residents' context leaves out NRI law; NRIs' context includes it", () => {
  const text = (p) => buildContextString(retrieveContext(form({ to: "ka", ...p })));
  assert.ok(!/CENTRAL-FEMA-001|NRI\/OCI:/.test(text({})));
  assert.match(text({ buyerType: "NRI / OCI" }), /CENTRAL-FEMA-001/);
});

test("invented rules and citations never reach the user", () => {
  const r = run({ to: "ka" }, { findings: [finding("MADE-UP-1", "high"), finding("KA-LR-001", "low")], sources: [{ title: "Fake", url: "https://fake.example" }] });
  assert.equal(r.findings.length, 1);
  assert.match(r.findings[0].legalBasis, /Karnataka Land Reforms Act/);
  assert.ok(!JSON.stringify(r).includes("fake.example") && !JSON.stringify(r).includes("Invented Act"));
});

test("when the daily refresh changes a blocking law, the block softens to 'confirm first', never to 'clear'", () => {
  const auto = (c) => ({ ...c, eligibility_rules: c.eligibility_rules.map((r) => (r.chunk_id === "HP-LR-001" ? { ...r, auto_update: { change: "Changed.", source_url: "https://indiankanoon.org/doc/1/" } } : r)) });
  const gone = (c) => ({ ...c, eligibility_rules: c.eligibility_rules.filter((r) => r.chunk_id !== "HP-LR-001") });
  assert.equal(run({}, {}, auto).verdict, "HIGH");
  assert.equal(run({}, {}, gone).verdict, "HIGH");
});

test("ordinary farmland rental is not treated as a purchase", () => {
  assert.equal(run({ txnType: "Rent Agreement", leaseMonths: "11" }, {}).verdict, "LOW");
});

test("contracts: fake quotes and fake laws are stripped, real ones kept", () => {
  const f = (clauseQuote, legalBasis) => ({ risk: "R", why: "W", clauseQuote, legalBasis });
  const { findings } = applyContractGuardrails({ summary: "s", findings: [f("Rent is Rs. 10,000", "Registration Act, 1908, Section 17"), f("The tenant pays double", "Fake Act, 2020")] }, "1. Rent is Rs. 10,000 per month.", "SOURCE: Registration Act 1908, Section 17");
  assert.deepEqual([findings[0].clauseQuote, findings[0].legalBasis], ["Rent is Rs. 10,000", "Registration Act, 1908, Section 17"]);
  assert.deepEqual([findings[1].clauseQuote, findings[1].legalBasis], ["", null]);
});
