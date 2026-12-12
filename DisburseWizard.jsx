import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Wallet } from "lucide-react";
import { useBorrowerAccount } from "@/hooks/useBorrowerAccount";
import { creditSnapshot, MIN_DISBURSE } from "@/lib/disburse";
import { phDisburse, phDisburseQuote } from "@/lib/loan-fns";
import { peso } from "@/lib/format";
import AmountStep from "@/components/borrower/disburse/AmountStep";
import ReviewStep from "@/components/borrower/disburse/ReviewStep";
import DestinationStep from "@/components/borrower/disburse/DestinationStep";
import DisburseSuccess from "@/components/borrower/disburse/DisburseSuccess";

function NoCredit({ available }) {
  return (
    <div className="rounded-3xl bg-white p-6 text-center shadow-[0_12px_30px_rgba(0,60,140,0.10)]">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EAF4FF] text-[#0071E3]">
        <Wallet className="h-6 w-6" />
      </span>
      <p className="mt-3 text-[14px] font-semibold text-[#0F172A]">
        {available > 0 ? "Not enough credit left" : "No credit limit yet"}
      </p>
      <p className="mx-auto mt-1.5 max-w-[280px] text-[11.5px] leading-relaxed text-[#8A9099]">
        {available > 0
          ? `You have ${peso(available)} available. Pay down your loan to draw again, or apply for a new limit.`
          : "Finish your credit application to get a limit you can draw from any time."}
      </p>
      <Link
        to="/app"
        className="mt-4 inline-block rounded-full bg-[#007DFE] px-5 py-2.5 text-[13px] font-semibold text-white"
      >
        Back to my account
      </Link>
    </div>
  );
}

export default function DisburseWizard() {
  const { data, refresh } = useBorrowerAccount();
  const { available } = creditSnapshot(data.applications ?? [], data.loans ?? []);
  const [step, setStep] = useState("amount");
  const [amount, setAmount] = useState("");
  const [quote, setQuote] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  if (available < MIN_DISBURSE && !result) return <NoCredit available={available} />;

  async function review() {
    const value = Number(amount || 0);
    if (!value || value < MIN_DISBURSE || value > available) {
      setError("We can't process your disbursement. Please enter an amount within your available limit and try again.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      const next = await phDisburseQuote({ data: { amount: Number(amount) } });
      setQuote(next);
      setStep("review");
    } catch (err) {
      setError(err?.message || "We could not check that amount.");
    } finally {
      setBusy(false);
    }
  }

  async function send(destination) {
    setError("");
    setBusy(true);
    try {
      const next = await phDisburse({ data: { amount: Number(amount), ...destination } });
      setResult(next);
      setStep("done");
      refresh();
    } catch (err) {
      setError(err?.message || "We could not send your funds. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (step === "done" && result) return <DisburseSuccess result={result} />;

  if (step === "review" && quote) {
    return (
      <ReviewStep
        quote={quote}
        onBack={() => {
          setStep("amount");
          setError("");
        }}
        onContinue={() => {
          setError("");
          setStep("destination");
        }}
      />
    );
  }

  if (step === "destination" && quote) {
    return (
      <DestinationStep
        quote={quote}
        borrowerName={data.borrower.full_name}
        onBack={() => {
          setStep("review");
          setError("");
        }}
        onSubmit={send}
        busy={busy}
        error={error}
      />
    );
  }

  return (
    <AmountStep
      available={available}
      amount={amount}
      onAmount={(value) => {
        setAmount(value);
        setError("");
      }}
      onContinue={review}
      busy={busy}
      error={error}
    />
  );
}