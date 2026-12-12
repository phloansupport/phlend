import { createFileRoute, Link } from "@tanstack/react-router";
import { useBorrowerAccount } from "@/hooks/useBorrowerAccount";
import { ChevronRight } from "lucide-react";
import CreditOfferCard from "@/components/borrower/CreditOfferCard";
import ApplicationStatusCard from "@/components/borrower/ApplicationStatusCard";
import DeclinedCard from "@/components/borrower/DeclinedCard";
import CreditDashboard from "@/components/borrower/CreditDashboard";
import ApprovedLimitCard from "@/components/borrower/ApprovedLimitCard";
import BorrowerAvatar from "@/components/borrower/BorrowerAvatar";

export const Route = createFileRoute("/app/")({
  head: () => ({ meta: [{ title: "Loan · PHLEND" }] }),
  component: LoanPage,
});

function LoanPage() {
  const { data } = useBorrowerAccount();
  const borrower = data.borrower;
  const loans = data.loans ?? [];
  const repayments = data.repayments ?? [];
  const applications = data.applications ?? [];
  const activeLoan = loans.find((row) => row.status === "active") ?? null;
  const pending = applications.find((row) => row.status === "pending") ?? null;
  const approved =
    !pending && applications.find((row) => row.status === "approved" && Number(row.credit_limit) > 0);
  const declined = !pending && !approved && applications.some((row) => row.status === "declined");

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div className="pb-6">
      <header className="rounded-b-[28px] bg-gradient-to-b from-[#1E90FF] to-[#0067D6] px-5 pb-16 pt-6 text-white">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[12px] text-white/80">{greeting},</p>
            <p className="truncate text-[18px] font-semibold">{borrower.full_name}</p>
          </div>
          <Link
            to="/app/profile"
            className="shrink-0"
          >
            <BorrowerAvatar
              fileUri={borrower.selfie_uri}
              name={borrower.full_name}
              className="h-10 w-10"
              textClass="text-[13px]"
            />
          </Link>
        </div>
      </header>

      <div className="-mt-12 px-4">
        {activeLoan ? (
          <CreditDashboard loan={activeLoan} applications={applications} repayments={repayments} />
        ) : (
          <>
            {pending ? (
              <ApplicationStatusCard application={pending} />
            ) : approved ? (
              <ApprovedLimitCard application={approved} />
            ) : declined ? (
              <DeclinedCard />
            ) : (
              <CreditOfferCard />
            )}

            <Link
              to="/app/partners"
              className="mt-3 flex items-center justify-between rounded-2xl bg-white px-4 py-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.05)]"
            >
              <div>
                <p className="text-[13px] font-semibold text-[#0F172A]">Need another option?</p>
                <p className="mt-0.5 text-[11px] text-[#8A9099]">Browse SEC-registered partner lenders</p>
              </div>
              <ChevronRight className="h-4 w-4 text-[#8A9099]" />
            </Link>
          </>
        )}
      </div>
    </div>
  );
}