const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

export const RATE = 5;
export const MIN_PRINCIPAL = 1000;
export const MAX_PRINCIPAL = 50000;
/** PHLEND never approves more than this on an application. */
export const APPROVAL_CAP = 1500;
/** Declared income below this cannot be approved automatically. */
export const MIN_INCOME = 5000;

export const TERMS = [3, 6, 9, 12];
export const PURPOSES = ["Home appliance", "Emergency", "Business", "Education", "Medical", "Others"];
export const EMPLOYMENT = ["Employed", "Self-employed", "Freelancer", "Business owner"];
export const TENURE = ["< 6 months", "6-12 months", "1-2 years", "2+ years"];

const EMPLOYMENT_FACTOR = { Employed: 1, "Self-employed": 0.85, Freelancer: 0.75, "Business owner": 0.9 };
const TENURE_FACTOR = { "< 6 months": 0.6, "6-12 months": 0.8, "1-2 years": 1, "2+ years": 1.2 };

/** Flat monthly interest: total interest = principal × rate% × months. */
export function quote(principal, termMonths) {
  const p = round2(principal);
  const term = Math.max(1, Math.round(Number(termMonths) || 1));
  const interest = round2((p * RATE * term) / 100);
  const total = round2(p + interest);
  return { principal: p, term_months: term, interest, total, monthly: round2(total / term) };
}

/**
 * The app decides the amount. The limit is what the borrower can afford each
 * month (35% of income, adjusted for employment and tenure) minus obligations,
 * turned into a principal at the flat rate, capped at the program maximum.
 */
export function creditLimit({ monthly_income, other_obligations, employment, tenure, age, term_months, ids }) {
  const income = Number(monthly_income) || 0;
  const obligations = Number(other_obligations) || 0;
  const years = Number(age) || 0;
  const term = Math.max(1, Math.round(Number(term_months) || 6));

  if (!income) {
    return { eligible: false, limit: 0, reason: "Enter your monthly income so we can set your limit." };
  }
  if (years && (years < 18 || years > 65)) {
    return { eligible: false, limit: 0, reason: "Borrowers must be between 18 and 65 years old." };
  }
  if (income < MIN_INCOME) {
    return {
      eligible: false,
      limit: 0,
      reason: `A monthly income of at least ${MIN_INCOME.toLocaleString("en-PH")} pesos is needed for an automatic approval.`,
    };
  }
  if (obligations >= income) {
    return { eligible: false, limit: 0, reason: "Your monthly obligations use up your whole income." };
  }
  if (obligations > income * 0.4) {
    return {
      eligible: false,
      limit: 0,
      reason: "Your existing obligations take more than 40% of your monthly income.",
    };
  }

  // Government IDs are optional, but each one on file (up to two) lifts the limit by 5%.
  const verifiedIds = Math.min(2, Math.max(0, Math.round(Number(ids) || 0)));
  const factor =
    (EMPLOYMENT_FACTOR[employment] ?? 0.75) * (TENURE_FACTOR[tenure] ?? 0.8) * (1 + 0.05 * verifiedIds);
  const capacity = Math.max(0, income * 0.35 * factor - obligations);
  const raw = (capacity * term) / (1 + (RATE * term) / 100);
  const limit = Math.min(APPROVAL_CAP, MAX_PRINCIPAL, Math.floor(raw / 500) * 500);

  if (limit < MIN_PRINCIPAL) {
    return { eligible: false, limit: 0, reason: "Your income and obligations do not support a loan yet." };
  }

  return { eligible: true, limit, reason: "", quote: quote(limit, term) };
}