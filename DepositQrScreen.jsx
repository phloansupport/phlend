import { useState } from "react";
import { Check, Copy, Loader2, QrCode, TriangleAlert } from "lucide-react";
import { Image } from "@/components/ui/image";
import { peso } from "@/lib/format";

const WINDOW_SECONDS = 600;

const countdown = (seconds) => {
  const safe = Math.max(0, seconds);
  return `${String(Math.floor(safe / 60)).padStart(2, "0")}:${String(safe % 60).padStart(2, "0")}`;
};

function AccountRow({ label, value, mono }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(String(value));
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard access can be blocked; the value stays readable on screen.
    }
  };

  return (
    <div className="flex items-center justify-between gap-3 border-t border-[#EEF3FA] py-2.5 first:border-t-0">
      <span className="text-[11.5px] text-[#94A3B8]">{label}</span>
      <button type="button" onClick={copy} className="group inline-flex min-w-0 items-center gap-1.5">
        <span className={`truncate text-[12.5px] text-[#0F172A] ${mono ? "font-display" : ""}`}>{value}</span>
        {copied ? (
          <Check className="h-3.5 w-3.5 shrink-0 text-[#0A84FF]" />
        ) : (
          <Copy className="h-3.5 w-3.5 shrink-0 text-[#B6C2D2] group-hover:text-[#64748B]" />
        )}
      </button>
    </div>
  );
}

export default function DepositQrScreen({ transaction, qrImage, secondsLeft, onCancel }) {
  const expired = secondsLeft <= 0;
  const progress = Math.max(0, Math.min(100, (secondsLeft / WINDOW_SECONDS) * 100));

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-[#0A84FF] via-[#0072F0] to-[#0053C8] px-5 pb-6 pt-5 text-center text-white shadow-[0_18px_36px_-18px_rgba(0,114,240,0.85)]">
        <span className="pointer-events-none absolute -right-12 -top-14 h-36 w-36 rounded-full bg-white/10" />
        <p className="relative text-[11px] font-semibold uppercase tracking-[0.18em] text-white/75">
          Cash in to {transaction.service_name}
        </p>
        <p className="relative mt-2 text-[32px] font-bold leading-none tracking-tight">{peso(transaction.amount)}</p>
        <p className="relative mt-2 text-[11.5px] text-white/75">Scan the code or send to the account below</p>
      </div>

      <div className="rounded-3xl border border-[#E8EFFA] bg-white p-4 shadow-[0_12px_30px_-26px_rgba(15,23,42,0.6)]">
        <div className="flex justify-center">
          <div className="rounded-2xl bg-white p-2.5 ring-1 ring-[#EEF3FA]">
            {qrImage ? (
              <Image src={qrImage} alt="Deposit QR code" fittingType="fit" className="h-[212px] w-[212px]" />
            ) : (
              <div className="flex h-[212px] w-[212px] flex-col items-center justify-center gap-2 px-6 text-center">
                <QrCode className="h-7 w-7 text-[#CBD5E1]" />
                <p className="text-[11.5px] leading-relaxed text-[#94A3B8]">
                  No QR uploaded. Pay using the account details below.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="mt-3 flex items-center justify-center gap-1.5">
          <span className="rounded-full bg-[#F3F8FF] px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#0A84FF]">
            InstaPay
          </span>
          <span className="text-[11px] text-[#94A3B8]">Any bank or e-wallet app</span>
        </div>

        <div className="mt-3 rounded-2xl bg-[#F8FBFF] px-3 py-1">
          {transaction.destination_name ? (
            <AccountRow label="Account name" value={transaction.destination_name} />
          ) : null}
          {transaction.destination_account ? (
            <AccountRow label="Account number" value={transaction.destination_account} mono />
          ) : null}
        </div>

        <div className="mt-3 rounded-2xl border border-[#FDE7B0] bg-[#FFF8E6] px-3 py-2.5">
          <div className="flex items-center gap-1.5">
            <TriangleAlert className="h-4 w-4 shrink-0 text-[#B45309]" />
            <p className="text-[12px] font-semibold text-[#B45309]">Important before you send</p>
          </div>
          <ul className="mt-1.5 space-y-1 text-[11px] leading-relaxed text-[#92400E]">
            <li className="flex gap-1.5">
              <span className="text-[#B45309]">•</span>
              <span>
                Send <span className="font-semibold">{peso(transaction.amount)}</span> exactly, in one payment. Any
                other amount will not be credited.
              </span>
            </li>
            <li className="flex gap-1.5">
              <span className="text-[#B45309]">•</span>
              <span>Send before the code expires in {countdown(secondsLeft)}. After that the deposit closes.</span>
            </li>
            <li className="flex gap-1.5">
              <span className="text-[#B45309]">•</span>
              <span>
                Expect other charges: your bank or e-wallet may add its own transfer fee on top of the amount.
              </span>
            </li>
          </ul>
        </div>

        <div className="mt-3 rounded-2xl bg-[#F8FBFF] px-3 py-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[12px] text-[#64748B]">{expired ? "Code expired" : "Expires in"}</span>
            <span
              className={`font-display text-[15px] font-semibold ${expired ? "text-[#B91C1C]" : "text-[#0A84FF]"}`}
            >
              {countdown(secondsLeft)}
            </span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#E4EFFE]">
            <div
              className={`h-full rounded-full transition-[width] duration-1000 ${
                expired ? "bg-[#B91C1C]" : progress < 25 ? "bg-[#F59E0B]" : "bg-[#0A84FF]"
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <p className="mt-3 flex items-center justify-center gap-2 text-[12px] text-[#64748B]">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0A84FF]" />
          {expired ? "Closing this deposit" : "Waiting for your payment"}
        </p>

        <p className="mt-2 text-center font-display text-[11px] text-[#B6C2D2]">Ref. {transaction.reference}</p>
      </div>

      <button
        type="button"
        onClick={onCancel}
        className="w-full rounded-full border border-[#E8EFFA] bg-white py-3 text-[13px] font-medium text-[#64748B]"
      >
        Cancel deposit
      </button>
    </div>
  );
}