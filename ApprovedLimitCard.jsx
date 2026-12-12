import { Link } from "@tanstack/react-router";
import { BadgeCheck, ChevronRight } from "lucide-react";
import { peso } from "@/lib/format";

export default function ApprovedLimitCard({ application }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-[0_12px_30px_rgba(0,60,140,0.12)]">
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E7F8EE] text-[#0B8A45]">
          <BadgeCheck className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[13px] font-semibold text-[#0F172A]">Credit limit approved</p>
          <p className="text-[11px] text-[#8A9099]">Ready to use on your account</p>
        </div>
      </div>

      <p className="mt-3 font-display text-[30px] font-bold leading-none tracking-tight text-[#0F172A]">
        {peso(application.credit_limit)}
      </p>
      <p className="mt-1.5 text-[11px] text-[#8A9099]">
        {application.term_months} months · {peso(application.monthly_payment)} monthly
      </p>

      <p className="mt-3 rounded-xl bg-[#F5F9FF] px-3 py-2 text-[11px] leading-relaxed text-[#5B6472]">
        Your application {application.reference} passed the PHLEND check. Draw any amount up to this limit and we
        send it straight to your e-wallet or bank.
      </p>

      <Link
        to="/app/disburse"
        className="mt-3 flex items-center justify-between rounded-full bg-[#007DFE] px-4 py-2.5 text-[13px] font-semibold text-white"
      >
        Get funds
        <ChevronRight className="h-4 w-4" />
      </Link>
      <Link
        to="/app/loans"
        className="mt-2 flex items-center justify-center gap-1 rounded-full border border-[#D7E6FA] py-2 text-[12px] font-semibold text-[#0071E3]"
      >
        View my loans
      </Link>
    </div>
  );
}