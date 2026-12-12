import { useEffect, useRef, useState } from "react";
import { BadgeCheck, Clock3, Loader2, RotateCcw, ScanFace, ShieldCheck, Sparkles, Wallet } from "lucide-react";
import { phEvaluateApplication } from "@/lib/loan-fns";
import { peso } from "@/lib/format";

const TOTAL = 120;

const STAGES = [
  { label: "Reading your ID and selfie", icon: ScanFace },
  { label: "Checking your declared income", icon: Wallet },
  { label: "Measuring your obligations", icon: ShieldCheck },
  { label: "Scoring your application", icon: Sparkles },
];

const clock = (seconds) =>
  `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

export default function EvaluationScreen({ application, onDone }) {
  const [left, setLeft] = useState(TOTAL);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const startedRef = useRef(false);

  const evaluate = async () => {
    setBusy(true);
    setError("");
    try {
      const outcome = await phEvaluateApplication({ data: { application_id: application.id } });
      setResult(outcome);
      if (outcome.status === "approved") {
        const confetti = (await import("canvas-confetti")).default;
        confetti({ particleCount: 130, spread: 80, origin: { y: 0.35 } });
        setTimeout(() => confetti({ particleCount: 70, spread: 110, origin: { y: 0.3 } }), 400);
      }
    } catch (err) {
      setError(err?.message || "We could not finish the check.");
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (result || error) return undefined;
    const timer = setInterval(() => setLeft((value) => (value > 0 ? value - 1 : 0)), 1000);
    return () => clearInterval(timer);
  }, [result, error]);

  useEffect(() => {
    if (left === 0 && !startedRef.current) {
      startedRef.current = true;
      evaluate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left]);

  if (result?.status === "approved") {
    return (
      <div className="rounded-3xl bg-white p-6 text-center shadow-[0_12px_30px_rgba(0,60,140,0.12)]">
        <span className="relative mx-auto flex h-20 w-20 items-center justify-center">
          <span className="absolute h-20 w-20 animate-ping rounded-full bg-[#0B8A45]/15" />
          <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-[#E7F8EE] text-[#0B8A45]">
            <BadgeCheck className="h-8 w-8" />
          </span>
        </span>
        <h2 className="mt-4 text-[20px] font-semibold text-[#0F172A]">You are approved</h2>
        <p className="mt-1 text-[12px] text-[#8A9099]">Your credit limit is now in your account.</p>

        <p className="mt-5 font-display text-[38px] font-bold leading-none tracking-tight text-[#0F172A]">
          {peso(result.limit)}
        </p>
        <p className="mt-1.5 text-[11.5px] text-[#8A9099]">Approved credit limit</p>

        <div className="mt-4 grid grid-cols-2 gap-2 text-left">
          <div className="rounded-xl bg-[#F5F9FF] px-3 py-2.5">
            <p className="text-[10px] uppercase tracking-[0.1em] text-[#8A9099]">Monthly</p>
            <p className="mt-0.5 text-[13px] font-semibold text-[#0F172A]">{peso(result.monthly_payment)}</p>
          </div>
          <div className="rounded-xl bg-[#F5F9FF] px-3 py-2.5">
            <p className="text-[10px] uppercase tracking-[0.1em] text-[#8A9099]">Term</p>
            <p className="mt-0.5 text-[13px] font-semibold text-[#0F172A]">{result.term_months} months</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onDone}
          className="mt-5 w-full rounded-full bg-[#007DFE] py-3.5 text-[14px] font-semibold text-white"
        >
          Go to my account
        </button>
      </div>
    );
  }

  if (result) {
    return (
      <div className="rounded-3xl bg-white p-6 text-center shadow-[0_12px_30px_rgba(0,60,140,0.12)]">
        <span className="relative mx-auto flex h-20 w-20 items-center justify-center">
          <span className="absolute h-20 w-20 animate-pulse rounded-full bg-[#B26B00]/15" />
          <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-[#FFF6E5] text-[#B26B00]">
            <Clock3 className="h-8 w-8" />
          </span>
        </span>
        <h2 className="mt-4 text-[19px] font-semibold text-[#0F172A]">Application under review</h2>
        <p className="mt-2 rounded-xl bg-[#FFF9EE] px-3 py-2.5 text-[12px] font-medium leading-relaxed text-[#8A5B00]">
          Please wait 1 to 3 days for approval. A credit officer is reviewing your details by hand.
        </p>
        {result.reason ? (
          <p className="mt-2 text-[11px] leading-relaxed text-[#8A9099]">Note from the check: {result.reason}</p>
        ) : null}
        <button
          type="button"
          onClick={onDone}
          className="mt-5 w-full rounded-full bg-[#007DFE] py-3.5 text-[14px] font-semibold text-white"
        >
          Back to my account
        </button>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-3xl bg-white p-6 text-center shadow-[0_12px_30px_rgba(0,60,140,0.12)]">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FDECEA] text-[#C43B33]">
          <RotateCcw className="h-7 w-7" />
        </span>
        <h2 className="mt-4 text-[18px] font-semibold text-[#0F172A]">We could not finish the check</h2>
        <p className="mt-2 text-[11.5px] leading-relaxed text-[#8A9099]">{error}</p>
        <p className="mt-1 text-[11px] text-[#8A9099]">Your application is saved and still under review.</p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onDone}
            className="rounded-full border border-[#E2E8F0] py-3 text-[12.5px] font-semibold text-[#5B6472]"
          >
            Back to account
          </button>
          <button
            type="button"
            onClick={evaluate}
            disabled={busy}
            className="rounded-full bg-[#007DFE] py-3 text-[12.5px] font-semibold text-white disabled:opacity-60"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  const stage = Math.min(STAGES.length - 1, Math.floor(((TOTAL - left) / TOTAL) * STAGES.length));
  const progress = Math.round(((TOTAL - left) / TOTAL) * 100);

  return (
    <div className="rounded-3xl bg-white p-6 text-center shadow-[0_12px_30px_rgba(0,60,140,0.12)]">
      <span className="relative mx-auto flex h-24 w-24 items-center justify-center">
        <span className="absolute h-24 w-24 animate-ping rounded-full bg-[#007DFE]/10" />
        <span className="absolute h-20 w-20 rounded-full border-2 border-dashed border-[#BBD8FF] animate-[spin_6s_linear_infinite]" />
        <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[#EAF4FF] text-[#0071E3]">
          <ScanFace className="h-7 w-7" />
        </span>
      </span>

      <h2 className="mt-4 text-[19px] font-semibold text-[#0F172A]">We are evaluating your application</h2>
      <p className="mt-1 text-[11.5px] leading-relaxed text-[#8A9099]">
        Hold on for a moment while PHLEND checks your details.
      </p>

      <p className="mt-4 font-display text-[34px] font-bold leading-none tracking-tight text-[#0F172A]">
        {clock(left)}
      </p>
      <p className="mt-1 text-[10.5px] uppercase tracking-[0.14em] text-[#8A9099]">Estimated time left</p>

      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#EEF2F6]">
        <div
          className="h-full rounded-full bg-[#007DFE] transition-all duration-1000 ease-linear"
          style={{ width: `${progress}%` }}
        />
      </div>

      <ul className="mt-5 space-y-2 text-left">
        {STAGES.map((item, index) => {
          const Icon = item.icon;
          const done = index < stage;
          const active = index === stage;
          return (
            <li
              key={item.label}
              className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 transition-colors ${
                active ? "bg-[#EAF4FF]" : "bg-[#F8FAFC]"
              }`}
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                  done ? "bg-[#E7F8EE] text-[#0B8A45]" : active ? "bg-white text-[#007DFE]" : "bg-white text-[#C4CAD2]"
                }`}
              >
                {done ? (
                  <BadgeCheck className="h-4 w-4" />
                ) : active ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Icon className="h-3.5 w-3.5" />
                )}
              </span>
              <span
                className={`text-[12px] ${
                  active ? "font-semibold text-[#0F172A]" : done ? "text-[#5B6472]" : "text-[#98A0A9]"
                }`}
              >
                {item.label}
              </span>
            </li>
          );
        })}
      </ul>

      <p className="mt-4 text-[10px] leading-relaxed text-[#8A9099]">
        Do not close this screen. You can leave once the result appears.
      </p>
    </div>
  );
}