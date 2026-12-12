import { Link } from "@tanstack/react-router";
import LoanStatus from "@/components/ph/LoanStatus";
import { peso, shortDate } from "@/lib/format";

export default function LoanTile({ loan }) {
  const total = Number(loan.total_payable || 0);
  const paid = Number(loan.amount_paid || 0);
  const progress = total > 0 ? Math.min(100, Math.round((paid / total) * 100)) : 0;

  return (
    <Link
      to="/app/loans/$loanId"
      params={{ loanId: loan.id }}
      className="block rounded-2xl bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.05)]"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-display text-[11px] text-[#8A9099]">{loan.reference}</p>
          <p className="mt-0.5 font-display text-[18px] font-bold text-[#0F172A]">{peso(loan.balance)}</p>
          <p className="text-[11px] text-[#8A9099]">remaining of {peso(total)}</p>
        </div>
        <LoanStatus loan={loan} />
      </div>

      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#EEF2F7]">
        <div className="h-full rounded-full bg-[#007DFE]" style={{ width: `${progress}%` }} />
      </div>
      <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#8A9099]">
        <span>{progress}% paid</span>
        <span>Due {shortDate(loan.due_date)}</span>
      </div>
    </Link>
  );
}