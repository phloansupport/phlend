import { Loader2, ShieldCheck } from "lucide-react";
import { peso } from "@/lib/format";

export default function PayConfirmCard({ payload, recipient, amount, busy, error, onPay, onCancel }) {
  return (
    <div className="rounded-3xl bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.05)]">
      <p className="text-[13px] font-semibold text-[#0F172A]">Confirm payment</p>
      <p className="mt-0.5 text-[11px] text-[#8A9099]">Check the details before sending.</p>

      <div className="mt-4 space-y-2.5 rounded-2xl bg-[#F5F9FF] p-4">
        <Row label="Recipient" value={recipient} />
        {payload?.institution ? <Row label="Bank / wallet" value={payload.institution} /> : null}
        {payload?.account_number ? <Row label="Account" value={payload.account_number} /> : null}
        <div className="border-t border-[#E2E8F0] pt-2.5">
          <div className="flex items-center justify-between">
            <p className="text-[12px] font-medium text-[#5B6472]">Amount</p>
            <p className="font-display text-[18px] font-bold text-[#0F172A]">{peso(amount)}</p>
          </div>
        </div>
      </div>

      <p className="mt-3 flex items-start gap-1.5 text-[10px] leading-relaxed text-[#8A9099]">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#007DFE]" />
        Sent through PayMongo to the bank or wallet in the QR code. A transfer fee may be added by the receiving bank.
      </p>

      {error ? (
        <p className="mt-3 rounded-xl bg-[#FDECEA] px-3 py-2 text-[11px] leading-relaxed text-[#C43B33]">{error}</p>
      ) : null}

      <button
        type="button"
        onClick={onPay}
        disabled={busy}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#007DFE] py-3 text-[14px] font-semibold text-white disabled:opacity-60"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {busy ? "Sending payment" : `Pay ${peso(amount)}`}
      </button>
      <button
        type="button"
        onClick={onCancel}
        disabled={busy}
        className="mt-2 w-full rounded-full py-2.5 text-[13px] font-semibold text-[#5B6472]"
      >
        Cancel
      </button>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <p className="text-[12px] font-medium text-[#5B6472]">{label}</p>
      <p className="max-w-[62%] text-right text-[12px] font-semibold text-[#0F172A]">{value}</p>
    </div>
  );
}