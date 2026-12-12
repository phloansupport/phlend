import { Loader2 } from "lucide-react";
import InstitutionLogo from "@/components/zf/InstitutionLogo";

export default function InstitutionList({ items, selectedKey, onSelect, loading, error, emptyText }) {
  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-10 text-[12px] text-[#8A9099]">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading the payout list
      </div>
    );
  }

  if (error) {
    return <p className="py-8 text-center text-[12px] leading-relaxed text-[#C43B33]">{error}</p>;
  }

  if (!items.length) {
    return <p className="py-8 text-center text-[12px] text-[#8A9099]">{emptyText}</p>;
  }

  return (
    <div className="max-h-[300px] overflow-y-auto">
      {items.map((item) => {
        const active = item.key === selectedKey;
        return (
          <button
            key={item.key}
            type="button"
            onClick={() => onSelect(item)}
            className={`flex w-full items-center gap-3 border-b border-[#F1F5F9] px-1 py-2.5 text-left last:border-b-0 ${
              active ? "bg-[#F2F8FF]" : ""
            }`}
          >
            <InstitutionLogo name={item.name} logo={item.logo} logoAlt={item.logoAlt} className="h-9 w-9" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-semibold text-[#0F172A]">{item.name}</span>
              <span className="block text-[10.5px] uppercase tracking-wide text-[#8A9099]">
                {item.kind === "ewallet" ? "E-wallet" : "Bank"} · {item.rail === "pesonet" ? "PESONet" : "InstaPay"}
              </span>
            </span>
            <span
              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                active ? "border-[#007DFE] bg-[#007DFE]" : "border-[#CBD5E1]"
              }`}
            >
              {active ? <span className="h-1.5 w-1.5 rounded-full bg-white" /> : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}