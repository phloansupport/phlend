import { useRef, useState } from "react";
import { Check, Clock3, Download, Loader2, X } from "lucide-react";
import QrAvatar from "@/components/zf/qr/QrAvatar";
import QrReceiptDetails from "@/components/zf/qr/QrReceiptDetails";
import { peso } from "@/lib/format";

const STATES = {
  succeeded: {
    Icon: Check,
    halo: "bg-[#E7F8EE]",
    bubble: "bg-[#00A650]",
    title: "Successfully Paid",
    amount: "text-[#1A1A1A]",
    note: "This serves as your proof of payment.",
  },
  failed: {
    Icon: X,
    halo: "bg-[#FDECEA]",
    bubble: "bg-[#E2453C]",
    title: "Payment Not Completed",
    amount: "text-[#E2453C]",
    note: "No money was sent. You can try again.",
  },
  pending: {
    Icon: Clock3,
    halo: "bg-[#FFF6E5]",
    bubble: "bg-[#F5A623]",
    title: "Processing Payment",
    amount: "text-[#1A1A1A]",
    note: "Waiting for the receiving bank to confirm.",
  },
};

export default function QrReceiptScreen({ txn, merchant, logo, logoAlt = null, serviceName, onReset }) {
  const cardRef = useRef(null);
  const [saving, setSaving] = useState(false);
  const state = STATES[txn?.status] ?? STATES.pending;
  const { Icon } = state;

  const download = async () => {
    if (!cardRef.current) return;
    setSaving(true);
    try {
      const { default: html2canvas } = await import("html2canvas");
      const canvas = await html2canvas(cardRef.current, { backgroundColor: "#ffffff", scale: 2 });
      const link = document.createElement("a");
      link.download = `${txn?.reference ?? "receipt"}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white px-4 pb-5 pt-6">
      <div className="relative">
        <button
          type="button"
          onClick={download}
          aria-label="Download receipt"
          className="absolute right-0 top-0 z-10 rounded-full p-2 text-[#8A9099]"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
        </button>

        <div ref={cardRef} className="bg-white">
          <div className="flex flex-col items-center text-center">
            <span className={`flex h-20 w-20 items-center justify-center rounded-full ${state.halo}`}>
              <span className={`flex h-14 w-14 items-center justify-center rounded-full ${state.bubble}`}>
                <Icon className="h-7 w-7 text-white" strokeWidth={3.5} />
              </span>
            </span>
            <p className="mt-3 text-[14px] font-semibold text-[#1A1A1A]">{state.title}</p>
            <p className={`mt-1 font-display text-[30px] font-bold tracking-tight ${state.amount}`}>
              {peso(txn?.amount)}
            </p>
            <span className="mt-3 inline-flex max-w-full items-center gap-2 rounded-full bg-[#F2F5F9] py-1 pl-1 pr-3">
              <QrAvatar name={merchant} logo={logo} logoAlt={logoAlt} size="h-6 w-6" text="text-[10px]" />
              <span className="truncate text-[12px] font-medium text-[#3A3F47]">{merchant}</span>
            </span>
          </div>

          <QrReceiptDetails txn={txn} serviceName={serviceName} />

          {txn?.status === "failed" && txn?.provider_message ? (
            <p className="mt-3 rounded-lg bg-[#FDECEA] px-3 py-2 text-[11px] leading-relaxed text-[#C43B33]">
              {txn.provider_message}
            </p>
          ) : null}

          <p className="mt-4 text-center text-[11px] text-[#98A0A9]">{state.note}</p>
        </div>
      </div>

      <button
        type="button"
        onClick={onReset}
        className="mt-5 w-full rounded-xl bg-[#007DFE] py-3.5 text-[15px] font-semibold text-white active:bg-[#0067D6]"
      >
        Scan another code
      </button>
    </div>
  );
}