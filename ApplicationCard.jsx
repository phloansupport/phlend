import { useState } from "react";
import { Check, Loader2, X } from "lucide-react";
import { phReviewApplication } from "@/lib/loan-fns";
import { peso, shortDate } from "@/lib/format";
import { idTypeLabel } from "@/lib/kyc";
import KycReview from "@/components/ph/KycReview";

const STATUS = {
  pending: { label: "Pending", className: "bg-[#FFF6E5] text-[#B26B00]" },
  approved: { label: "Approved", className: "bg-[#E7F8EE] text-[#0B8A45]" },
  declined: { label: "Declined", className: "bg-[#FDECEA] text-[#C43B33]" },
  cancelled: { label: "Cancelled", className: "bg-[#EEF2F7] text-[#5B6472]" },
};

const MAX_APPROVAL = 1500;

function Fact({ label, value }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-[0.1em] text-[#94A3B8]">{label}</p>
      <p className="mt-0.5 text-[12.5px] font-medium text-[#0F172A]">{value}</p>
    </div>
  );
}

export default function ApplicationCard({ application, onChanged }) {
  const [limit, setLimit] = useState(String(Math.min(MAX_APPROVAL, Number(application.credit_limit) || MAX_APPROVAL)));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const status = STATUS[application.status] ?? STATUS.pending;
  const pending = application.status === "pending";

  const decide = async (decision) => {
    setBusy(true);
    setError("");
    try {
      await phReviewApplication({
        data: {
          application_id: application.id,
          decision,
          limit: Math.min(MAX_APPROVAL, Math.max(500, Number(limit) || MAX_APPROVAL)),
        },
      });
      onChanged?.();
    } catch (err) {
      setError(err?.message || "Could not save the decision.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[13.5px] font-semibold text-[#0F172A]">{application.borrower_name}</p>
          <p className="mt-0.5 text-[11px] text-[#94A3B8]">
            {application.reference} · sent {shortDate(application.submitted_at)}
          </p>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${status.className}`}>
          {status.label}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Fact label="Monthly income" value={peso(application.monthly_income)} />
        <Fact label="Obligations" value={peso(application.other_obligations)} />
        <Fact label="Employment" value={application.employment || "—"} />
        <Fact label="Tenure" value={application.tenure || "—"} />
        <Fact label="Age" value={application.age || "—"} />
        <Fact label="ID" value={idTypeLabel(application.id_type)} />
        <Fact label="Face match" value={`${Math.round(Number(application.face_match_score) || 0)}%`} />
        <Fact label="Auto limit" value={peso(application.credit_limit)} />
      </div>

      <KycReview application={application} />

      {application.notes ? (
        <p className="mt-3 rounded-lg bg-[#F8FAFC] px-3 py-2 text-[11px] leading-relaxed text-[#64748B]">
          {application.notes}
        </p>
      ) : null}

      {error ? (
        <p className="mt-2 rounded-lg bg-[#FDECEA] px-3 py-2 text-[11px] text-[#C43B33]">{error}</p>
      ) : null}

      {pending ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] px-2.5 py-1.5">
            <span className="text-[11px] text-[#64748B]">Limit</span>
            <span className="text-[12px] text-[#94A3B8]">₱</span>
            <input
              type="number"
              min="500"
              max={MAX_APPROVAL}
              step="100"
              value={limit}
              onChange={(event) => setLimit(event.target.value)}
              className="w-20 bg-transparent text-[12.5px] font-medium text-[#0F172A] outline-none"
            />
          </label>
          <button
            type="button"
            onClick={() => decide("approved")}
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B8A45] px-3 py-1.5 text-[12px] font-semibold text-white disabled:opacity-60"
          >
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
            Approve
          </button>
          <button
            type="button"
            onClick={() => decide("declined")}
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#F3C6C2] px-3 py-1.5 text-[12px] font-semibold text-[#C43B33] disabled:opacity-60"
          >
            <X className="h-3.5 w-3.5" /> Not eligible
          </button>
        </div>
      ) : null}
    </div>
  );
}