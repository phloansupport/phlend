import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import DisburseWizard from "@/components/borrower/disburse/DisburseWizard";

export const Route = createFileRoute("/app/disburse")({
  head: () => ({ meta: [{ title: "Get funds · PHLEND" }] }),
  component: DisbursePage,
});

function DisbursePage() {
  return (
    <div className="pb-6">
      <header className="rounded-b-[28px] bg-gradient-to-b from-[#1E90FF] to-[#0067D6] px-5 pb-10 pt-4 text-white">
        <Link to="/app" className="inline-flex items-center gap-1.5 text-[12px] font-medium text-white/90">
          <ArrowLeft className="h-4 w-4" /> Loan
        </Link>
        <h1 className="mt-3 text-[20px] font-semibold">Get funds</h1>
        <p className="mt-1 text-[12px] text-white/80">Draw from your approved credit limit.</p>
      </header>

      <div className="-mt-6 px-4">
        <DisburseWizard />
      </div>
    </div>
  );
}