// PropertyIQ eligibility report engine (pure, no JSX/DOM).
//
// Relocated verbatim from src/App.jsx so the redesigned wizard page
// (src/pages/Eligibility.jsx) and any test can reuse it. The AI flow is
// unchanged: the page still POSTs `form` to /api/eligibility and falls back to
// buildLocalEligibilityReport(form). `toEligibilityForm` maps the wizard's
// state to the exact 16-field `form` the agent + rule engine expect.

import { PROPERTY_ID_HIERARCHY, READY_RECKONER_INFO } from "../data/constants.js";
import { STAMP_DUTY, dutyRate, quoteDuty } from "../data/stampDuty.js";
import { profileOf, rulesFor, centralLawsFor, definitionsFor, checksFor } from "../../lib/lawLookup.js";

const toStateKey = (state) => state?.toUpperCase();
const isAgriProperty = (form) => form.propType === "Agricultural";
const isRentLike = (type) => type?.includes("Rent") || type?.includes("Lease");
const isSaleLike = (type) => type?.includes("Sale") || type?.includes("Gift") || type?.includes("Exchange");
const WITHIN = "Within municipal / notified limits";
const OUTSIDE = "Outside municipal / rural limits";
const IK = (id) => `https://indiankanoon.org/doc/${id}/`;

// A company, bank or trust cannot be a farmer, whatever the form says.
const isRecordedFarmer = (form) => form.farmerStatus === "Yes" && (!form.buyingCapacity || form.buyingCapacity === "Individual");
const isLocal = (form) => form.residency !== "Outsider (resident of another state)";

// HP Section 118 covers every kind of land, not only farmland. It leaves out
// built-up property in a municipal area, and a rental of a building.
function hp118Applies(form) {
  if (form.propertyState !== "Himachal Pradesh" || form.buyingCapacity === "Government / PSU") return false;
  if (form.txnType?.includes("Gift") && form.sellerRelation && form.sellerRelation !== "Not a blood relative") return false;
  if (isAgriProperty(form)) return !(isRentLike(form.txnType) && form.municipalStatus === WITHIN);
  return !isRentLike(form.txnType) && form.municipalStatus !== WITHIN;
}
const needsHp118 = (form) => hp118Applies(form) && !(isRecordedFarmer(form) && isLocal(form));

function getStampQuote(form) {
  const val = parseInt(form.value, 10) || 0;
  const entry = STAMP_DUTY[form.propertyState]?.[form.txnType]?.[form.area];
  if (!val || !entry) return null;
  const buyer = form.gender === "Female" ? "female" : form.gender === "Joint (Male + Female)" ? "joint" : "male";
  const permissionRate = needsHp118(form) && !isRentLike(form.txnType);
  const q = quoteDuty(entry, buyer, val, permissionRate ? 12 : dutyRate(entry, buyer, val));
  return {
    stampRate: q.rate, regRate: entry.regFee, cessRate: entry.cess,
    stamp: q.duty, registration: q.reg, cess: q.cess, total: q.total,
    totalRate: q.rate + entry.regFee + entry.cess,
    notes: entry.notes,
  };
}

function makeRisk(level, title, body, source, meta = {}) {
  return { level, title, body, source, ...meta };
}

const VERDICT_TAG = {
  CRITICAL: "Critical, likely a hard stop",
  HIGH: "High risk, clear this first",
  MEDIUM: "Caution, check before you commit",
  LOW: "Looks workable",
};
const INDIA_CODE_URL = "https://www.indiacode.nic.in/";
const LEGAL_AID_URL = "https://nalsa.gov.in/lsams/";
const DEFAULT_OPTIONS = [
  { icon: "doc", title: "Order a 15-year Encumbrance Certificate", desc: "Confirms the property is free of loans and legal claims before you pay anything." },
  { icon: "check", title: "Verify the circle / guidance value", desc: "Stamp duty is charged on the higher of price and government value — check the state portal first." },
  { icon: "swap", title: "Trace the title chain", desc: "Match the seller's name across the prior deeds and the latest land record." },
];

function buildDocPlan(form) {
  const ps = form.propertyState;
  const agri = isAgriProperty(form);
  const record = PROPERTY_ID_HIERARCHY[ps]?.recordName || "Latest land-record extract";
  const obtain = [];
  const have = [];
  const hidden = [];

  if (isRentLike(form.txnType)) {
    obtain.push(
      { name: `${form.txnType} drafted on stamp paper`, where: "your advocate or deed writer" },
      { name: "Owner's title / ownership proof", where: "the landlord" },
      { name: "Latest property tax receipt", where: "the landlord" },
    );
    if (toStateKey(ps) === "MAHARASHTRA") obtain.push({ name: "Police intimation / verification form", where: "the local police station" });
    have.push({ name: "Aadhaar + PAN of landlord and tenant" }, { name: "Two witnesses with valid ID and passport photos" });
    return { obtain, have, hidden };
  }

  const docName = form.txnType.includes("Gift") ? "gift deed" : form.txnType.includes("Mortgage") ? "mortgage deed" : form.txnType.includes("Lease") ? "lease deed" : "sale deed";
  obtain.push(
    { name: `Drafted ${docName} on stamp paper`, where: "your advocate or licensed deed writer" },
    { name: "Encumbrance Certificate (15 years)", where: `the ${ps} Sub-Registrar` },
    { name: record, where: `the ${ps} land-records portal` },
    { name: "Title deed and the prior chain of deeds", where: "the seller" },
    { name: "Latest property tax / Khata receipt", where: "the seller or local body" },
  );
  if (form.txnType.includes("Gift") && form.sellerRelation && form.sellerRelation !== "Not a blood relative") {
    obtain.push({ name: "Relationship proof", where: "to claim the family concession" });
  }
  have.push({ name: "Aadhaar + PAN of every party" }, { name: "Two witnesses with valid ID and passport photos" });
  if (agri) {
    hidden.push({ name: "RERA registration certificate" }, { name: "apartment association NOC" }, { name: "approved building plan" });
  }
  return { obtain, have, hidden };
}

function verdictHeadline(code, level, form) {
  const ps = form.propertyState;
  switch (code) {
    case "HP118":
      return level === "CRITICAL"
        ? "You probably cannot complete this as planned. Himachal Pradesh does not let people who are not farmers in the state take this land without State Government permission."
        : "Stop and check one thing first. Himachal Pradesh restricts who can buy land, including many plots and houses, and you may need State Government permission.";
    case "MH63":
      if (level !== "CRITICAL") return "This land may be off limits to you. Confirm whether it is inside municipal limits first, because non-farmers generally cannot take farmland outside them.";
      return "This is on hold. Maharashtra does not let non-farmers buy or lease farmland outside municipal and planned areas without the Collector's permission.";
    case "KA5":
      return "This lease is not allowed. Karnataka does not let farmland be leased to anyone, except in a few special cases.";
    case "FEMA":
      return "As an NRI / OCI you cannot buy agricultural land in India. Residential and commercial property is fine — farmland, farmhouses and plantations need specific RBI permission.";
    case "MINOR":
      return "This purchase cannot be made in the buyer's own name. A person under 18 cannot legally enter a contract — it has to run through a lawful guardian.";
    case "MH55":
      return `This agreement has to be registered. The 11-month shortcut does not work in ${ps}.`;
    default:
      if (level === "CRITICAL") return "There is a serious blocker on this transaction. Read the reason below carefully before you pay any money.";
      if (level === "HIGH") return "This transaction carries a high risk that you should clear before you proceed.";
      if (level === "MEDIUM") return "No outright blocker — but this transaction has conditions you need to clear first, listed below.";
      return "This looks workable based on what you entered. Nothing we check bars it. Now verify the property itself, using the points below.";
  }
}

function buildLocalEligibilityReport(form) {
  const stampQuote = getStampQuote(form);
  const risks = [];
  const stateKey = toStateKey(form.propertyState);
  const buyerIsNri = form.buyerType === "NRI / OCI";
  const agri = isAgriProperty(form);
  // "Unsure" or blank must not read as safe: only a clear "within limits" does.
  const outsideMunicipal = form.municipalStatus !== WITHIN;
  const landLevel = form.municipalStatus === OUTSIDE ? "CRITICAL" : "HIGH";
  const isRent = isRentLike(form.txnType);
  // FEMA bars NRIs from acquiring farmland; an ordinary short lease is not an acquisition.
  const acquires = !isRent || Number(form.leaseMonths) > 60;
  const isOutsider = !isLocal(form);
  const isFarmer = isRecordedFarmer(form);
  const age = parseInt(form.age, 10) || 0;

  if (age && age < 18) {
    risks.push(makeRisk(
      "CRITICAL",
      "Buyer is a minor and cannot contract",
      "A person under 18 cannot enter into a valid property contract in their own name. The purchase must be made through a lawful natural or legal guardian, with court permission where the law requires it.",
      "Indian Contract Act, 1872, Section 11",
      { code: "MINOR", lawLink: "https://indiankanoon.org/search/?formInput=Indian+Contract+Act+section+11+who+are+competent+to+contract", options: [
        { icon: "check", title: "Buy through a lawful guardian", desc: "A natural or court-appointed guardian can hold the property for the minor, with court permission where required." },
        { icon: "clock", title: "Wait until the buyer turns 18", desc: "Once a major, the buyer can contract in their own name with no guardian needed." },
      ] }
    ));
  }

  if (buyerIsNri && agri && acquires) {
    risks.push(makeRisk(
      "CRITICAL",
      "NRI/OCI agricultural land purchase is blocked by FEMA",
      "NRIs/OCIs can generally buy residential or commercial property, but agricultural land, farmhouses, and plantation property need specific RBI permission. Treat this as blocked until a FEMA specialist confirms a permitted route.",
      "Foreign Exchange Management (Non-debt Instruments) Rules, 2019, Rule 24",
      { code: "FEMA", lawLink: "https://www.rbi.org.in/scripts/FS_FAQs.aspx?Id=117", options: [
        { icon: "swap", title: "Buy residential or commercial instead", desc: "FEMA freely allows NRIs/OCIs to buy these — only farmland, farmhouses and plantations are barred." },
        { icon: "doc", title: "Seek specific RBI permission", desc: "A dedicated RBI approval route exists but is rarely granted; a FEMA specialist should advise." },
        { icon: "check", title: "Let a resident family member acquire it", desc: "Only with proper legal advice — structuring this wrongly can itself breach FEMA." },
      ] }
    ));
  }

  if (needsHp118(form)) {
    const farmland = agri && outsideMunicipal;
    risks.push(makeRisk(
      farmland ? landLevel : "HIGH",
      isRent ? "You cannot take this land on lease without permission" : "You probably need State Government permission to buy this",
      `${farmland
        ? "Himachal Pradesh does not let people who are not farmers in the state take farmland by sale, lease, gift or power of attorney without permission."
        : agri
          ? "Only property that is already built up inside a municipal area is outside this rule, so open land in a town can still need permission."
          : "This rule is not only about farmland. It also covers plots, houses, shops and factories outside municipal areas."} ${isFarmer && isOutsider ? "Farming in another state does not count. If you also farm your own land in Himachal, get proof of that from the Tehsildar. " : ""}A sale without permission is void, and the government can take the land and any building on it.`,
      "HP Tenancy and Land Reforms Act, 1972, Section 118",
      { code: "HP118", lawLink: IK(25505898), options: [
        { icon: "doc", title: "Apply for Section 118 permission", desc: "Apply through the Deputy Commissioner before you pay. You must then use the land as permitted within 3 years, or it can go to the government." },
        { icon: "swap", title: "Choose property that is exempt", desc: "A finished flat or house inside a municipal area, or one bought from HIMUDA or a Development Authority, does not need this permission." },
        { icon: "check", title: "Prove you are a farmer in Himachal Pradesh", desc: "You need a Himachal land record showing you own and cultivate land there. Farmland in another state does not count." },
      ] }
    ));
  } else if (hp118Applies(form)) {
    risks.push(makeRisk(
      "MEDIUM",
      "You need to prove you are a farmer in Himachal Pradesh",
      "As a recorded farmer you can usually go ahead without the special State permission, but only if your farming record is in Himachal Pradesh itself. Farmland in another state does not count. Get your Jamabandi and an agriculturist certificate ready before you pay.",
      "HP Tenancy and Land Reforms Act, 1972, Sections 2 and 118",
      { code: "HP118_PROOF", lawLink: IK(25505898) }
    ));
  } else if (stateKey === "HIMACHAL PRADESH" && !agri && !isRent && !(isFarmer && !isOutsider)) {
    risks.push(makeRisk(
      "MEDIUM",
      "Make sure this is a finished building, not an open plot",
      "Inside a municipal area, people who are not Himachal farmers can buy built-up property freely, but an empty plot may still need State Government permission. For a flat, ask the builder for written proof that buyers like you do not need it.",
      "HP Tenancy and Land Reforms Act, 1972, Section 118",
      { code: "HP118_BUILT", lawLink: IK(25505898) }
    ));
  }

  if (agri && isRent && stateKey === "KARNATAKA") {
    risks.push(makeRisk(
      "CRITICAL",
      "Farmland in Karnataka cannot be leased",
      "Karnataka bans leasing farmland for any length of time, even to farmers. The few exceptions are land leased by serving soldiers and fish-farming leases in two coastal districts. The government can take the land if this rule is broken.",
      "Karnataka Land Reforms Act, 1961, Section 5",
      { code: "KA5", lawLink: IK(45093478), options: [
        { icon: "swap", title: "Buy instead of leasing", desc: "Resident Indians can buy farmland in Karnataka without being farmers, within the limit on total holding." },
        { icon: "check", title: "Ask an advocate about other arrangements", desc: "Get written advice before signing anything that works like a lease under another name." },
      ] }
    ));
  }

  if (agri && stateKey === "MAHARASHTRA" && isFarmer && outsideMunicipal) {
    risks.push(makeRisk(
      isOutsider ? "HIGH" : "MEDIUM",
      "You need to prove your farmer status in Maharashtra",
      isOutsider
        ? "You told us you are a recorded farmer, but the usual proof is a Maharashtra 7/12 extract, which buyers from other states normally do not have. Confirm with the Tahsildar or an advocate that your proof will be accepted before you pay."
        : "As a recorded farmer you can usually take this land, but the Sub-Registrar will ask for proof. Keep your 7/12 extract and proof of cultivation ready.",
      "Maharashtra Tenancy and Agricultural Lands Act, 1948, Sections 2 and 63",
      { code: "MH63_PROOF", lawLink: "https://indiankanoon.org/doc/103576036/" }
    ));
  }

  if (form.throughGpa === "Yes" && !isRentLike(form.txnType)) {
    risks.push(makeRisk(
      "HIGH",
      "A Power of Attorney does not make you the owner",
      "Paying on a Power of Attorney alone does not transfer ownership to you. You need a registered sale deed. If someone is signing for the owner, check that the Power of Attorney is genuine, registered and still valid, and speak to the owner directly before you pay.",
      "Suraj Lamp & Industries v. State of Haryana (Supreme Court, 2011)",
      { code: "GPA", lawLink: "https://indiankanoon.org/search/?formInput=Suraj+Lamp+State+of+Haryana", options: [
        { icon: "check", title: "Buy directly from the owner", desc: "Ask the owner to sign the sale deed in person at the Sub-Registrar's office." },
        { icon: "doc", title: "Verify the Power of Attorney", desc: "Get a certified copy from the Sub-Registrar and confirm it has not been cancelled." },
      ] }
    ));
  }

  if (agri && stateKey === "MAHARASHTRA" && outsideMunicipal && !isFarmer) {
    risks.push(makeRisk(
      landLevel,
      "Only a farmer can take this land without permission",
      "In Maharashtra, farmland outside municipal and planned areas can be sold or leased only to a farmer or farm labourer, unless the Collector permits it. A deal without that permission is not valid.",
      "Maharashtra Tenancy and Agricultural Lands Act, 1948, Section 63",
      { code: "MH63", lawLink: "https://indiankanoon.org/doc/103576036/", options: [
        { icon: "check", title: "Prove agriculturist (farmer) status", desc: "Show a 7/12 extract or cultivation record establishing that you are a farmer." },
        { icon: "swap", title: "Choose land the rule does not cover", desc: "Land inside municipal limits, or marked for non-farm use in a Regional Plan or Town Planning Scheme, is exempt. Get the zone certificate." },
        { icon: "doc", title: "Seek Collector permission", desc: "The Collector can permit the deal in some cases. Apply before you pay, not after." },
      ] }
    ));
  }

  // Rent-control registration rules cover buildings in towns, not farm leases.
  if (isRent && !agri && stateKey === "MAHARASHTRA") {
    risks.push(makeRisk(
      "HIGH",
      "This rental agreement must be registered",
      "In Maharashtra every rental or leave-and-licence agreement must be written and registered, however short it is. Registering it is the landlord's duty. Do not rely on the 11-month shortcut.",
      "Maharashtra Rent Control Act, 1999, Section 55",
      { code: "MH55", lawLink: IK(8402442), options: [
        { icon: "doc", title: "Register the agreement", desc: "This can be done online or at the Sub-Registrar's office. Budget for the stamp duty and the registration fee." },
      ] }
    ));
  } else if (isRent && !agri && stateKey === "PUNJAB" && form.municipalStatus !== OUTSIDE) {
    risks.push(makeRisk(
      "MEDIUM",
      "This rental agreement probably has to be registered",
      "In towns in Punjab, rental agreements must be written and registered, however short they are. Some places are exempt, such as buildings in their first 15 years. An unregistered agreement may not be accepted in court.",
      "Punjab Rent Act, 1995, Sections 3 and 4",
      { code: "PB4", lawLink: IK(79741950) }
    ));
  } else if (isRent && Number(form.leaseMonths) > 11) {
    risks.push(makeRisk(
      "MEDIUM",
      "A long lease has to be registered",
      "A lease for more than one year must be registered at the Sub-Registrar's office, or it cannot be relied on in court. For 12 months or more, plan for registration and stamp duty.",
      "Registration Act, 1908, Section 17",
      { code: "LEASE_REG", lawLink: IK(561156) }
    ));
  }

  if (form.buyingCapacity && form.buyingCapacity !== "Individual") {
    risks.push(makeRisk(
      "MEDIUM",
      `Buying as a ${form.buyingCapacity} changes eligibility and documents`,
      "Purchases by companies, banks, trusts/societies, or government bodies follow different KYC, board-resolution, FEMA, and sometimes land-ceiling rules than individual buyers. Confirm the entity is authorised and the right approvals/resolutions are in place.",
      "Companies Act / RBI / state land laws as applicable"
    ));
  }

  if (form.tribalStatus === "Tribal (Scheduled Tribe)") {
    risks.push(makeRisk(
      "MEDIUM",
      "Tribal land follows special rules",
      "Land owned by a Scheduled Tribe person often cannot be sold without government permission, and special areas have extra rules. Ask the Tehsil or Collector's office which permission applies before you sign.",
      "State tribal land protection laws"
    ));
  }

  if (form.gender === "Female" && stateKey === "KARNATAKA" && isSaleLike(form.txnType)) {
    risks.push(makeRisk(
      "LOW",
      "No female stamp-duty concession in Karnataka",
      "Karnataka charges women the same stamp duty as everyone else. Do not budget for a discount.",
      "Karnataka Stamp Act, 1957"
    ));
  }

  if (!risks.length) {
    risks.push(makeRisk(
      "LOW",
      "No legal bar found",
      "Nothing you entered points to a legal bar.",
      "Local eligibility database",
      { code: "CLEAR" }
    ));
  }

  const top = risks.some((r) => r.level === "CRITICAL") ? "CRITICAL"
    : risks.some((r) => r.level === "HIGH") ? "HIGH"
      : risks.some((r) => r.level === "MEDIUM") ? "MEDIUM" : "LOW";

  const blockerList = risks.filter((r) => r.level === "CRITICAL" || r.level === "HIGH");
  const lead = blockerList[0];
  const options = lead?.options || DEFAULT_OPTIONS;

  const docPlan = buildDocPlan(form);
  if (risks.some((r) => r.code === "HP118")) docPlan.obtain.unshift({ name: "Section 118 permission", where: "the Deputy Commissioner / State Government" });
  if (risks.some((r) => r.code === "MH63")) docPlan.obtain.unshift({ name: "Agriculturist proof or Collector permission", where: "the Tahsildar / Collector" });

  const txnShort = form.txnType.includes("Sale") ? "Sale deed"
    : form.txnType.includes("Rent") ? "Rent agreement"
      : form.txnType.includes("Gift") ? "Gift deed"
        : form.txnType.includes("Lease") ? "Lease deed"
          : form.txnType.includes("Mortgage") ? "Mortgage deed" : "Power of attorney";
  const propChip = agri ? "Agricultural land" : `${form.propType} property`;
  const buyerChip = buyerIsNri ? "Buyer: NRI / OCI"
    : agri && !isFarmer ? "Buyer: non-agriculturist"
      : isOutsider ? "Buyer: outsider"
        : form.buyingCapacity && form.buyingCapacity !== "Individual" ? `Buyer: ${form.buyingCapacity}`
          : `Buyer: ${form.gender || "individual"}`;

  const verdict = {
    level: top,
    tag: VERDICT_TAG[top],
    headline: verdictHeadline(lead?.code, top, form),
    chips: [`${form.buyerState} to ${form.propertyState}`, txnShort, propChip, buyerChip],
    meterOn: top === "CRITICAL" ? 4 : top === "HIGH" ? 3 : top === "MEDIUM" ? 2 : 1,
  };

  const profile = profileOf(form);
  const checks = checksFor(rulesFor(profile), centralLawsFor(profile), profile)
    .map((c) => makeRisk("LOW", c.check_title, c.check_how, `${c.act}${c.section ? `, ${c.section}` : ""}`, { lawLink: c.source_url }));
  const glossary = definitionsFor(profile).slice(0, 2).map((d) => ({ term: d.term, plain: d.definition }));

  return {
    top,
    verdict,
    blockers: blockerList,
    notes: [...risks.filter((r) => (r.level === "MEDIUM" || r.level === "LOW") && r.code !== "CLEAR"), ...checks],
    options,
    stampQuote,
    valuationName: READY_RECKONER_INFO[form.propertyState]?.name,
    docPlan,
    registration: {
      count: 6,
      summary: "Prepare the documents, value the property, pay stamp duty and fees, present it at the Sub-Registrar within jurisdiction, complete admission and biometrics before the SRO, then collect the scanned, registered deed. It must be presented within 4 months (120 days) of execution.",
    },
    glossary,
  };
}


// ---- Wizard → AI form mapping -------------------------------------------
// The redesign wizard stores state keys (hp/mh/ka/pb) for the route and
// AI-exact strings for every Select (they are driven by the constants arrays).
// This assembles the 16-field `form` object the agent + rule engine consume.
export const KEY_TO_STATE = { hp: "Himachal Pradesh", mh: "Maharashtra", ka: "Karnataka", pb: "Punjab" };

export const PINCODES = {
  "Himachal Pradesh": [{ v: "171001", l: "171001 — Urban" }, { v: "175001", l: "175001 — Rural" }],
  Maharashtra: [{ v: "400001", l: "400001 — Urban" }, { v: "413001", l: "413001 — Rural" }],
  Karnataka: [{ v: "560001", l: "560001 — Urban" }, { v: "581301", l: "581301 — Rural" }],
  Punjab: [{ v: "141001", l: "141001 — Urban" }, { v: "141801", l: "141801 — Rural" }],
};

export function toEligibilityForm(w) {
  const buyerState = w.from ? KEY_TO_STATE[w.from] : "";
  const propertyState = w.to ? KEY_TO_STATE[w.to] : "";
  return {
    buyerState,
    propertyState,
    pincode: w.pincode || "",
    txnType: w.txnType || "",
    propType: w.propType || "",
    gender: w.gender || "",
    age: w.age || "",
    buyerType: w.buyerType || "Indian Resident",
    value: w.value || "",
    area: w.area || "",
    municipalStatus: w.municipalStatus || "",
    // Derived: living in the destination state vs. buying across a border.
    residency: buyerState && propertyState
      ? (w.from === w.to ? "Resident of the property state" : "Outsider (resident of another state)")
      : "",
    buyingCapacity: w.buyingCapacity || "",
    sellerRelation: w.sellerRelation || "",
    tribalStatus: w.tribalStatus || "",
    leaseMonths: w.leaseMonths || "",
    farmerStatus: w.agri === "yes" ? "Yes" : w.agri === "no" ? "No" : "Not answered",
    throughGpa: w.gpa === "yes" ? "Yes" : w.gpa === "no" ? "No" : "Not answered",
  };
}

export { buildLocalEligibilityReport, getStampQuote, INDIA_CODE_URL, LEGAL_AID_URL };
