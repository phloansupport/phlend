import { createFileRoute } from "@tanstack/react-router";
import LivenessCheckPanel from "@/components/ph/LivenessCheckPanel";

export const Route = createFileRoute("/_authed/liveness")({
  head: () => ({ meta: [{ title: "Liveness check · PHLEND" }] }),
  component: LivenessPage,
});

function LivenessPage() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] font-semibold tracking-tight">Liveness check</h1>
        <p className="mt-1 text-[13px] text-[#64748B]">
          Run the liveness check and see the selfie it captures.
        </p>
      </div>

      <LivenessCheckPanel />
    </div>
  );
}