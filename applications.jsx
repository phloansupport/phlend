import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useZfQuery } from "@/hooks/useZf";
import { useLiveEntities } from "@/hooks/useLiveEntities";
import ApplicationCard from "@/components/ph/ApplicationCard";

export const Route = createFileRoute("/_authed/applications")({
  head: () => ({ meta: [{ title: "Applications · PHLEND" }] }),
  component: ApplicationsPage,
});

const TABS = [
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
  { key: "declined", label: "Declined" },
];

function ApplicationsPage() {
  const [tab, setTab] = useState("pending");
  const { data, loading, error, refresh } = useZfQuery(async () => {
    const page = await base44.entities.LoanApplication.list({ sort: "-created_date", limit: 200 });
    return { applications: page?.items ?? [] };
  });
  useLiveEntities(["LoanApplication"], refresh);

  const applications = data?.applications ?? [];
  const visible = applications.filter((row) => row.status === tab);
  const pendingCount = applications.filter((row) => row.status === "pending").length;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] font-semibold tracking-tight">Loan applications</h1>
        <p className="mt-1 text-[13px] text-[#64748B]">
          {pendingCount === 0
            ? "Nothing waiting for a decision."
            : `${pendingCount} application${pendingCount === 1 ? "" : "s"} waiting for a credit officer.`}
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`rounded-full px-3 py-1.5 text-[12px] font-medium ${
              tab === item.key ? "bg-[#007DFE] text-white" : "bg-white text-[#475569] ring-1 ring-[#E2E8F0]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading && !data ? (
        <div className="flex items-center justify-center gap-2 py-16 text-[13px] text-[#64748B]">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading applications
        </div>
      ) : error ? (
        <p className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[13px] text-[#B91C1C]">
          {error.message}
        </p>
      ) : visible.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-white px-4 py-12 text-center">
          <p className="text-[13px] font-medium text-[#475569]">No {tab} applications</p>
          <p className="mt-1 text-[12px] text-[#94A3B8]">Applications from the borrower app land here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((application) => (
            <ApplicationCard key={application.id} application={application} onChanged={refresh} />
          ))}
        </div>
      )}
    </div>
  );
}