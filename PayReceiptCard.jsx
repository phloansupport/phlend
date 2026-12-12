import { CheckCircle2, Clock3, XCircle } from "lucide-react";
import { peso } from "@/lib/format";

const STATES = {
  succeeded: { icon: CheckCircle2, tone: "text-[#0B8A45]", bg: "bg-[#E7F8EE]", title: "Payment sent" },
  processing: { icon: Clock3, tone: "text-[#B26B00]", bg: "bg-[#FFF6E5]", title: "Payment processing" },
  queued: { icon: Clock3, tone: "text-[#B26B00]", bg: "bg-[#FFF6E5]", title: "Payment queued" },
  failed: { icon: XCircle, tone: "text-[#C43B33]", bg: "bg-[#FDECEA]", title: "Payment failed" },
  cancelled: { icon: XCircle, tone: "text-[#C43B33]", bg: "bg-[#FDECEA]", title: "Payment cancelled" },
};

export default function PayReceiptCard({ txn, recipient, onDone }) {
  const state = STATES[txn.status] ?? STATES.processing;
  const Icon = state.icon;

  return (
    <div className="rounded-3xl bg-white p-6 text-center shadow-[0_2px_10px_rgba(15,23,42,0.05)]">
      <span className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${state.bg} ${state.tone}`}>
        <Icon className="h-7 w-7" />
      </span>
      <p className="mt-3 text-[15px] font-semibold text-[#0F172A]">{state.title}</p>
      <p className="mt-1 font-display text-[26px] font-bold tracking-tight text-[#0F172A]">{peso(txn.amount)}</p>
      <p className="mt-1 text-[11px] text-[#8A9099]">to {recipient}</p>

      <div className="mt-4 space-y-2 rounded-2xl bg-[#F5F9FF] p-4 text-left">
        <div className="flex items-center justify-between">
          <p className="text-[11px] text-[#5B6472]">Reference</p>
          <p className="font-display text-[11px] font-semibold text-[#0F172A]">{txn.reference}</p>
        </div>
        {txn.fee ? (
          <div className="flex items-center justify-between">
            <p className="text-[11px] text-[#5B6472]">Transfer fee</p>
            <p className="text-[11px] font-semibold text-[#0F172A]">{peso(txn.fee)}</p>
          </div>
        ) : null}
        <div className="flex items-center justify-between">
          <p className="text-[11px] text-[#5B6472]">Status</p>
          <p className="text-[11px] font-semibold capitalize text-[#0F172A]">{txn.status}</p>
        </div>
      </div>

      {txn.provider_message ? (
        <p className="mt-3 rounded-xl bg-[#FDECEA] px-3 py-2 text-left text-[11px] leading-relaxed text-[#C43B33]">
          {txn.provider_message}
        </p>
      ) : null}

      <button
        type="button"
        onClick={onDone}
        className="mt-4 w-full rounded-full bg-[#007DFE] py-3 text-[14px] font-semibold text-white"
      >
        Done
      </button>
    </div>
  );
}