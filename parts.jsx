export function Field({ label, hint, children }) {
  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8A9099]">{label}</p>
      {hint ? <p className="mt-0.5 text-[11px] text-[#98A0A9]">{hint}</p> : null}
      <div className="mt-2">{children}</div>
    </div>
  );
}

export function Chip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-3.5 py-2 text-[12px] font-semibold transition-colors ${
        active ? "border-[#007DFE] bg-[#EAF2FF] text-[#007DFE]" : "border-[#E2E8F0] bg-white text-[#5B6472]"
      }`}
    >
      {children}
    </button>
  );
}

export function MoneyInput({ value, onChange, placeholder = "0" }) {
  return (
    <div className="flex items-center gap-1 rounded-xl border border-[#E2E8F0] px-3 focus-within:border-[#007DFE]">
      <span className="text-[13px] font-semibold text-[#8A9099]">₱</span>
      <input
        inputMode="numeric"
        value={value}
        onChange={(event) => onChange(event.target.value.replace(/[^0-9]/g, ""))}
        placeholder={placeholder}
        className="h-11 w-full bg-transparent text-[14px] font-medium text-[#0F172A] outline-none"
      />
    </div>
  );
}