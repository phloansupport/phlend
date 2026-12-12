import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { phPayQr } from "@/lib/loan-fns";
import { parseQrPayload } from "@/lib/qr-payload";
import QrScanner from "@/components/borrower/scan/QrScanner";
import PayAmountCard from "@/components/borrower/scan/PayAmountCard";
import PayConfirmCard from "@/components/borrower/scan/PayConfirmCard";
import PayReceiptCard from "@/components/borrower/scan/PayReceiptCard";

export const Route = createFileRoute("/app/scan")({
  head: () => ({ meta: [{ title: "Scan to pay · PHLEND" }] }),
  component: ScanPage,
});

const STEPS = ["scan", "amount", "confirm", "receipt"];

const TITLES = {
  scan: "Scan to pay",
  amount: "Enter amount",
  confirm: "Confirm payment",
  receipt: "Payment sent",
};

function ScanPage() {
  const navigate = useNavigate();

  const [step, setStep] = useState("scan");
  const [qrString, setQrString] = useState("");
  const [payload, setPayload] = useState(null);
  const [amount, setAmount] = useState("");
  const [txn, setTxn] = useState(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const recipient = payload?.account_name || payload?.institution || "Scanned recipient";

  const handleResult = (value) => {
    const text = String(value || "").trim();
    const parsed = parseQrPayload(text) ?? (/^000201/.test(text) ? { account_name: "", institution: "", account_number: "", amount: null } : null);
    if (!parsed) {
      setNotice("That code is not a payment QR. Try a QR Ph, GCash, Maya or bank code.");
      return;
    }
    setQrString(text);
    setPayload(parsed);
    setNotice("");
    setError("");
    setAmount(parsed.amount ? String(parsed.amount) : "");
    setStep("amount");
  };

  const pay = async () => {
    setBusy(true);
    setError("");
    try {
      const result = await phPayQr({
        data: { qr_string: qrString, amount: Number(amount), description: `QR payment to ${recipient}` },
      });
      setTxn(result);
      setStep("receipt");
    } catch (err) {
      setError(err?.message || "The payment could not be sent.");
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    setStep("scan");
    setQrString("");
    setPayload(null);
    setAmount("");
    setTxn(null);
    setError("");
    setNotice("");
  };

  return (
    <div className="pb-6">
      <header className="rounded-b-[28px] bg-gradient-to-b from-[#2AA0FF] to-[#0067D6] px-5 pb-8 pt-6 text-white">
        <div className="flex items-center justify-between">
          <p className="text-[11px] uppercase tracking-[0.16em] text-white/70">PHLEND</p>
          <span className="rounded-full bg-white/20 px-2.5 py-1 text-[10px] font-semibold">
            {STEPS.indexOf(step) + 1} of {STEPS.length}
          </span>
        </div>
        <h1 className="mt-1 text-[20px] font-semibold">{TITLES[step]}</h1>
        <p className="mt-1 text-[12px] text-white/80">
          {step === "scan" ? "Point your camera at any QR Ph, GCash, Maya or bank code." : "Pay straight from your PHLEND account."}
        </p>
        <div className="mt-3 flex gap-1.5">
          {STEPS.map((item) => (
            <span
              key={item}
              className={`h-1 flex-1 rounded-full ${STEPS.indexOf(item) <= STEPS.indexOf(step) ? "bg-white" : "bg-white/30"}`}
            />
          ))}
        </div>
      </header>

      <div className="-mt-5 space-y-3 px-4">
        {step === "scan" ? <QrScanner onResult={handleResult} notice={notice} /> : null}

        {step === "amount" ? (
          <PayAmountCard
            recipient={recipient}
            amount={amount}
            setAmount={setAmount}
            error={error}
            onContinue={() => {
              setError("");
              setStep("confirm");
            }}
          />
        ) : null}

        {step === "confirm" ? (
          <PayConfirmCard
            payload={payload}
            recipient={recipient}
            amount={Number(amount)}
            busy={busy}
            error={error}
            onPay={pay}
            onCancel={() => setStep("amount")}
          />
        ) : null}

        {step === "receipt" && txn ? (
          <PayReceiptCard txn={txn} recipient={recipient} onDone={reset} />
        ) : null}

        {step !== "scan" && step !== "receipt" ? (
          <button
            type="button"
            onClick={() => navigate({ to: "/app" })}
            className="w-full rounded-full py-2 text-[12px] font-semibold text-[#5B6472]"
          >
            Back to home
          </button>
        ) : null}
      </div>
    </div>
  );
}