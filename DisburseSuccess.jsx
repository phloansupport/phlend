import { Link } from "@tanstack/react-router";
import { CheckCircle2, ChevronRight } from "lucide-react";
import { peso } from "@/lib/format";
import { dueLabel } from "@/lib/disburse";

export default function DisburseSuccess({ result }) {
  const { loan, payout } = result;

  return (
    <div className="space-y-3">
      <div className="rounded-3xl bg-white p-6 text-center shadow-[0_12px_30px_rgba(0,60,140,0.10)]">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E7F8EE] text-[#0B8A45]">
          <CheckCircle2 className="h-7 w-7" />
        </span>
        <p className="mt-3 text-[15px] font-semibold text-[#0F172A]">Your funds are on the way</p>
        <p className="mt-1 font-display text-[30px] font-bold leading-none tracking-tight text-[#0F172A]">
          {peso(loan.net_proceeds)}
        </p>
        <p className="mt-1.5 text-[11.5px] text-[#8A9099]">
          to {payout.institution} ••••{payout.account_last4}
        </p>

        <div className="mt-4 space-y-1.5 rounded-2xl bg-[#F5F9FF] px-4 py-3 text-left">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-[#8A9099]">Reference</span>
            <span className="font-display text-[11.5px] font-semibold text-[#0F172A]">{loan.reference}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-[#8A9099]">Due date</span>
            <span className="text-[11.5px] font-semibold text-[#0F172A]">{dueLabel(loan.due_date)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-[#8A9099]">Total to repay</span>
            <span className="font-display text-[12.5px] font-bold text-[#0071E3]">{peso(loan.total_payable)}</span>
          </div>
        </div>

        <p className="mt-3 text-[10.5px] leading-relaxed text-[#8A9099]">
          Transfers usually arrive within minutes. Some banks take until the next banking day.
        </p>
      </div>

      <Link
        to="/app/loans/$loanId"
        params={{ loanId: loan.id }}
        className="flex items-center justify-between rounded-full bg-[#007DFE] px-5 py-3.5 text-[13.5px] font-semibold text-white"
      >
        View my loan
        <ChevronRight className="h-4 w-4" />
      </Link>
      <Link to="/app" className="block py-1 text-center text-[12.5px] font-semibold text-[#0071E3]">
        Back to my account
      </Link>
    </div>
  );
}