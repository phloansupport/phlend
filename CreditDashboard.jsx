import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowDownLeft, Eye, EyeOff, Info } from "lucide-react";
import { peso, shortDate } from "@/lib/format";
import { MIN_DISBURSE } from "@/lib/disburse";
import PaymentRow from "@/components/borrower/PaymentRow";

const FALLBACK_LIMIT = 50000;

export default function CreditDashboard({ loan, applications = [], repayments = [] }) {
  const [hidden, setHidden] = useState(false);

  const approved = applications.find((row) => row.status === "approved" && Number(row.credit_limit) > 0);
  const limit = Number(approved?.credit_limit || loan.principal || FALLBACK_LIMIT);
  const outstanding = Number(loan.balance || 0);
  const used = Math.min(limit, outstanding);
  const available = Math.max(0, limit - used);
  const percent = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;
  const bill = Math.min(Number(loan.monthly_payment || 0), outstanding);
  const loanLink = { to: "/app/loans/$loanId", params: { loanId: loan.id } };
  const money = (value) => (hidden ? "₱••••••" : peso(value));

  return (
    <div>
      <div className="rounded-3xl bg-white p-5 shadow-[0_12px_30px_rgba(0,60,140,0.10)]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-display text-[29px] font-bold leading-none tracking-tight text-[#0F172A]">
              {money(available)}
            </p>
            <p className="mt-1.5 text-[11.5px] text-[#8A9099]">Available credit</p>
          </div>
          <button
            type="button"
            onClick={() => setHidden((value) => !value)}
            aria-label={hidden ? "Show amounts" : "Hide amounts"}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F5F9FF] text-[#64748B]"
          >
            {hidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>

        <p className="mt-4 inline-flex items-center gap-1 text-[11.5px] font-medium text-[#475569]">
          <ArrowDownLeft className="h-3.5 w-3.5 text-[#007DFE]" />
          {money(used)} used
        </p>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EAF2FF]">
          <div className="h-full rounded-full bg-[#007DFE]" style={{ width: `${percent}%` }} />
        </div>
        <div className="mt-1.5 flex items-center justify-between text-[10.5px] text-[#8A9099]">
          <span>₱0</span>
          <span>{peso(limit)} limit</span>
        </div>

        {available >= MIN_DISBURSE ? (
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Link
              to="/app/disburse"
              className="flex items-center justify-center rounded-full bg-[#007DFE] py-3 text-[13px] font-semibold text-white"
            >
              Get funds
            </Link>
            <Link
              {...loanLink}
              className="flex items-center justify-center rounded-full bg-[#EAF4FF] py-3 text-[13px] font-semibold text-[#0071E3]"
            >
              View my loan
            </Link>
          </div>
        ) : (
          <Link
            {...loanLink}
            className="mt-4 flex w-full items-center justify-center rounded-full bg-[#EAF4FF] py-3 text-[13px] font-semibold text-[#0071E3]"
          >
            View my loan
          </Link>
        )}
      </div>

      <div className="mt-3 rounded-3xl bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.05)]">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[13px] font-semibold text-[#0F172A]">Outstanding balance</p>
          <p className="font-display text-[15px] font-bold text-[#0F172A]">{money(outstanding)}</p>
        </div>
        <p className="mt-1.5 text-[11px] leading-relaxed text-[#8A9099]">
          Includes your unpaid credit plus interest for the remaining term.
        </p>
        <Link
          to="/app/pay"
          className="mt-3 block w-full rounded-full bg-[#007DFE] py-3 text-center text-[13px] font-semibold text-white"
        >
          Pay now
        </Link>
        <p className="mt-2 text-center text-[10.5px] text-[#8A9099]">Pay partially or in full anytime.</p>
      </div>

      <div className="mt-3 rounded-3xl bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.05)]">
        <div className="flex items-center justify-between gap-3">
          <p className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#0F172A]">
            Latest bill <Info className="h-3.5 w-3.5 text-[#8A9099]" />
          </p>
          <p className="font-display text-[15px] font-bold text-[#0F172A]">{money(bill)}</p>
        </div>
        <div className="mt-1 flex items-center justify-between gap-2 text-[10.5px] text-[#8A9099]">
          <span className="truncate">{loan.reference}</span>
          <span className="shrink-0">Due {shortDate(loan.due_date)}</span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Link
            {...loanLink}
            className="rounded-full border border-[#D7E6FA] py-2.5 text-center text-[12px] font-semibold text-[#0071E3]"
          >
            View statement
          </Link>
          <Link
            to="/app/pay"
            className="rounded-full border border-[#D7E6FA] py-2.5 text-center text-[12px] font-semibold text-[#0071E3]"
          >
            Pay this bill
          </Link>
        </div>
      </div>

      <div className="mt-5">
        <div className="flex items-center justify-between px-1">
          <p className="text-[13px] font-semibold text-[#0F172A]">Transactions</p>
          <Link to="/app/transactions" className="text-[11.5px] font-semibold text-[#0071E3]">
            See all
          </Link>
        </div>
        <div className="mt-2 divide-y divide-[#F1F5F9] rounded-2xl bg-white px-4 shadow-[0_2px_10px_rgba(15,23,42,0.05)]">
          {repayments.length === 0 ? (
            <p className="py-8 text-center text-[12px] text-[#8A9099]">No payments yet.</p>
          ) : (
            repayments.slice(0, 3).map((payment) => <PaymentRow key={payment.id} payment={payment} />)
          )}
        </div>
      </div>
    </div>
  );
}