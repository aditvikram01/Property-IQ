// Checks the law database itself, so a bad edit (by hand or by the scheduled refresh)
// fails here instead of reaching a user.
import { test } from "node:test";
import assert from "node:assert/strict";
import { RAG_DB } from "./ragDatabase.js";
import { RULE_FOR } from "./guardrails.js";
import { retrieveContext, buildContextString } from "./ragAgent.js";

const { eligibility_rules: rules, central_laws: central, definitions } = RAG_DB;
const STATES = ["Himachal Pradesh", "Maharashtra", "Karnataka", "Punjab"];
const TYPES = ["Agricultural", "Residential", "Commercial", "Industrial"];
const TXNS = ["Sale Deed (Property Purchase)", "Rent Agreement", "Gift Deed"];
const TXN_IDS = ["sale_deed", "gift_deed", "rent_agreement"];

test("every law has a unique id and names its source", () => {
  const all = [...rules, ...central, ...definitions];
  assert.equal(new Set(all.map((x) => x.chunk_id)).size, all.length);
  for (const r of [...rules, ...central]) {
    assert.match(r.auto_update?.source_url || r.source_url, /^https:\/\/\S+$/, r.chunk_id);
    assert.match(r.confidence, /^(HIGH|MEDIUM|LOW)/, r.chunk_id);
    assert.ok(r.last_verified, r.chunk_id);
    assert.equal(Boolean(r.check_title), Boolean(r.check_how), r.chunk_id);
    (r.transaction_types_affected || []).forEach((t) => assert.ok(TXN_IDS.includes(t), r.chunk_id));
  }
  for (const r of rules) {
    assert.ok(STATES.includes(r.state), r.chunk_id);
    for (const k of ["act", "section", "summary", "who_is_blocked", "what_is_blocked"]) if (!r.auto_update) assert.ok(r[k], `${r.chunk_id} ${k}`);
    if (!r.auto_update) assert.ok(["restriction", "check"].includes(r.kind), r.chunk_id);
    r.property_types_affected.forEach((t) => assert.ok(TYPES.includes(t[0].toUpperCase() + t.slice(1)), r.chunk_id));
  }
  assert.ok(definitions.every((d) => d.term && d.definition && d.source));
});

test("every law the rule engine enforces is stored, unless the refresh archived it", () => {
  const known = new Set([...rules, ...central, ...(RAG_DB.archived_rules || []).map((a) => a.rule)].map((r) => r.chunk_id));
  Object.values(RULE_FOR).forEach((id) => assert.ok(known.has(id), id));
});

test("every state, property type and deal finds matching law, and only relevant law", () => {
  for (const propertyState of STATES) for (const propType of TYPES) for (const txnType of TXNS) {
    const ctx = retrieveContext({ propertyState, propType, txnType, buyerType: "Indian Resident" });
    const label = `${propertyState} ${propType} ${txnType}`;
    assert.ok(ctx.rulesMatchProperty, label);
    assert.ok(ctx.eligibility_rules.every((r) => r.state === propertyState), label);
    assert.ok(ctx.checks.length >= (txnType === "Rent Agreement" ? 0 : 3), label);
    assert.ok(ctx.central_laws.some((c) => c.chunk_id === "CENTRAL-REG-001"), label);
    // Small enough for every AI provider we use.
    assert.ok(buildContextString(ctx).length < 32_000, `${label} ${buildContextString(ctx).length}`);
  }
});
