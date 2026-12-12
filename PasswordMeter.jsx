const LEVELS = [
  { label: "Too short", color: "#E8A5A0", width: "25%" },
  { label: "Weak", color: "#F0B860", width: "50%" },
  { label: "Good", color: "#6FB6FF", width: "75%" },
  { label: "Strong", color: "#12A87A", width: "100%" },
];

function scorePassword(value) {
  if (!value) return -1;
  let score = 0;
  if (value.length >= 6) score += 1;
  if (value.length >= 10) score += 1;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1;
  if (/\d/.test(value) || /[^A-Za-z0-9]/.test(value)) score += 1;
  return Math.min(3, Math.max(0, score - 1));
}

/** A four-step visual hint for the password being typed. */
export default function PasswordMeter({ value }) {
  const score = scorePassword(value);
  const level = score >= 0 ? LEVELS[score] : null;

  return (
    <div className="mt-2">
      <div className="flex gap-1" aria-hidden="true">
        {[0, 1, 2, 3].map((index) => (
          <span
            key={index}
            className="h-1 flex-1 rounded-full transition-colors duration-300"
            style={{ background: level && index <= score ? level.color : "#E9EFF7" }}
          />
        ))}
      </div>
      <p className="mt-1.5 text-[10.5px] text-[#98A2B3]" aria-live="polite">
        {level ? `Password strength: ${level.label}` : "At least 6 characters. Longer is safer."}
      </p>
    </div>
  );
}