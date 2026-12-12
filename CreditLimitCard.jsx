import { AlertTriangle, ShieldCheck } from "lucide-react";
import { peso } from "@/lib/format";

export default function CreditLimitCard({ decision }) {
  if (!decision.eligible) {
    return (
      <div className="rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] p-4">
        <p className="flex items-center gap-1.5 text-[12px] font-semibold text-[#B45309]">
          <AlertTriangle className="h-4 w-4" /> No limit yet
        </p>
        <p className="mt-1 text-[11px] leading-relaxed text-[#B45309]/90">{decision.reason}</p>
        <p className="mt-1.5 text-[11px] leading-relaxed text-[#B45309]/90">
          You can still submit. A credit officer will review it within 1 to 3 days.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-gradient-to-b from-[#1E90FF] to-[#0067D6] p-5 text-white shadow-[0_12px_30px_rgba(0,60,140,0.18)]">
      <p className="text-[10px] uppercase tracking-[0.14em] text-white/75">Your credit limit</p>
      <p className="mt-1 font-display text-[30px] font-bold tracking-tight">{peso(decision.limit)}</p>
      <p className="mt-1 flex items-center gap-1.5 text-[11px] text-white/80">
        <ShieldCheck className="h-3.5 w-3.5" /> Set by PHLEND from your income and obligations
      </p>
      <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-white/15 p-3">
        <div>
          <p className="text-[10px] uppercase tracking-[0.1em] text-white/70">Monthly payment</p>
          <p className="mt-0.5 text-[13px] font-semibold">{peso(decision.quote.monthly)}</p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-[0.1em] text-white/70">Total payable</p>
          <p className="mt-0.5 text-[13px] font-semibold">{peso(decision.quote.total)}</p>
        </div>
      </div>
    </div>
  );
}