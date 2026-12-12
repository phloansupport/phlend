import { Link } from "@tanstack/react-router";
import { ChevronRight, Info } from "lucide-react";

export default function DeclinedCard() {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-[0_12px_30px_rgba(0,60,140,0.12)]">
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FDECEA] text-[#C43B33]">
          <Info className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[13px] font-semibold text-[#0F172A]">Not approved this time</p>
          <p className="text-[11px] text-[#8A9099]">Your PHLEND application was declined</p>
        </div>
      </div>

      <p className="mt-3 rounded-xl bg-[#F5F9FF] px-3 py-2 text-[11px] leading-relaxed text-[#5B6472]">
        You can still apply with an SEC-registered partner lender. They decide their own rates and terms.
      </p>

      <Link
        to="/app/partners"
        className="mt-3 flex items-center justify-between rounded-full bg-[#007DFE] px-4 py-2.5 text-[13px] font-semibold text-white"
      >
        Try a partner lender
        <ChevronRight className="h-4 w-4" />
      </Link>
    </div>
  );
}