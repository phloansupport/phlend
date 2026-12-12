import { ChevronRight, Loader2 } from "lucide-react";
import QrAvatar from "@/components/zf/qr/QrAvatar";
import { peso } from "@/lib/format";

export default function QrConfirmScreen({
  merchant,
  logo,
  logoAlt = null,
  amount,
  fee,
  onPay,
  onBack,
  busy,
  error,
}) {
  const total = Number(amount) + Number(fee || 0);

  return (
    <div className="flex min-h-[520px] flex-col bg-white">
      <div className="flex flex-col items-center px-5 pt-6">
        <QrAvatar name={merchant} logo={logo} logoAlt={logoAlt} />
        <p className="mt-3 text-center text-[16px] font-semibold text-[#4A4A4A]">{merchant}</p>
      </div>

      <div className="mt-6 px-4">
        <p className="rounded-lg border border-[#E9ECF0] bg-[#F8FAFC] px-3 py-2.5 text-[11px] leading-relaxed text-[#8A8F98]">
          The source of funds is provided by ZPay. No payment method is chosen here.
        </p>

        <div className="mt-4 flex items-center justify-between border-b border-[#EEF0F3] pb-3">
          <p className="text-[13px] text-[#4A4A4A]">Discount</p>
          <p className="flex items-center gap-1 text-[12px] text-[#A0A0A0]">
            No available voucher <ChevronRight className="h-3.5 w-3.5" />
          </p>
        </div>

        <div className="mt-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-[13px] font-medium text-[#4A4A4A]">Total Amount</p>
            <p className="mt-0.5 text-[11px] text-[#A0A0A0]">
              {peso(amount)} plus {peso(fee)} transfer fee
            </p>
          </div>
          <p className="font-display text-[20px] font-bold text-[#2D2D2D]">{peso(total)}</p>
        </div>

        <p className="mt-3 text-[11px] leading-relaxed text-[#A0A0A0]">
          Please review to ensure that the details are correct before you proceed.
        </p>

        {error ? (
          <p className="mt-3 rounded border border-[#FBC4C0] bg-[#FDECEA] px-3 py-2 text-[11px] text-[#D93025]">
            {error}
          </p>
        ) : null}
      </div>

      <div className="mt-auto px-4 pb-4 pt-6">
        <button
          type="button"
          onClick={onPay}
          disabled={busy}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0067FF] py-3.5 text-[15px] font-semibold text-white disabled:bg-[#B9CDEB]"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {busy ? "Sending payment" : `PAY ${peso(total)}`}
        </button>
        <button
          type="button"
          onClick={onBack}
          className="mt-2 w-full py-2 text-[12px] text-[#8A8F98]"
        >
          Back
        </button>
      </div>
    </div>
  );
}