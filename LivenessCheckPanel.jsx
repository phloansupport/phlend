import { useState } from "react";
import { BadgeCheck, Play, RefreshCw } from "lucide-react";
import LivenessCapture from "@/components/borrower/apply/kyc/LivenessCapture";

/** Runs the borrower app's liveness check and shows what it captured. */
export default function LivenessCheckPanel() {
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);

  if (running) {
    return (
      <LivenessCapture
        onDone={(uri, dataUrl) => {
          setResult({ uri, dataUrl });
          setRunning(false);
        }}
        onBack={() => setRunning(false)}
      />
    );
  }

  if (result) {
    return (
      <div className="max-w-md rounded-xl border border-[#E2E8F0] bg-white p-4">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E7F8EE] text-[#0B8A45]">
            <BadgeCheck className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[13px] font-semibold text-[#0F172A]">Liveness passed</p>
            <p className="text-[11px] text-[#64748B]">Both head turns and a straight look completed.</p>
          </div>
        </div>

        {result.dataUrl ? (
          <img
            src={result.dataUrl}
            alt="Captured liveness selfie"
            className="mt-3 aspect-[3/4] w-full rounded-lg object-cover"
          />
        ) : null}

        <button
          type="button"
          onClick={() => {
            setResult(null);
            setRunning(true);
          }}
          className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#007DFE] px-3 py-2.5 text-[13px] font-semibold text-white"
        >
          <RefreshCw className="h-4 w-4" /> Run the check again
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-md rounded-xl border border-[#E2E8F0] bg-white p-4">
      <p className="text-[13px] font-semibold text-[#0F172A]">Check liveness</p>
      <p className="mt-1 text-[12px] leading-relaxed text-[#64748B]">
        This opens the camera and runs the same turn-left, turn-right, look-straight check a borrower goes through
        before an application is filed.
      </p>
      <button
        type="button"
        onClick={() => setRunning(true)}
        className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#007DFE] px-3 py-2.5 text-[13px] font-semibold text-white"
      >
        <Play className="h-4 w-4" /> Open liveness check
      </button>
    </div>
  );
}