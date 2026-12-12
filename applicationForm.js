import { EMPLOYMENT, TENURE } from "@/lib/credit";

export const INITIAL_FORM = {
  first_name: "",
  middle_name: "",
  last_name: "",
  suffix: "",
  mother_maiden_name: "",
  birth_date: "",
  birth_place: "",
  birth_region: "",
  birth_province: "",
  birth_city: "",
  birth_barangay: "",
  birth_street: "",
  age: "",
  gender: "",
  nationality: "Filipino",
  civil_status: "",
  dependents: "",
  education: "",

  mobile: "",
  alt_mobile: "",
  landline: "",
  contact_email: "",

  tin: "",
  sss: "",
  gsis: "",
  psn: "",

  region: "",
  province: "",
  city: "",
  barangay: "",
  street: "",
  permanent_address: "",
  permanent_region: "",
  permanent_province: "",
  permanent_city: "",
  permanent_barangay: "",
  permanent_street: "",
  same_as_present: true,
  stay_years: "",
  stay_months: "",
  home_ownership: "",
  monthly_rent: "",
  landmark: "",

  source_of_funds: "Employment",
  employment: EMPLOYMENT[0],
  employer: "",
  employer_address: "",
  employer_landline: "",
  job_title: "",
  rank: "",
  department: "",
  employment_status: "Regular",
  date_hired: "",
  tenure: TENURE[2],
  previous_employer: "",
  monthly_income: "",
  net_income: "",
  allowances: "",
  other_income: "",
  monthly_expenses: "",
  other_obligations: "",

  comaker_name: "",
  comaker_birth_date: "",
  comaker_mobile: "",
  comaker_tin: "",
  comaker_employer: "",
  comaker_address: "",
  comaker_job_title: "",
  comaker_income: "",

  id_type: "",
  id_number: "",
  id_front_uri: "",
  id_back_uri: "",
  selfie_uri: "",
  face_match_score: 0,
  liveness_passed: false,
};

export const EMPTY_REFERENCE = { name: "", relationship: "", address: "", mobile: "" };
export const INITIAL_REFERENCES = [EMPTY_REFERENCE, EMPTY_REFERENCE, EMPTY_REFERENCE];

export const GENDERS = ["Male", "Female"];
export const CIVIL_STATUS = ["Single", "Married", "Widowed", "Separated"];
export const EDUCATION = ["Elementary", "High school", "Vocational", "College", "Postgraduate"];
export const SOURCES = ["Employment", "Business", "Remittance", "Pension", "Investments"];
export const EMPLOYMENT_STATUS = ["Regular", "Probationary", "Contractual"];
export const OWNERSHIP = ["Owned", "Mortgaged", "Rented", "Living with Parents/Relatives"];
export const SUFFIXES = ["N/A", "Jr.", "Sr.", "II", "III", "IV"];
export const DEPENDENTS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10"];
export const STAY_YEARS = Array.from({ length: 41 }, (_, index) => String(index));
export const STAY_MONTHS = Array.from({ length: 12 }, (_, index) => String(index));
export const JOB_TITLES = [
  "Accountant",
  "Admin Assistant",
  "Architect",
  "Bank Teller",
  "Barangay Staff",
  "Business Owner",
  "Call Center Agent",
  "Cashier",
  "Civil Engineer",
  "Construction Worker",
  "Consultant",
  "Customer Service Rep",
  "Delivery Rider",
  "Dentist",
  "Driver",
  "Electrical Engineer",
  "Electrician",
  "Engineer",
  "Factory Worker",
  "Farm Owner",
  "Freelancer",
  "Government Employee",
  "Graphic Designer",
  "Health Worker",
  "HR Officer",
  "IT Support",
  "Janitor",
  "Jeepney / Tricycle Driver",
  "Lawyer",
  "Machinist",
  "Manager",
  "Mechanical Engineer",
  "Medical Technologist",
  "Nurse",
  "Office Staff",
  "Pharmacist",
  "Physician",
  "Police Officer",
  "Production Operator",
  "Programmer",
  "Real Estate Agent",
  "Sales Associate",
  "Sales Manager",
  "Security Guard",
  "Seafarer",
  "Server / Waiter",
  "Shop Owner",
  "Soldier",
  "Store Crew",
  "Teacher",
  "Technician",
  "Truck Driver",
  "Veterinarian",
  "Warehouse Staff",
];

export const STEPS = [
  { title: "Personal", hint: "Your identity and contacts" },
  { title: "Address", hint: "Where you live" },
  { title: "Work", hint: "Income and employment" },
  { title: "Verify ID", hint: "Scan your ID and take a selfie" },
  { title: "Co-maker", hint: "Optional co-borrower" },
  { title: "References", hint: "People who can vouch for you" },
  { title: "Review", hint: "Confirm and submit" },
];

const has = (value) => String(value ?? "").trim().length > 0;

/** Returns a short message for the first missing field of a step, or "" when it is complete. */
export function validateStep(step, form, references) {
  if (step === 0) {
    if (!has(form.first_name) || !has(form.last_name)) return "Enter your first and last name.";
    if (!has(form.mother_maiden_name)) return "Enter your mother's maiden name.";
    if (!has(form.birth_date)) return "Select your date of birth.";
    if (!has(form.age)) return "Pick your date of birth so we can compute your age.";
    if (!has(form.gender)) return "Select your gender.";
    if (!has(form.civil_status)) return "Select your civil status.";
    if (!has(form.mobile)) return "Enter your primary mobile number.";
    if (!has(form.contact_email)) return "Enter your active email address.";
    return "";
  }
  if (step === 1) {
    if (!has(form.region)) return "Select your region.";
    if (!has(form.city)) return "Select your city or municipality.";
    if (!has(form.barangay)) return "Select your barangay.";
    if (!has(form.street)) return "Enter your house, street and subdivision.";
    if (!has(form.home_ownership)) return "Select your home ownership status.";
    if (!form.same_as_present) {
      if (!has(form.permanent_region)) return "Select your permanent region.";
      if (!has(form.permanent_city)) return "Select your permanent city or municipality.";
      if (!has(form.permanent_barangay)) return "Select your permanent barangay.";
      if (!has(form.permanent_street)) return "Enter your permanent house and street.";
    }
    return "";
  }
  if (step === 2) {
    if (!has(form.employer)) return "Enter your employer or business name.";
    if (!has(form.job_title)) return "Enter your job title or position.";
    if (!has(form.monthly_income)) return "Enter your gross monthly income.";
    return "";
  }
  if (step === 3) {
    if (!has(form.id_type)) return "Choose the ID you will verify with.";
    if (!has(form.id_front_uri) || !has(form.id_back_uri)) return "Capture the front and back of your ID.";
    if (!has(form.id_number)) return "Confirm the ID number on your card.";
    if (!has(form.selfie_uri) || !form.liveness_passed) return "Complete the liveness check.";
    if (!(Number(form.face_match_score) >= 50)) return "Your selfie must match the photo on your ID.";
    return "";
  }
  if (step === 4) {
    if (has(form.comaker_name) && !has(form.comaker_mobile)) return "Enter your co-maker's mobile number.";
    return "";
  }
  if (step === 5) {
    const complete = references.filter((row) => has(row.name) && has(row.mobile));
    if (complete.length < 2) return "Give at least two references with a name and mobile number.";
    return "";
  }
  return "";
}

export const toNumber = (value) => {
  const n = Number(String(value ?? "").replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? n : 0;
};