import { Link } from "@tanstack/react-router";
import { Zap } from "lucide-react";

export default function CreditOfferCard() {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-[#EEF5FF] p-5 shadow-[0_12px_30px_rgba(0,60,140,0.12)]">
      <span className="inline-flex rounded-full bg-[#A3C1FF] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-white">
        PHLEND Easy Credit
      </span>

      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-[24px] font-bold leading-tight tracking-tight text-[#0F172A]">Extra budget?</h2>
          <p className="mt-1.5 text-[12px] leading-relaxed text-[#5B6472]">
            Get up to ₱1,500 in seconds with PHLEND Easy Credit
          </p>
        </div>
        <span className="relative flex h-16 w-16 shrink-0 items-center justify-center">
          <span className="absolute h-12 w-12 rounded-full bg-[#7C5CFF]/20 blur-lg" />
          <span className="absolute h-14 w-1 rotate-[24deg] rounded-full bg-[#7C5CFF]/40" />
          <span className="absolute h-10 w-1 -rotate-[38deg] rounded-full bg-[#7C5CFF]/30" />
          <Zap className="relative h-11 w-11 fill-[#FFC533] text-[#FFC533] drop-shadow-[0_4px_10px_rgba(255,197,51,0.55)]" />
        </span>
      </div>

      <Link
        to="/app/apply"
        className="mt-4 block rounded-full bg-[#0F172A] py-3 text-center text-[14px] font-semibold text-white"
      >
        Apply now
      </Link>
      <p className="mt-2 text-center text-[10px] text-[#8A9099]">Credit approval is based on your eligibility</p>
    </div>
  );
}