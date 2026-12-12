import { createFileRoute, Link } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useZfQuery } from "@/hooks/useZf";
import { useLiveEntities } from "@/hooks/useLiveEntities";
import { peso, shortDate } from "@/lib/format";

export const Route = createFileRoute("/_authed/repayments")({
  head: () => ({ meta: [{ title: "Payments · PHLEND" }] }),
  component: RepaymentsPage,
});

const METHOD_LABEL = { cash: "Cash", gcash: "GCash", bank_transfer: "Bank transfer" };
const METHOD_STYLE = {
  cash: "bg-[#E7F8EE] text-[#0B8A45]",
  gcash: "bg-[#EAF2FF] text-[#007DFE]",
  bank_transfer: "bg-[#F1EBFE] text-[#6D3BD1]",
};

function RepaymentsPage() {
  const { data, loading, error, refresh } = useZfQuery(async () => {
    const page = await base44.entities.Repayment.list({ sort: "-paid_at", limit: 200 });
    return { payments: page?.items ?? [] };
  });
  useLiveEntities(["Repayment"], refresh);

  const payments = data?.payments ?? [];
  const total = payments.reduce((sum, payment) => sum + Number(payment.amount || 0), 0);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] font-semibold tracking-tight">Payments</h1>
        <p className="mt-1 text-[13px] text-[#64748B]">
          {payments.length} payment{payments.length === 1 ? "" : "s"} recorded · {peso(total)} collected
        </p>
      </div>

      {loading && !data ? (
        <div className="flex items-center justify-center gap-2 py-16 text-[13px] text-[#64748B]">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading payments
        </div>
      ) : error ? (
        <p className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[13px] text-[#B91C1C]">
          {error.message}
        </p>
      ) : payments.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-white px-4 py-12 text-center">
          <p className="text-[13px] font-medium text-[#475569]">No payments yet</p>
          <p className="mt-1 text-[12px] text-[#94A3B8]">Record a payment from any loan to see it here.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
          <ul className="divide-y divide-[#F1F5F9]">
            {payments.map((payment) => (
              <li key={payment.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold text-[#0F172A]">{payment.borrower_name}</p>
                  <p className="truncate text-[11px] text-[#94A3B8]">
                    <Link to="/loans/$loanId" params={{ loanId: payment.loan_id }} className="font-display hover:text-[#007DFE]">
                      {payment.loan_reference}
                    </Link>{" "}
                    · {shortDate(payment.paid_at)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      METHOD_STYLE[payment.method] ?? METHOD_STYLE.cash
                    }`}
                  >
                    {METHOD_LABEL[payment.method] ?? payment.method}
                  </span>
                  <span className="font-display text-[13px] font-semibold text-[#0B8A45]">+{peso(payment.amount)}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}