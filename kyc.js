export const ID_TYPES = [
  { value: "philsys", label: "PhilSys / National ID", note: "ePhilID or physical card" },
  { value: "drivers_license", label: "Driver's License", note: "LTO card, non-pro or pro" },
  { value: "passport", label: "Philippine Passport", note: "Data page" },
  { value: "umid", label: "UMID", note: "SSS / GSIS Unified ID" },
  { value: "prc", label: "PRC ID", note: "Professional Regulation Commission" },
  { value: "postal", label: "Postal ID", note: "Philippine Postal Corporation" },
  { value: "voters", label: "Voter's ID", note: "COMELEC certification" },
  { value: "sss", label: "SSS ID", note: "Digitized SSS card" },
];

export const ID_TYPE_VALUES = ID_TYPES.map((type) => type.value);

export const idTypeLabel = (value) =>
  ID_TYPES.find((type) => type.value === value)?.label ?? "Government ID";