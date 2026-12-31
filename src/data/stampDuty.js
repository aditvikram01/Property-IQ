// Stamp duty and registration rates, used by the eligibility report and the cost
// comparison. Percentages of property value. `slabs` = [value up to, rate] pairs,
// where the rate applies to the whole value. Sources are in lib/ragDatabase.js.

import { RAG_DB } from "../../lib/ragDatabase.js";

const flat = (rate) => ({ male: rate, female: rate, joint: rate });
const TOP = Infinity;

const HP_OTHERS = [[4_000_000, 6], [TOP, 8]];
const HP = {
  slabs: { female: [[10_000_000, 4], [TOP, 8]], male: HP_OTHERS, joint: HP_OTHERS }, regFee: 2, cess: 0,
  notes: "Women pay 4% up to ₹1 crore. Everyone else pays 6% up to ₹40 lakh. Above those limits it is 8%. Buyers who need Section 118 permission pay 12%. These are the 2026 rates, so confirm them with the Sub-Registrar.",
};
const MH = { regFee: 1, regCap: 30_000 };
const MH_METRO = { ...MH, male: 6, female: 5, joint: 6, cess: 1, notes: "7% in total including local taxes, or 6% for a woman buying alone. The registration fee is capped at ₹30,000." };
const KA = { ...flat(5), regFee: 2, cess: 0.6, notes: "5% duty, about 0.6% cess and surcharge, and a 2% registration fee since August 2025. A new flat bought from the builder pays less: 2% duty up to ₹20 lakh, 3% up to ₹45 lakh. Women get no concession." };
const PB_URBAN = { male: 7, female: 5, joint: 6, regFee: 1, cess: 1, notes: "Published sources disagree on Punjab's rates. Confirm them with the Sub-Registrar." };
const PB_RURAL = { male: 5, female: 3, joint: 4, regFee: 1, cess: 0, notes: PB_URBAN.notes };

const sale = {
  "Himachal Pradesh": { "General / Urban": HP, Rural: HP },
  Maharashtra: {
    "Mumbai Municipal Corp": { ...MH, male: 5, female: 4, joint: 5, cess: 1, notes: "6% in total including the metro cess, or 5% for a woman buying alone. The registration fee is capped at ₹30,000." },
    "Pune / Nagpur / Other MC": MH_METRO,
    "Rural Maharashtra": { ...MH, male: 5, female: 4, joint: 5, cess: 0, notes: "Rural rates vary. Confirm them with the local Sub-Registrar. The registration fee is capped at ₹30,000." },
  },
  Karnataka: { "Bangalore Urban (BBMP)": KA, "Other Urban": KA, Rural: KA },
  Punjab: { "Urban (MC limits)": PB_URBAN, Rural: PB_RURAL },
};

const stampPaper = { ...flat(0), regFee: 0, cess: 0, dutyFlatMax: 500, dutyFlatText: "usually ₹100–500 of stamp paper for a short rental", notes: "Rough estimate for a short rental. Confirm the amount locally." };
const licence = (regFlat) => ({ ...flat(0.25), regFee: 0, cess: 0, regFlat, notes: "0.25% of the total rent plus deposit. Registration is compulsory, however short the rental." });
const kaRent = { ...flat(1), regFee: 0, cess: 0, dutyCap: 500, notes: "Estimate. Duty on a short home rental is commonly capped at ₹500." };
const rent = {
  "Himachal Pradesh": { "General / Urban": stampPaper, Rural: stampPaper },
  Maharashtra: { "Mumbai Municipal Corp": licence(1000), "Pune / Nagpur / Other MC": licence(1000), "Rural Maharashtra": licence(500) },
  Karnataka: { "Bangalore Urban (BBMP)": kaRent, "Other Urban": kaRent, Rural: kaRent },
  Punjab: { "Urban (MC limits)": { ...stampPaper, regFlat: 1000, notes: "In towns the agreement must also be registered, for a ₹1,000 fee." }, Rural: stampPaper },
};

// A gift to someone outside the family is charged like a sale. Family gifts are cheaper
// but the rules differ by state, so they are described in words, not calculated.
// The scheduled refresh reports rate changes in the database; the numbers above are edited by hand.
const noticeFrom = (stored, state) => (stored[state]?.recent_changes || []).map((c) => `These rates may be out of date. A change was reported: ${c.change}`).join(" ");
export const dutyNotice = (state) => noticeFrom(RAG_DB.stamp_duty, state);

export function stampDutyWith(stored) {
  return Object.fromEntries(Object.keys(sale).map((state) => {
    const notice = noticeFrom(stored, state);
    const withNotice = (areas) => (notice ? Object.fromEntries(Object.entries(areas).map(([k, e]) => [k, { ...e, notes: `${notice} ${e.notes}` }])) : areas);
    return [state, {
      "Sale Deed (Property Purchase)": withNotice(sale[state]), "Rent Agreement": withNotice(rent[state]), "Gift Deed": withNotice(sale[state]),
    }];
  }));
}
export const STAMP_DUTY = stampDutyWith(RAG_DB.stamp_duty);

/** The duty percentage for a buyer ("male" | "female" | "joint") at this value. */
export function dutyRate(entry, buyer, value) {
  const slabs = entry.slabs?.[buyer];
  return slabs ? slabs.find(([upTo]) => value <= upTo)[1] : entry[buyer] || 0;
}

/** Full cost breakdown in rupees. `rate` overrides the normal duty rate. */
export function quoteDuty(entry, buyer, value, rate = dutyRate(entry, buyer, value)) {
  const uncapped = entry.dutyFlatMax ?? (value * rate) / 100;
  const duty = Math.round(Math.min(uncapped, entry.dutyCap ?? TOP));
  const reg = Math.round(entry.regFlat ?? Math.min((value * entry.regFee) / 100, entry.regCap ?? TOP));
  const cess = Math.round((value * entry.cess) / 100);
  return { rate, duty, reg, cess, total: duty + reg + cess, dutyCapped: uncapped > duty + 1 };
}

const F = "of property value";
export const CONCESSIONS = [
  { state: "hp", type: "Female buyer", details: "4% stamp duty up to ₹1 crore, against 6% to 8% for others.", saving: `2% to 4% ${F}` },
  { state: "hp", type: "Family gift deed", details: "A gift between husband and wife or blood relatives: 0.1%, at least ₹5,000 and at most ₹10,000.", saving: `Up to 8% ${F}` },
  { state: "mh", type: "Female buyer", details: "1% less when the property is in a woman's name alone. Joint buyers do not get it.", saving: `1% ${F}` },
  { state: "mh", type: "Family gift deed", details: "Home or farmland gifted to a spouse, child or grandchild: ₹200 stamp duty. Other close family: 3%.", saving: `Up to 5–6% ${F}` },
  { state: "ka", type: "New flat from a builder", details: "First sale only: 2% duty up to ₹20 lakh and 3% up to ₹45 lakh, instead of 5%.", saving: `2% to 3% ${F}` },
  { state: "ka", type: "No gender concession", details: "Karnataka gives no discount to women buyers.", saving: "Nothing" },
  { state: "pb", type: "Female buyer", details: "Reported as 2% less for women. Confirm it with the Sub-Registrar.", saving: `2% ${F}` },
  { state: "pb", type: "Rural property", details: "Rural rates are lower than urban ones.", saving: `2% ${F}` },
];
