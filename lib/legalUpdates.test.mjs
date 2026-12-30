import { test } from "node:test";
import assert from "node:assert/strict";
import { rejectReason, toUpdate, activeUpdates } from "./legalUpdates.js";
import { buildContextString, retrieveContext } from "./ragAgent.js";

const today = "2026-12-30";
const url = "https://indiankanoon.org/doc/1/";
const quote = "the amended Section 118 came into force on the first day of November 2026";
const sources = [{ url, text: `The court noted that  ${quote}, as notified.` }];
const good = { change: "Section 118 was amended.", status: "in_force", date: "2026-11-01", url, quote, confidence: "high" };
const check = (patch, existing = []) => rejectReason({ ...good, ...patch }, sources, existing, today);

test("accepts a well-evidenced, in-force, recent change", () => assert.equal(check({}), null));

test("rejects anything the evidence does not support", () => {
  assert.match(check({ confidence: "medium" }), /confidence/);
  assert.match(check({ status: "proposed" }), /in force/);
  assert.match(check({ date: "" }), /date/);
  assert.match(check({ date: "2027-02-01" }), /future/);
  assert.match(check({ date: "2020-01-01" }), /too old/);
  assert.match(check({ url: "https://made-up.example/" }), /not fetched/);
  assert.match(check({ quote: "Section 118" }), /too short/);
  assert.match(check({ quote: "a fabricated sentence that is long enough but is not in the source" }), /does not appear/);
});

test("does not re-add a recorded or disabled update", () => {
  assert.match(check({}, [toUpdate(good, today)]), /already/);
  assert.match(check({}, [{ ...toUpdate(good, today), disabled: true }]), /already/);
});

test("active updates reach the AI context and disabled ones do not", () => {
  const ctx = retrieveContext({ propertyState: "Himachal Pradesh", propType: "Agricultural", txnType: "Sale Deed" });
  const [rule, ...rest] = ctx.eligibility_rules;
  const withUpdate = (u) => buildContextString({ ...ctx, eligibility_rules: [{ ...rule, auto_updates: [u] }, ...rest] });
  const u = toUpdate(good, today);
  assert.ok(withUpdate(u).includes(good.change));
  assert.ok(!withUpdate({ ...u, disabled: true }).includes(good.change));
  assert.equal(activeUpdates({}).length, 0);
});
