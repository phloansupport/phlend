export const peso = (value) =>
  "₱" +
  Number(value ?? 0).toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export const pesoShort = (value) => {
  const n = Number(value ?? 0);
  if (Math.abs(n) >= 1000000) return "₱" + (n / 1000000).toFixed(2) + "M";
  if (Math.abs(n) >= 1000) return "₱" + (n / 1000).toFixed(1) + "k";
  return peso(n);
};

export const clockTime = (value) => {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleTimeString("en-PH", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
};

export const shortDate = (value) => {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-PH", { month: "short", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false });
};