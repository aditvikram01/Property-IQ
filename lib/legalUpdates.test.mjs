import { test } from "node:test";
import assert from "node:assert/strict";
import { rejectReason, applyChange } from "./legalUpdates.js";
import { RAG_DB } from "./ragDatabase.js";
import { stampDutyWith } from "../src/data/stampDuty.js";
import { buildContextString, retrieveContext } from "./ragAgent.js";

const today = "2026-12-30";
const url = "https://indiankanoon.org/doc/1/";
const quote = "the amended Section 118 came into force on the first day of November 2026";
const sources = [{ url, text: `The court noted that  ${quote}, as notified.` }];
const rule = (id, state = "Himachal Pradesh") => ({ chunk_id: id, state, act: "Test Act", section: `S ${id}`, summary: "Old summary.", section_text_excerpt: "Old text." });
const db = { metadata: {}, eligibility_rules: [rule("HP-1"), rule("HP-2"), rule("PB-1", "Punjab")] };
const base = { change: "Section 118 was amended.", status: "in_force", date: "2026-11-01", url, quote, confidence: "high" };
const modify = { ...base, action: "modify", target: "HP-1", rule: { summary: "New summary." } };
const remove = { ...base, action: "remove", target: "HP-1" };
const add = { ...base, action: "add", rule: { state: "Punjab", act: "New Act", section: "S 5", summary: "New.", who_is_blocked: "X", what_is_blocked: "Y", property_types_affected: ["residential"], transaction_types_affected: ["rent_agreement"], kind: "check" } };
const check = (c) => rejectReason(c, sources, db, today);

test("accepts well-evidenced add, modify and remove", () => {
  [modify, remove, add].forEach((c) => assert.equal(check(c), null));
});

test("rejects anything the evidence does not support", () => {
  const no = (patch, re) => assert.match(check({ ...modify, ...patch }), re);
  no({ confidence: "medium" }, /confidence/);
  no({ status: "proposed" }, /in force/);
  no({ date: "" }, /date/);
  no({ date: "2027-02-01" }, /future/);
  no({ date: "2020-01-01" }, /too old/);
  no({ url: "https://made-up.example/" }, /not fetched/);
  no({ quote: "Section 118" }, /too short/);
  no({ quote: "a fabricated sentence that is long enough but is not in the source" }, /does not appear/);
  no({ target: "HP-99" }, /does not exist/);
  no({ action: "drop" }, /unknown action/);
});

test("rejects unsafe removals and bad new rules", () => {
  assert.match(check({ ...remove, target: "PB-1" }), /no rules/);
  assert.match(check({ ...add, rule: { ...add.rule, state: "Goa" } }), /covered state/);
  assert.match(check({ ...add, rule: { ...add.rule, who_is_blocked: "" } }), /incomplete/);
  assert.match(check({ ...add, rule: { ...add.rule, property_types_affected: ["castle"] } }), /property types/);
  assert.match(check({ ...add, rule: { ...add.rule, transaction_types_affected: undefined } }), /deal types/);
  assert.match(check({ ...add, rule: { ...add.rule, kind: "" } }), /restriction or a check/);
  assert.match(check({ ...add, rule: { ...add.rule, act: "Test Act", section: "S PB-1" } }), /already has/);
});

test("modify replaces the rule and archives the original", () => {
  const out = applyChange(db, modify, today);
  assert.equal(out.eligibility_rules[0].summary, "New summary.");
  assert.equal(out.eligibility_rules[0].act, "Test Act");
  assert.equal(out.eligibility_rules[0].section_text_excerpt, undefined);
  assert.deepEqual(out.archived_rules[0].rule, db.eligibility_rules[0]);
  assert.equal(db.eligibility_rules[0].summary, "Old summary.");
});

test("remove archives; add creates unique ids", () => {
  const removed = applyChange(db, remove, today);
  assert.equal(removed.eligibility_rules.length, 2);
  assert.equal(removed.archived_rules[0].rule.chunk_id, "HP-1");
  const twice = applyChange(applyChange(db, add, today), { ...add, rule: { ...add.rule, section: "S 6" } }, today);
  assert.deepEqual(twice.eligibility_rules.slice(-2).map((r) => r.chunk_id), ["PB-AUTO-20261230-1", "PB-AUTO-20261230-2"]);
});

test("the AI is told when a rule was updated automatically, with its source", () => {
  const ctx = retrieveContext({ propertyState: "Himachal Pradesh", propType: "Agricultural", txnType: "Sale Deed" });
  const updated = applyChange(RAG_DB, { ...modify, target: ctx.eligibility_rules[0].chunk_id }, today).eligibility_rules.find((r) => r.auto_update);
  const text = buildContextString({ ...ctx, eligibility_rules: [updated] });
  assert.ok(text.includes("New summary.") && text.includes(url) && /updated automatically/i.test(text));
});

test("a national law can be modified, with the original archived, but not removed", () => {
  const change = { ...modify, target: "CENTRAL-TPA-001" };
  assert.equal(rejectReason(change, sources, RAG_DB, today), null);
  assert.match(rejectReason({ ...change, action: "remove" }, sources, RAG_DB, today), /not removed/);
  const out = applyChange(RAG_DB, change, today);
  const law = out.central_laws.find((r) => r.chunk_id === "CENTRAL-TPA-001");
  assert.equal(law.relevance, "New summary.");
  assert.equal(law.check_title, undefined);
  assert.deepEqual(out.archived_rules.at(-1).rule, RAG_DB.central_laws.find((r) => r.chunk_id === "CENTRAL-TPA-001"));
  assert.equal(out.eligibility_rules, RAG_DB.eligibility_rules);
});

test("a duty change adds a notice beside the rates and leaves the numbers alone", () => {
  const duty = { ...base, action: "duty", target: "Punjab", change: "Punjab raised its registration fee to 2%." };
  assert.equal(rejectReason(duty, sources, RAG_DB, today), null);
  assert.match(rejectReason({ ...duty, target: "Goa" }, sources, RAG_DB, today), /covered state/);
  const out = applyChange(RAG_DB, duty, today);
  assert.match(rejectReason(duty, sources, out, today), /already noted/);
  const before = stampDutyWith(RAG_DB.stamp_duty).Punjab["Rent Agreement"].Rural;
  const after = stampDutyWith(out.stamp_duty).Punjab["Rent Agreement"].Rural;
  assert.match(after.notes, /may be out of date.*2%/);
  assert.deepEqual({ ...after, notes: "" }, { ...before, notes: "" });
  const ctx = retrieveContext({ propertyState: "Punjab", propType: "Residential", txnType: "Sale Deed" });
  assert.match(buildContextString({ ...ctx, stamp_duty: out.stamp_duty.Punjab }), /may be out of date.*2%/);
});
