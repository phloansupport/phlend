import { createFileRoute } from "@tanstack/react-router";
import { PadalaPayPage } from "@/components/auth/PadalaPayPage";

export const Route = createFileRoute("/padalapay")({
  ssr: false,
  head: () => ({ meta: [{ title: "PadalaPay · PHLEND" }] }),
  component: PadalaPayPage,
});