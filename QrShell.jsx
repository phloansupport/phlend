import { ArrowLeft } from "lucide-react";

export default function QrShell({ title, onBack, right = null, tone = "blue", children }) {
  const header =
    tone === "navy"
      ? "bg-[#0A1F44]"
      : tone === "reader"
        ? "bg-[#1873E8]"
        : tone === "gcash"
          ? "bg-[#007DFE]"
          : "bg-[#0057E9]";
  return (
    <div className="mx-auto w-full max-w-[430px] overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm">
      <div className={`flex h-14 items-center px-2 ${header}`}>
        <div className="flex w-10 justify-start">
          {onBack ? (
            <button type="button" onClick={onBack} aria-label="Go back" className="p-1.5 text-white">
              <ArrowLeft className="h-5 w-5" />
            </button>
          ) : null}
        </div>
        <p className="flex-1 truncate text-center text-[16px] font-semibold text-white">{title}</p>
        <div className="flex w-10 justify-end">{right}</div>
      </div>
      {children}
    </div>
  );
}