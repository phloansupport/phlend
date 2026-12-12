import { ChevronDown } from "lucide-react";

const inputClass =
  "h-11 w-full rounded-xl border border-[#E2E8F0] bg-white px-3 text-[13.5px] font-medium text-[#0F172A] outline-none placeholder:text-[#B3BAC3] focus:border-[#007DFE]";

export function Section({ title, hint, children }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.05)]">
      <p className="text-[13px] font-semibold text-[#0F172A]">{title}</p>
      {hint ? <p className="mt-0.5 text-[11px] leading-relaxed text-[#8A9099]">{hint}</p> : null}
      <div className="mt-4 space-y-4">{children}</div>
    </div>
  );
}

export function Field({ label, hint, children }) {
  return (
    <div>
      <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#8A9099]">{label}</p>
      {hint ? <p className="mt-0.5 text-[10.5px] text-[#98A0A9]">{hint}</p> : null}
      <div className="mt-1.5">{children}</div>
    </div>
  );
}

export function TextField({ label, hint, value, onChange, placeholder, type = "text", inputMode }) {
  return (
    <Field label={label} hint={hint}>
      <input
        type={type}
        inputMode={inputMode}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={inputClass}
      />
    </Field>
  );
}

export function SelectField({ label, hint, value, onChange, options, placeholder = "Select" }) {
  return (
    <Field label={label} hint={hint}>
      <div className="relative">
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={`${inputClass} appearance-none pr-9`}
        >
          <option value="">{placeholder}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A9099]" />
      </div>
    </Field>
  );
}

export function Chips({ label, hint, value, onChange, options }) {
  return (
    <Field label={label} hint={hint}>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => onChange(option)}
            className={`rounded-full border px-3.5 py-2 text-[12px] font-semibold transition-all duration-200 active:scale-95 ${
              value === option
                ? "border-[#007DFE] bg-[#EAF2FF] text-[#007DFE]"
                : "border-[#E2E8F0] bg-white text-[#5B6472]"
            }`}
          >
            {option}
          </button>
        ))}
      </div>
    </Field>
  );
}

export function MoneyField({ label, hint, value, onChange, placeholder = "0" }) {
  return (
    <Field label={label} hint={hint}>
      <div className="flex items-center gap-1 rounded-xl border border-[#E2E8F0] px-3 focus-within:border-[#007DFE]">
        <span className="text-[13px] font-semibold text-[#8A9099]">₱</span>
        <input
          inputMode="numeric"
          value={value}
          onChange={(event) => onChange(event.target.value.replace(/[^0-9]/g, ""))}
          placeholder={placeholder}
          className="h-11 w-full bg-transparent text-[13.5px] font-medium text-[#0F172A] outline-none"
        />
      </div>
    </Field>
  );
}