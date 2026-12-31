// Grounding + prompt assembly for "Understand your contract".
//
// The model may cite ONLY the legal sources we hand it in the grounding context.
// Everything user-facing must be written in the chosen language and its native
// script. These two rules are enforced in the prompt text below and are the
// reason this module exists separately from the UI.

import { clausesForState } from "../data/clauseLibrary.js";

// ---- Languages & scripts -------------------------------------------------
// label = what the user picks; script = the writing system the model MUST use.
export const OUTPUT_LANGUAGES = [
  { label: "English", script: "Latin script" },
  { label: "Hindi", script: "Devanagari script (देवनागरी)" },
  { label: "Marathi", script: "Devanagari script (देवनागरी)" },
  { label: "Punjabi", script: "Gurmukhi script (ਗੁਰਮੁਖੀ)" },
  { label: "Kannada", script: "Kannada script (ಕನ್ನಡ)" },
];

export function scriptFor(language) {
  return (OUTPUT_LANGUAGES.find((l) => l.label === language) || OUTPUT_LANGUAGES[0]).script;
}

// ---- Authoritative state truths (citable grounding) ----------------------
// These are guardrail facts. They are injected as citable sources so the model
// can ground findings on them — and so it states them correctly.
const STATE_TRUTHS = {
  MAHARASHTRA: [
    {
      source: "Maharashtra Rent Control Act, 1999, Section 55",
      rule: "Every Leave & License agreement in Maharashtra MUST be registered, regardless of its duration. The '11-month, skip registration' shortcut does NOT work here. An unregistered L&L means the tenant's stated terms prevail and the landlord can face penalty.",
    },
  ],
  KARNATAKA: [
    {
      source: "Karnataka Stamp Act, 1957",
      rule: "Karnataka offers NO gender-based stamp duty concession (unlike HP, Maharashtra and Punjab). Do not assume a female-buyer discount in Karnataka.",
    },
  ],
  PUNJAB: [
    {
      source: "Punjab Rent Act, 1995, Sections 4 and 20",
      rule: "Urban tenancies in Punjab made since 30 November 2013 are governed by the Punjab Rent Act, 1995, which repealed the East Punjab Urban Rent Restriction Act, 1949. The agreement must be written and registered, however short it is, and eviction is only on the grounds in the Act. Some premises are exempt, including buildings for their first 15 years. A new agreement that cites the 1949 Act is citing a repealed law.",
    },
  ],
  "HIMACHAL PRADESH": [
    {
      source: "HP Tenancy and Land Reforms Act, 1972, Section 118",
      rule: "Himachal Pradesh blocks people who are not farmers in the state from buying land without prior State Government permission under Section 118. This covers farmland and also building plots and houses, except a built-up area inside a municipal area.",
    },
  ],
};

// Central laws — always citable.
const CENTRAL_TRUTHS = [
  {
    source: "Indian Stamp Act, 1899, and State stamp laws",
    rule: "Stamp duty is always levied by the State where the property is located — not the buyer's home State.",
  },
  {
    source: "Registration Act, 1908, Section 17",
    rule: "Leases of immovable property for a term exceeding one year (and sale/gift deeds) are compulsorily registrable. An unregistered, compulsorily-registrable document is inadmissible as evidence (Section 49).",
  },
];

// ---- Light heuristic detection of state + contract type -------------------
const STATE_PATTERNS = [
  { key: "HIMACHAL PRADESH", label: "Himachal Pradesh", re: /himachal|shimla|\bh\.?p\.?\b|mashobra|kasauli/i },
  { key: "MAHARASHTRA", label: "Maharashtra", re: /maharashtra|mumbai|pune|nagpur|thane|nashik|leave\s*(and|&)\s*licen[cs]e/i },
  { key: "KARNATAKA", label: "Karnataka", re: /karnataka|bangalore|bengaluru|mysore|mysuru|hubli|mangalore/i },
  { key: "PUNJAB", label: "Punjab", re: /punjab|ludhiana|amritsar|jalandhar|patiala|mohali/i },
];

const TYPE_PATTERNS = [
  { type: "Leave and License", re: /leave\s*(and|&)\s*licen[cs]e|licensor|licensee/i },
  { type: "Rent Agreement", re: /rent agreement|tenant|tenancy|lessee|monthly rent/i },
  { type: "Lease Deed", re: /lease (deed|agreement)|lessor/i },
  { type: "Sale Deed", re: /sale deed|conveyance|vendor|purchaser|consideration of (rs|₹)/i },
  { type: "Gift Deed", re: /gift deed|donor|donee/i },
  { type: "Agreement to Sell", re: /agreement to sell|earnest money|advance.*registration/i },
  { type: "Power of Attorney", re: /power of attorney|\bgpa\b|attorney holder/i },
  { type: "Mortgage Deed", re: /mortgage|mortgagor|mortgagee/i },
];

/**
 * @param {string} text
 * @returns {{ state: string|null, stateLabel: string|null, docType: string|null }}
 */
export function detectStateAndType(text) {
  const t = text || "";
  const stateHit = STATE_PATTERNS.find((s) => s.re.test(t));
  const typeHit = TYPE_PATTERNS.find((d) => d.re.test(t));
  return {
    state: stateHit ? stateHit.key : null,
    stateLabel: stateHit ? stateHit.label : null,
    docType: typeHit ? typeHit.type : null,
  };
}

// Map a detected document type to the clause library's document_type category.
function docCategory(docType) {
  if (!docType) return null;
  if (/lease|rent|licen[cs]e/i.test(docType)) return "rent_agreement";
  if (/sale|gift|mortgage|exchange|agreement to sell|conveyance/i.test(docType)) return "sale_deed";
  return null;
}

/**
 * Build the single grounding-context string passed to both prompts. This is the
 * ONLY set of legal sources the model is allowed to cite: the authoritative
 * state/central truths plus the mined clause library, filtered to the detected
 * state and document category.
 * @param {{ state: string|null, stateLabel: string|null, docType: string|null }} ctx
 * @returns {string}
 */
export function assembleGroundingContext({ state, stateLabel, docType }) {
  const blocks = [];

  // 1. State-specific authoritative truths (only the detected state) + central.
  const truths = [...(state && STATE_TRUTHS[state] ? STATE_TRUTHS[state] : []), ...CENTRAL_TRUTHS];
  truths.forEach((tr) => {
    blocks.push(`SOURCE: ${tr.source}\nRULE: ${tr.rule}`);
  });

  // 2. Mined clause library, filtered to the detected state + document category.
  const cat = docCategory(docType);
  clausesForState(stateLabel, cat).forEach((c) => {
    blocks.push(
      [
        `CLAUSE (${c.flag_type} · ${c.document_type} · ${c.state}): ${c.clause_type}`,
        `GOVERNING LAW: ${c.governing_law}`,
        `TYPICAL TEXT: ${c.sample_text}`,
        `NOTE: ${c.notes}`,
      ].join("\n"),
    );
  });

  const header =
    `Detected property state: ${stateLabel || "unknown"}. ` +
    `Detected document type: ${docType || "unknown"} (category: ${cat || "unknown"}).`;

  return `${header}\n\n${blocks.join("\n\n")}`;
}

// Convenience: detect + assemble in one call.
export function groundingForText(text) {
  const det = detectStateAndType(text);
  return { ...det, grounding: assembleGroundingContext({ ...det, text }) };
}

// ---- Shared prompt rules -------------------------------------------------
function sharedRules(language, script) {
  return `LANGUAGE RULE (critical): Write the ENTIRE output for the user in ${language}, using ${script}. This includes every heading, sentence, risk title, reason, and suggestion. Do NOT write any user-facing prose in English unless the chosen language IS English. Do not transliterate into Latin letters.

CITATION RULE (critical): You may cite ONLY the legal sources provided in the LEGAL CONTEXT below (their "SOURCE" / "GOVERNING LAW" lines). If a point is not supported by any provided source, name NO statute, section, Act, or case for it — leave it ungrounded. Never invent or guess a citation. This is the most important rule.

Preserve these facts if they come up: Karnataka has no gender concession on stamp duty; a Maharashtra Leave & License must be registered regardless of duration; urban tenancies in Punjab made since 30 November 2013 run under the Punjab Rent Act 1995 (the 1949 Act is repealed) and must be registered unless exempt; HP Section 118 restricts non-farmers from buying land, not only farmland; stamp duty is always levied by the state where the property is located.`;
}

export const UNDERSTAND_SYSTEM = `You are a careful Indian property-law assistant that helps ordinary people understand contracts. You explain in plain language, never give legal advice, and never fabricate legal citations. You only cite the legal sources you are given.`;

// Serious risks our own rules already found (lib/contractRules.js). The AI is told
// about them so its explanation agrees with them and so it can translate them.
function knownRisks(fixed) {
  if (!fixed?.length) return "";
  return `CONFIRMED SERIOUS RISKS: our own checks already found these in the contract. They are certain and "high". Never play them down or contradict them.
${fixed.map((f) => `[${f.ruleId}] ${f.risk}. ${f.why} What to do: ${f.suggestion} Clause: "${f.clauseQuote}"`).join("\n")}

`;
}

/**
 * Operation 1 — Explain. Returns a plain-language explanation as text/markdown,
 * entirely in the chosen language and script.
 */
export function buildExplainPrompt({ text, language, script, grounding, fixed = [] }) {
  return `${sharedRules(language, script)}

TASK: Explain the following contract to a non-lawyer at about an 8th-grade reading level, entirely in ${language} (${script}). Cover:
1. What this contract is (type, who the parties are, what it is about).
2. The key terms — rent or price, security deposit, duration, notice period, and the main obligations of EACH side.
3. Anything unusual, one-sided, missing, or risky, in plain words.

Use short clearly-labelled sections or short paragraphs. Keep it readable, not a wall of text. Do not output JSON.

${knownRisks(fixed)}LEGAL CONTEXT (the only sources you may cite; do not invent others):
"""
${grounding}
"""

CONTRACT TEXT:
"""
${text}
"""`;
}

// What counts as a risk, and how serious it is. Without this the model grades by feel.
const RISK_GUIDE = `HOW TO FIND RISKS: Read every clause and judge it from the side of the weaker or less protected party (usually the tenant or licensee, or the buyer), but also report a serious risk to the other side. Report a finding only when one of these tests is met:
1. AGAINST THE LAW: the clause breaks or tries to avoid a rule in the LEGAL CONTEXT.
2. ONE-SIDED: it gives one side a right or power the other lacks, such as ending the agreement, changing the rent or entering the property without notice.
3. MONEY AT STAKE: a party can lose a deposit, advance or property, or pay a heavy penalty, without a fair reason or limit.
4. UNCLEAR: an amount, date, area, duty or condition is vague, blank or contradictory, so the two sides could read it differently.
5. MISSING: something a contract of this type needs is absent.
Common things to check in a rental: deposit amount, deductions and refund date; rent increases; lock-in and notice for both sides; entry by the owner; repairs; eviction; registration. In a sale: price and payment dates; clear title and loans on the property; possession date; what happens if either side backs out; refund of the advance; sale by power of attorney; registration.

HOW TO USE THE CLAUSE ENTRIES in the LEGAL CONTEXT: "mandatory_clause" = should be present, so report it if it is missing or contradicted. "standard_clause" = the normal wording, so report a clause that is clearly worse for one side. "risky_clause" = a known problem, so report it if this contract has something similar. Skip an entry that does not fit this contract.

RISK LEVELS: choose by the harm if the clause is used as written, not by how unusual it looks.
- "high": it breaks a rule in the LEGAL CONTEXT, could make the document invalid or unusable in court, or could cost someone their home, title, or a large sum such as the whole deposit or advance. Examples: a deposit that is never refundable; avoiding registration that is compulsory; ownership passed only by power of attorney; eviction without notice.
- "medium": it is unfair, one-sided or unclear and could cause a real dispute or a limited loss, but it can be fixed by negotiating. Examples: entry without notice; only one side may end the agreement early; no date for returning the deposit.
- "low": a small gap or loose wording that is worth tidying and is unlikely to cause loss.
If you are unsure between two levels, choose the higher one and say in "why" what makes it uncertain. 
NOT A RISK, so never report these:
- A right both sides have equally, such as "either party may end this agreement with one month's notice". That is balanced, not one-sided.
- A deposit that is refundable, with a refund date and fair deductions.
- A duty the contract already meets. If any clause says the agreement will be registered, it is NOT unregistered, however short the term is.
- Costs shared equally, entry with reasonable notice, and other ordinary fair terms.
Many contracts are fair. An empty or short list is a good answer. If there are no real risks, return an empty findings list and say so in the summary.`;

/**
 * Operation 2 — Analyze Risk. Returns JSON matching RISK_SCHEMA. All user-facing
 * strings (summary, risk, why, suggestion) must be in the chosen language/script.
 * legalBasis MUST be null unless a provided source supports the finding.
 */
export function buildRiskPrompt({ text, language, script, grounding, fixed = [] }) {
  return `${sharedRules(language, script)}

TASK: Analyze the following contract for legal risks and return ONLY a JSON object matching the required schema. Order findings by severity (high first).

${RISK_GUIDE}

${knownRisks(fixed)}${fixed.length ? `Include one finding for each CONFIRMED SERIOUS RISK, with its id in "ruleId", its meaning unchanged, and stillARisk true. For your own findings set ruleId to "".\n\n` : ""}For each finding, fill the fields in this order:
- crossCheck: before anything else, re-read the WHOLE contract and quote any other clause that already deals with this point, or say "nothing else covers it". Also say whether both sides have the same right.
- stillARisk: true or false. It is false if the crossCheck shows the point is already dealt with, or is balanced, or is on the NOT A RISK list.
- clauseRef: a short locator (clause number or a few words). May stay in the document's own language.
- clauseQuote: a VERBATIM excerpt copied EXACTLY from the contract text below, 25 words maximum, in the document's ORIGINAL language and spelling (do not translate or paraphrase it — it will be matched against the source to highlight it). Prefer the single most-problematic sentence. For something MISSING from the contract, use an empty string "".
- risk: a short title IN ${language} (${script}) that names the actual problem in this contract, such as "You can never get your deposit back". Never use the name of a test, such as "Money at stake" or "One-sided", as the title.
- severity: one of "high", "medium", "low", chosen by the RISK LEVELS above.
- why: one or two plain sentences IN ${language} (${script}) explaining what could actually happen to the person because of this clause.
- suggestion: what to do about it, IN ${language} (${script}).
- improvedClause: a concrete safer REWRITE of this clause that the user could propose instead, written in the SAME language as the contract (usually English) so it is directly usable in the document. If the clause needs no rewrite, use an empty string "".
- legalBasis: the exact statute + section string copied from a SOURCE/GOVERNING LAW line in the LEGAL CONTEXT, ONLY if that source supports this finding. Otherwise legalBasis MUST be null. Never invent a citation.

After the findings, write a one-line "summary" IN ${language} (${script}) giving the overall risk picture, based only on findings where stillARisk is true.

LEGAL CONTEXT (the only sources you may cite; do not invent others):
"""
${grounding}
"""

CONTRACT TEXT:
"""
${text}
"""`;
}

// Gemini structured-output schema for Analyze Risk (OpenAPI subset, UPPERCASE types).
export const RISK_SCHEMA = {
  type: "OBJECT",
  properties: {
    summary: { type: "STRING" },
    findings: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          crossCheck: { type: "STRING" },
          stillARisk: { type: "BOOLEAN" },
          clauseRef: { type: "STRING" },
          clauseQuote: { type: "STRING" },
          risk: { type: "STRING" },
          severity: { type: "STRING", enum: ["high", "medium", "low"] },
          why: { type: "STRING" },
          suggestion: { type: "STRING" },
          improvedClause: { type: "STRING" },
          legalBasis: { type: "STRING", nullable: true },
        },
        required: ["crossCheck", "stillARisk", "clauseRef", "clauseQuote", "risk", "severity", "why", "suggestion", "improvedClause", "legalBasis"],
        propertyOrdering: ["crossCheck", "stillARisk", "clauseRef", "clauseQuote", "risk", "severity", "why", "suggestion", "improvedClause", "legalBasis"],
      },
    },
  },
  required: ["summary", "findings"],
  propertyOrdering: ["summary", "findings"],
};
