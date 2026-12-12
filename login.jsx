import { createFileRoute } from "@tanstack/react-router";
import { WelcomePage } from "@/components/auth/WelcomePage";

export const Route = createFileRoute("/login")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "PHLEND · Credit that moves with you" },
      {
        name: "description",
        content:
          "PHLEND gives everyday Filipinos a credit line they can draw in minutes and repay from their phone. No payslips, no branch visits, no hidden fees.",
      },
    ],
  }),
  component: WelcomePage,
});