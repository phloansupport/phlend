import { createFileRoute } from "@tanstack/react-router";
import { LoginPage } from "@/components/auth/LoginPage";

export const Route = createFileRoute("/login_/email")({
  ssr: false,
  head: () => ({ meta: [{ title: "Log in · PHLEND" }] }),
  component: LoginPage,
});