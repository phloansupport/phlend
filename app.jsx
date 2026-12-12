import { createFileRoute } from "@tanstack/react-router";
import { AuthGateError, requireSignedIn } from "@/components/auth/AuthGate";
import BorrowerShell from "@/components/borrower/BorrowerShell";

export const Route = createFileRoute("/app")({
  ssr: false,
  beforeLoad: requireSignedIn,
  errorComponent: AuthGateError,
  head: () => ({ meta: [{ title: "PHLEND · My account" }] }),
  component: BorrowerShell,
});