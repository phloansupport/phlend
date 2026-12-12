import { createFileRoute } from "@tanstack/react-router";
import { Suspense, lazy } from "react";
import { Loader2 } from "lucide-react";

const CodePage = lazy(() => import("@/components/zf/code/CodePage"));

export const Route = createFileRoute("/_authed/code")({
  head: () => ({ meta: [{ title: "Code · PHLEND" }] }),
  component: CodeRoute,
});

function CodeRoute() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center gap-2 py-16 text-[13px] text-[#64748B]">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading source…
        </div>
      }
    >
      <CodePage />
    </Suspense>
  );
}