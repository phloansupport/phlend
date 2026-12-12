import { Link } from "@tanstack/react-router";
import LoanStatus from "@/components/ph/LoanStatus";
import { peso, shortDate } from "@/lib/format";

export default function LoanCard({ loan }) {
  const total = Number(loan.total_payable || 0);
  const paid = Number(loan.amount_paid || 0);
  const progress = total > 0 ? Math.min(100, Math.round((paid / total) * 100)) : 0;

  return (
    <Link
      to="/loans/$loanId"
      params={{ loanId: loan.id }}
      className="block rounded-[22px] border border-[#EAF1FA] bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.04)] transition-colors hover:border-[#BFD9F7]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[14px] font-semibold text-[#0F172A]">{loan.borrower_name}</p>
          <p className="mt-0.5 font-display text-[11px] text-[#94A3B8]">{loan.reference}</p>
        </div>
        <LoanStatus loan={loan} />
      </div>

      <div className="mt-3 flex items-end justify-between gap-3">
        <div>
          <p className="text-[11px] text-[#64748B]">Outstanding balance</p>
          <p className="font-display text-[18px] font-semibold text-[#0F172A]">{peso(loan.balance)}</p>
        </div>
        <div className="text-right">
          <p className="text-[11px] text-[#64748B]">
            Principal · {loan.term_months} mo
          </p>
          <p className="text-[12px] font-medium text-[#475569]">{peso(loan.principal)}</p>
        </div>
      </div>

      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#EEF2F7]">
        <div className="h-full rounded-full bg-[#007DFE]" style={{ width: `${progress}%` }} />
      </div>
      <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-[#94A3B8]">
        <span>
          {peso(paid)} of {peso(total)} paid
        </span>
        <span>Due {shortDate(loan.due_date)}</span>
      </div>
    </Link>
  );
}