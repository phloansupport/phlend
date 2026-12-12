import { useState } from "react";
import { BadgeCheck, Loader2, Wand2 } from "lucide-react";
import { phDemoApply } from "@/lib/loan-fns";
import { peso } from "@/lib/format";

export default function DemoSkipCard({ onDone }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const skip = async () => {
    setBusy(true);
    setError("");
    try {
      setResult(await phDemoApply());
    } catch (err) {
      setError(err?.message || "The demo application could not be completed.");
    } finally {
      setBusy(false);
    }
  };

  if (result) {
    return (
      <div className="rounded-2xl bg-white p-5 text-center shadow-[0_12px_30px_rgba(0,60,140,0.12)]">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E7F8EE] text-[#0B8A45]">
          <BadgeCheck className="h-7 w-7" />
        </span>
        <h2 className="mt-3 text-[18px] font-semibold text-[#0F172A]">Demo approved</h2>
        <p className="mt-1 text-[11.5px] text-[#8A9099]">Steps skipped. Your demo limit is ready to use.</p>
        <p className="mt-3 font-display text-[32px] font-bold leading-none tracking-tight text-[#0F172A]">
          {peso(result.limit)}
        </p>
        <p className="mt-1.5 text-[11px] text-[#8A9099]">
          {result.term_months} months · {peso(result.monthly_payment)} monthly
        </p>
        <button
          type="button"
          onClick={onDone}
          className="mt-4 w-full rounded-full bg-[#007DFE] py-3.5 text-[14px] font-semibold text-white"
        >
          Go to my account
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[#BBD8FF] bg-[#EAF4FF] p-4">
      <div className="flex items-start gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#007DFE]">
          <Wand2 className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[13px] font-semibold text-[#0F172A]">Demo account</p>
          <p className="mt-0.5 text-[11.5px] leading-relaxed text-[#5B6472]">
            Skip the application steps and get a {peso(5000)} demo credit limit right away.
          </p>
        </div>
      </div>

      {error ? (
        <p className="mt-2.5 rounded-xl bg-[#FDECEA] px-3 py-2 text-[11px] text-[#C43B33]">{error}</p>
      ) : null}

      <button
        type="button"
        onClick={skip}
        disabled={busy}
        className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#007DFE] py-3 text-[13px] font-semibold text-white disabled:opacity-60"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {busy ? "Approving" : "Skip steps and get my limit"}
      </button>
    </div>
  );
}