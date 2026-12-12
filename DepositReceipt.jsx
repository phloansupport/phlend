import { CircleCheck, CircleX } from "lucide-react";
import { peso } from "@/lib/format";

const mask = (value) => {
  const v = String(value || "");
  return v.length > 4 ? `${v.slice(0, 4)}•••${v.slice(-4)}` : v;
};

export default function DepositReceipt({ transaction, onReset }) {
  const ok = transaction?.status === "succeeded";
  const when = transaction?.created_date
    ? new Date(transaction.created_date).toLocaleString("en-PH", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  return (
    <div className="space-y-3">
      <div
        className={`relative overflow-hidden rounded-[26px] px-5 pb-7 pt-7 text-center text-white shadow-[0_18px_36px_-20px_rgba(15,23,42,0.6)] ${
          ok
            ? "bg-gradient-to-br from-[#12B981] via-[#0EA371] to-[#07835C]"
            : "bg-gradient-to-br from-[#F87171] via-[#E24B4B] to-[#C22F2F]"
        }`}
      >
        <span className="pointer-events-none absolute -right-12 -top-14 h-36 w-36 rounded-full bg-white/10" />
        <span className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/20">
          {ok ? (
            <CircleCheck className="h-8 w-8 text-white" strokeWidth={2} />
          ) : (
            <CircleX className="h-8 w-8 text-white" strokeWidth={2} />
          )}
        </span>
        <p className="relative mt-3 text-[12px] font-medium text-white/85">
          {ok ? "Cash in successful" : "Cash in not completed"}
        </p>
        <p className="relative mt-1 text-[30px] font-bold leading-none tracking-tight">{peso(transaction?.amount)}</p>
        <p className="relative mt-2 text-[11.5px] text-white/80">
          {ok ? `Credited to ${transaction?.service_name}` : transaction?.service_name}
        </p>
      </div>

      <div className="rounded-3xl border border-[#E8EFFA] bg-white p-4 shadow-[0_12px_30px_-26px_rgba(15,23,42,0.6)]">
        <dl className="space-y-2.5 text-[12.5px]">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-[#94A3B8]">Payment method</dt>
            <dd className="text-[#0F172A]">InstaPay QR</dd>
          </div>
          {transaction?.destination_account ? (
            <div className="flex items-center justify-between gap-3">
              <dt className="text-[#94A3B8]">Received by</dt>
              <dd className="truncate font-display text-[#0F172A]">{mask(transaction.destination_account)}</dd>
            </div>
          ) : null}
          <div className="flex items-center justify-between gap-3">
            <dt className="text-[#94A3B8]">Status</dt>
            <dd
              className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] ${
                ok ? "bg-[#ECFDF5] text-[#047857]" : "bg-[#FEF2F2] text-[#B91C1C]"
              }`}
            >
              {transaction?.status ?? "processing"}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-[#94A3B8]">Reference</dt>
            <dd className="font-display text-[#0F172A]">{transaction?.reference ?? "—"}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-[#94A3B8]">Date</dt>
            <dd className="text-right text-[#0F172A]">{when || "—"}</dd>
          </div>
        </dl>

        {!ok && transaction?.provider_message ? (
          <p className="mt-3 rounded-2xl bg-[#FEF2F2] px-3 py-2 text-[11.5px] leading-relaxed text-[#B91C1C]">
            {transaction.provider_message}
          </p>
        ) : null}
      </div>

      <button
        type="button"
        onClick={onReset}
        className="w-full rounded-full bg-[#0A84FF] py-3.5 text-[14px] font-semibold text-white shadow-[0_12px_24px_-14px_rgba(10,132,255,0.9)]"
      >
        New deposit
      </button>
    </div>
  );
}