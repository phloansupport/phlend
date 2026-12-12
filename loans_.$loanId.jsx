import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { useBorrowerAccount } from "@/hooks/useBorrowerAccount";
import LoanStatus from "@/components/ph/LoanStatus";
import PaymentRow from "@/components/borrower/PaymentRow";
import { peso, shortDate } from "@/lib/format";

export const Route = createFileRoute("/app/loans_/$loanId")({
  head: () => ({ meta: [{ title: "Loan details · PHLEND" }] }),
  component: LoanDetailPage,
});

function LoanDetailPage() {
  const { loanId } = Route.useParams();
  const { data } = useBorrowerAccount();
  const loan = (data.loans ?? []).find((row) => row.id === loanId);
  const payments = (data.repayments ?? []).filter((payment) => payment.loan_id === loanId);

  if (!loan) {
    return (
      <div className="px-4 py-6">
        <Link to="/app/loans" className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#007DFE]">
          <ArrowLeft className="h-4 w-4" /> Back to loans
        </Link>
        <p className="mt-4 rounded-2xl bg-white px-4 py-8 text-center text-[12px] text-[#8A9099]">
          This loan is not on your account.
        </p>
      </div>
    );
  }

  const total = Number(loan.total_payable || 0);
  const paid = Number(loan.amount_paid || 0);
  const progress = total ? Math.min(100, Math.round((paid / total) * 100)) : 0;

  const advance = loan.kind === "advance";
  const terms = advance
    ? [
        { label: "Amount drawn", value: peso(loan.principal) },
        { label: "Service charge", value: peso(loan.service_charge) },
        { label: "Fees", value: peso(loan.fees_total) },
        { label: "Received", value: peso(loan.net_proceeds) },
        { label: "Total payable", value: peso(loan.total_payable) },
        { label: "Paid so far", value: peso(loan.amount_paid) },
        { label: "Released", value: shortDate(loan.start_date) },
        { label: "Due date", value: shortDate(loan.due_date) },
      ]
    : [
        { label: "Principal", value: peso(loan.principal) },
        { label: "Monthly payment", value: peso(loan.monthly_payment) },
        { label: "Interest / month", value: `${loan.interest_rate}%` },
        { label: "Term", value: `${loan.term_months} months` },
        { label: "Total payable", value: peso(loan.total_payable) },
        { label: "Paid so far", value: peso(loan.amount_paid) },
        { label: "Released", value: shortDate(loan.start_date) },
        { label: "Due date", value: shortDate(loan.due_date) },
      ];

  return (
    <div>
      <header className="rounded-b-[28px] bg-gradient-to-b from-[#1E90FF] to-[#0067D6] px-5 pb-10 pt-4 text-white">
        <Link to="/app/loans" className="inline-flex items-center gap-1.5 text-[12px] font-medium text-white/90">
          <ArrowLeft className="h-4 w-4" /> My loans
        </Link>
        <div className="mt-3 flex items-start justify-between gap-3">
          <div>
            <p className="font-display text-[11px] text-white/70">{loan.reference}</p>
            <p className="mt-1 font-display text-[28px] font-bold tracking-tight">{peso(loan.balance)}</p>
            <p className="text-[12px] text-white/80">remaining of {peso(total)}</p>
          </div>
          <span className="rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-semibold">
            {loan.status === "active" ? (progress >= 100 ? "Paid" : "Active") : loan.status === "closed" ? "Closed" : "Cancelled"}
          </span>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/25">
          <div className="h-full rounded-full bg-white" style={{ width: `${progress}%` }} />
        </div>
        <p className="mt-1.5 text-[11px] text-white/80">
          {progress}% paid · due {shortDate(loan.due_date)}
        </p>
      </header>

      <div className="-mt-6 space-y-4 px-4">
        <div className="rounded-2xl bg-white p-4 shadow-[0_12px_30px_rgba(0,60,140,0.10)]">
          <div className="flex items-center justify-between">
            <h2 className="text-[13px] font-semibold">Loan details</h2>
            <LoanStatus loan={loan} />
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-3">
            {terms.map((item) => (
              <div key={item.label}>
                <dt className="text-[10px] uppercase tracking-[0.12em] text-[#8A9099]">{item.label}</dt>
                <dd className="mt-0.5 text-[13px] font-semibold text-[#0F172A]">{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="rounded-2xl bg-white px-4 py-2 shadow-[0_2px_10px_rgba(15,23,42,0.05)]">
          <h2 className="py-2 text-[13px] font-semibold">Payment history</h2>
          <div className="divide-y divide-[#F1F5F9]">
            {payments.length === 0 ? (
              <p className="py-5 text-center text-[12px] text-[#8A9099]">No payments on this loan yet.</p>
            ) : (
              payments.map((payment) => <PaymentRow key={payment.id} payment={payment} />)
            )}
          </div>
        </div>

        {loan.status === "active" ? (
          <Link
            to="/app/pay"
            className="block rounded-xl bg-[#007DFE] py-3.5 text-center text-[14px] font-semibold text-white"
          >
            Pay this loan
          </Link>
        ) : null}
      </div>
    </div>
  );
}