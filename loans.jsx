import { createFileRoute } from "@tanstack/react-router";
import { useBorrowerAccount } from "@/hooks/useBorrowerAccount";
import LoanTile from "@/components/borrower/LoanTile";
import { peso } from "@/lib/format";

export const Route = createFileRoute("/app/loans")({
  head: () => ({ meta: [{ title: "My loans · PHLEND" }] }),
  component: LoansPage,
});

function LoansPage() {
  const { data } = useBorrowerAccount();
  const loans = data.loans ?? [];
  const active = loans.filter((loan) => loan.status === "active");
  const outstanding = active.reduce((sum, loan) => sum + Number(loan.balance || 0), 0);

  return (
    <div>
      <header className="rounded-b-[28px] bg-gradient-to-b from-[#1E90FF] to-[#0067D6] px-5 pb-8 pt-6 text-white">
        <p className="text-[11px] uppercase tracking-[0.16em] text-white/70">PHLEND</p>
        <h1 className="mt-1 text-[20px] font-semibold">My loans</h1>
        <p className="mt-1 text-[12px] text-white/80">
          {loans.length} loan{loans.length === 1 ? "" : "s"} · {peso(outstanding)} outstanding
        </p>
      </header>

      <div className="space-y-2.5 px-4 py-4">
        {loans.length === 0 ? (
          <p className="rounded-2xl bg-white px-4 py-8 text-center text-[12px] text-[#8A9099]">
            You have no loans on record yet.
          </p>
        ) : (
          loans.map((loan) => <LoanTile key={loan.id} loan={loan} />)
        )}
      </div>
    </div>
  );
}