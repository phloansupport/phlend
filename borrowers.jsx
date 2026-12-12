import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Loader2, PencilLine, Plus, Sparkles } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useZfQuery } from "@/hooks/useZf";
import { useLiveEntities } from "@/hooks/useLiveEntities";
import BorrowerDialog from "@/components/ph/BorrowerDialog";
import CreditLimitDialog from "@/components/ph/CreditLimitDialog";
import DemoAccountDialog from "@/components/ph/DemoAccountDialog";
import GcashHeader from "@/components/ph/GcashHeader";
import RemoveDemoButton from "@/components/ph/RemoveDemoButton";
import { DEMO_PASSWORD } from "@/lib/demo";
import { peso } from "@/lib/format";

const monogram = (name) =>
  String(name || "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

export const Route = createFileRoute("/_authed/borrowers")({
  head: () => ({ meta: [{ title: "Borrowers · PHLEND" }] }),
  component: BorrowersPage,
});

function BorrowersPage() {
  const [open, setOpen] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const [limitFor, setLimitFor] = useState(null);

  const { data, loading, error, refresh } = useZfQuery(async () => {
    const [borrowerPage, loanPage, appPage] = await Promise.all([
      base44.entities.Borrower.list({ sort: "full_name", limit: 200 }),
      base44.entities.Loan.list({ sort: "-created_date", limit: 500 }),
      base44.entities.LoanApplication.filter({ status: "approved" }, { sort: "-created_date", limit: 300 }),
    ]);
    return {
      borrowers: borrowerPage?.items ?? [],
      loans: loanPage?.items ?? [],
      applications: appPage?.items ?? [],
    };
  });
  useLiveEntities(["Borrower", "Loan", "LoanApplication"], refresh);

  const borrowers = data?.borrowers ?? [];
  const loans = data?.loans ?? [];
  const applications = data?.applications ?? [];

  const limitFor_ = (borrowerId) => {
    const approved = applications.find((row) => row.borrower_id === borrowerId && Number(row.credit_limit) > 0);
    return Number(approved?.credit_limit || 0);
  };

  const summary = (borrowerId) => {
    const own = loans.filter((loan) => loan.borrower_id === borrowerId && loan.status === "active");
    return { count: own.length, outstanding: own.reduce((sum, loan) => sum + Number(loan.balance || 0), 0) };
  };

  const outstandingTotal = loans
    .filter((loan) => loan.status === "active")
    .reduce((sum, loan) => sum + Number(loan.balance || 0), 0);

  return (
    <div className="space-y-5">
      <GcashHeader
        eyebrow="Loan management"
        title="Borrowers"
        subtitle={`${borrowers.length} borrower${borrowers.length === 1 ? "" : "s"} · ${peso(outstandingTotal)} outstanding`}
        action={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDemoOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-2 text-[12px] font-semibold text-white ring-1 ring-white/30 backdrop-blur"
            >
              <Sparkles className="h-3.5 w-3.5" /> Demo account
            </button>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-[12px] font-semibold text-[#0071E3] shadow-[0_8px_20px_rgba(3,60,140,0.25)]"
            >
              <Plus className="h-3.5 w-3.5" /> Add borrower
            </button>
          </div>
        }
      />

      {loading && !data ? (
        <div className="flex items-center justify-center gap-2 py-16 text-[13px] text-[#64748B]">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading borrowers
        </div>
      ) : error ? (
        <p className="rounded-2xl bg-[#FDECEA] px-4 py-3 text-[13px] text-[#C43B33]">{error.message}</p>
      ) : borrowers.length === 0 ? (
        <div className="rounded-[22px] border border-dashed border-[#CBD5E1] bg-white px-4 py-12 text-center">
          <p className="text-[13px] font-medium text-[#475569]">No borrowers yet</p>
          <p className="mt-1 text-[12px] text-[#94A3B8]">Add the first borrower to start issuing loans.</p>
        </div>
      ) : (
        <ul className="grid gap-3 xl:grid-cols-2">
          {borrowers.map((borrower) => {
            const stats = summary(borrower.id);
            const limit = limitFor_(borrower.id);
            return (
              <li
                key={borrower.id}
                className="rounded-[22px] border border-[#EAF1FA] bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.04)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,#0A87FF_0%,#0A5FCB_100%)] text-[12.5px] font-semibold text-white shadow-[0_6px_16px_rgba(10,110,224,0.3)]">
                      {monogram(borrower.full_name)}
                    </span>
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 truncate text-[13.5px] font-semibold text-[#0F172A]">
                        {borrower.full_name}
                        {borrower.is_demo ? (
                          <span className="rounded-full bg-[#EAF4FF] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-[#0071E3]">
                            Demo
                          </span>
                        ) : null}
                      </p>
                      <p className="truncate text-[11px] text-[#94A3B8]">
                        {[borrower.phone, borrower.email].filter(Boolean).join(" · ") || "No contact details"}
                      </p>
                      {borrower.is_demo ? (
                        <p className="truncate text-[11px] text-[#0071E3]">Demo password {DEMO_PASSWORD}</p>
                      ) : null}
                    </div>
                  </div>
                  {borrower.is_demo ? <RemoveDemoButton borrower={borrower} onRemoved={refresh} /> : null}
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2">
                  <div className="rounded-2xl bg-[#F7FAFF] px-3 py-2.5">
                    <p className="text-[10px] uppercase tracking-[0.1em] text-[#8FA0B5]">Credit limit</p>
                    <p className="font-display text-[13.5px] font-semibold text-[#0F172A]">
                      {limit ? peso(limit) : "Not set"}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#F7FAFF] px-3 py-2.5">
                    <p className="text-[10px] uppercase tracking-[0.1em] text-[#8FA0B5]">Outstanding</p>
                    <p className="font-display text-[13.5px] font-semibold text-[#0F172A]">{peso(stats.outstanding)}</p>
                  </div>
                </div>

                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <p className="text-[11px] text-[#94A3B8]">
                    {stats.count} active loan{stats.count === 1 ? "" : "s"}
                  </p>
                  <button
                    type="button"
                    onClick={() => setLimitFor({ borrower, limit, outstanding: stats.outstanding })}
                    className="inline-flex items-center gap-1 rounded-full bg-[#EAF4FF] px-3 py-1.5 text-[11.5px] font-semibold text-[#0071E3]"
                  >
                    <PencilLine className="h-3.5 w-3.5" /> Edit limit
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <p className="text-[12px] text-[#94A3B8]">
        Loans are created and managed from the{" "}
        <Link to="/loans" className="font-medium text-[#007DFE]">
          Loans
        </Link>{" "}
        page.
      </p>

      <BorrowerDialog open={open} onOpenChange={setOpen} onSaved={refresh} />
      <DemoAccountDialog open={demoOpen} onOpenChange={setDemoOpen} onSaved={refresh} />
      <CreditLimitDialog
        open={Boolean(limitFor)}
        onOpenChange={(next) => !next && setLimitFor(null)}
        borrower={limitFor?.borrower}
        limit={limitFor?.limit}
        outstanding={limitFor?.outstanding}
        onSaved={refresh}
      />
    </div>
  );
}