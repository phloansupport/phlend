export const GCASH_INPUT =
  "h-11 w-full rounded-2xl border border-[#E4EDF9] bg-[#F7FAFF] px-3.5 text-[13px] text-[#0F172A] outline-none placeholder:text-[#A9B6C8] focus:border-[#007DFE] focus:bg-white";

/** A labelled field in the console's GCash-style forms. */
export default function FormField({ label, hint, children }) {
  return (
    <label className="block">
      <span className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#8FA0B5]">{label}</span>
      <div className="mt-1.5">{children}</div>
      {hint ? <p className="mt-1 text-[10.5px] leading-relaxed text-[#A0AEC0]">{hint}</p> : null}
    </label>
  );
}