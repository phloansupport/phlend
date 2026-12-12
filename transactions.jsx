import { createFileRoute } from "@tanstack/react-router";
import { useBorrowerAccount } from "@/hooks/useBorrowerAccount";
import PaymentRow from "@/components/borrower/PaymentRow";

export const Route = createFileRoute("/app/transactions")({
  head: () => ({ meta: [{ title: "Transaction · PHLEND" }] }),
  component: TransactionsPage,
});

function TransactionsPage() {
  const { data } = useBorrowerAccount();
  const payments = data.repayments ?? [];

  return (
    <div className="pb-6">
      <header className="rounded-b-[28px] bg-gradient-to-b from-[#1E90FF] to-[#0067D6] px-5 pb-8 pt-6 text-white">
        <p className="text-[11px] uppercase tracking-[0.16em] text-white/70">PHLEND</p>
        <h1 className="mt-1 text-[20px] font-semibold">Transaction</h1>
        <p className="mt-1 text-[12px] text-white/80">All your loan payments in one list.</p>
      </header>

      <div className="px-4 pt-4">
        <div className="divide-y divide-[#F1F5F9] rounded-2xl bg-white px-4 shadow-[0_2px_10px_rgba(15,23,42,0.05)]">
          {payments.length === 0 ? (
            <p className="py-10 text-center text-[12px] text-[#8A9099]">No transactions yet.</p>
          ) : (
            payments.map((payment) => <PaymentRow key={payment.id} payment={payment} />)
          )}
        </div>
      </div>
    </div>
  );
}