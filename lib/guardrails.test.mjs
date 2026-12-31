import { test } from "node:test";
import assert from "node:assert/strict";
import { applyEligibilityGuardrails, applyContractGuardrails } from "./guardrails.js";
import { retrieveContext, buildContextString } from "./ragAgent.js";
import { toEligibilityForm, buildLocalEligibilityReport } from "../src/lib/eligibilityReport.js";

const OUT = "Outside municipal / rural limits";
const IN = "Within municipal / notified limits";
const RENT = { txnType: "Rent Agreement", leaseMonths: "11" };
const form = (p) => toEligibilityForm({ from: "pb", to: "hp", txnType: "Sale Deed (Property Purchase)", propType: "Agricultural", municipalStatus: OUT, buyerType: "Indian Resident", gender: "Male", age: "35", buyingCapacity: "Individual", agri: "no", gpa: "no", ...p });
const run = (p, ai, patch = (c) => c) => { const f = form(p); return applyEligibilityGuardrails({ verdict: "LOW", summary: "All fine.", confidence: "high", findings: [], ...ai }, f, patch(retrieveContext(f))); };
// The ready-written property checks are added to every report; leave them out when looking at the AI's own findings.
const fromAI = (p, r) => { const std = new Set(retrieveContext(form(p)).checks.map((c) => c.chunk_id)); return r.findings.filter((f) => !std.has(f.ruleId)); };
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
  // Section 118 covers more than farmland.
  ["outsider buying an HP plot outside town", { propType: "Residential" }, "HIGH"],
  ["outsider buying HP property, municipal status unsure", { propType: "Commercial", municipalStatus: "Unsure" }, "HIGH"],
  ["outsider buying a flat in an HP town", { propType: "Residential", municipalStatus: IN }, "MEDIUM"],
  ["outsider buying farmland in an HP town", { municipalStatus: IN }, "HIGH"],
  ["HP farmer buying a house outside town", { from: "hp", agri: "yes", propType: "Residential" }, "MEDIUM"],
  ["a company owned by an HP farmer", { from: "hp", agri: "yes", buyingCapacity: "Company / LLP" }, "CRITICAL"],
  ["outsider renting a home in HP", { ...RENT, propType: "Residential" }, "LOW"],
  // Farmland leases.
  ["outsider leasing HP farmland", RENT, "CRITICAL"],
  ["non-farmer leasing MH farmland", { ...RENT, to: "mh" }, "CRITICAL"],
  ["anyone leasing Karnataka farmland", { ...RENT, to: "ka", agri: "yes" }, "CRITICAL"],
  ["leasing Punjab farmland", { ...RENT, to: "pb" }, "LOW"],
  ["renting a home in a Punjab town", { ...RENT, to: "pb", propType: "Residential", municipalStatus: IN }, "MEDIUM"],
  ["buying a flat in Karnataka", { to: "ka", propType: "Residential", municipalStatus: IN }, "LOW"],
  ["buying farmland in Punjab", { from: "mh", to: "pb" }, "LOW"],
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
  assert.equal(fromAI({ to: "ka" }, r).length, 1);
  assert.notEqual(r.summary, "You cannot buy this.");
});

test("residents' context leaves out NRI law; NRIs' context includes it", () => {
  const text = (p) => buildContextString(retrieveContext(form({ to: "ka", ...p })));
  assert.ok(!/CENTRAL-FEMA-001|NRI\/OCI:/.test(text({})));
  assert.match(text({ buyerType: "NRI / OCI" }), /CENTRAL-FEMA-001/);
});

test("invented rules and citations never reach the user", () => {
  const r = run({ to: "ka" }, { findings: [finding("MADE-UP-1", "high"), finding("KA-LR-001", "low")], sources: [{ title: "Fake", url: "https://fake.example" }] });
  const kept = fromAI({ to: "ka" }, r);
  assert.equal(kept.length, 1);
  assert.match(kept[0].legalBasis, /Karnataka Land Reforms Act/);
  assert.ok(!JSON.stringify(r).includes("fake.example") && !JSON.stringify(r).includes("Invented Act"));
});

test("when the scheduled refresh changes a blocking law, the block softens to 'confirm first', never to 'clear'", () => {
  const auto = (c) => ({ ...c, eligibility_rules: c.eligibility_rules.map((r) => (r.chunk_id === "HP-LR-001" ? { ...r, auto_update: { change: "Changed.", source_url: "https://indiankanoon.org/doc/1/" } } : r)) });
  const gone = (c) => ({ ...c, eligibility_rules: c.eligibility_rules.filter((r) => r.chunk_id !== "HP-LR-001") });
  assert.equal(run({}, {}, auto).verdict, "HIGH");
  assert.equal(run({}, {}, gone).verdict, "HIGH");
});

test("an AI cannot turn a property check or a central law into a block", () => {
  const r = run({ to: "ka", propType: "Residential", municipalStatus: IN }, { verdict: "CRITICAL", findings: [finding("CENTRAL-ENEMY-001", "critical"), finding("KA-SC-001", "critical")] });
  assert.equal(r.verdict, "LOW");
});

test("a report has only a handful of standard checks, all with working citations", () => {
  const r = run({ to: "mh", propType: "Residential", municipalStatus: IN }, {});
  assert.ok(r.findings.length >= 3 && r.findings.length <= 7);
  assert.ok(r.findings.every((f) => /^https:/.test(f.source) && f.legalBasis));
});

test("contracts: fake quotes and fake laws are stripped, real ones kept", () => {
  const f = (clauseQuote, legalBasis) => ({ risk: "R", why: "W", clauseQuote, legalBasis });
  const { findings } = applyContractGuardrails({ summary: "s", findings: [f("Rent is Rs. 10,000", "Registration Act, 1908, Section 17"), f("The tenant pays double", "Fake Act, 2020")] }, "1. Rent is Rs. 10,000 per month.", "SOURCE: Registration Act 1908, Section 17");
  assert.deepEqual([findings[0].clauseQuote, findings[0].legalBasis], ["Rent is Rs. 10,000", "Registration Act, 1908, Section 17"]);
  assert.deepEqual([findings[1].clauseQuote, findings[1].legalBasis], ["", null]);
});

test("contracts: a finding the AI ruled out on re-reading is dropped, and its notes stay private", () => {
  const f = { risk: "R", why: "W", clauseQuote: "", legalBasis: null, severity: "high", crossCheck: "note" };
  const out = applyContractGuardrails({ summary: "", findings: [{ ...f, stillARisk: false }, { ...f, risk: "Kept", stillARisk: true }] }, "contract", "law");
  assert.deepEqual(out.findings.map((x) => x.risk), ["Kept"]);
  assert.equal("crossCheck" in out.findings[0], false);
});
