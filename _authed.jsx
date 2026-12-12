import { Outlet, createFileRoute, redirect } from "@tanstack/react-router";
import { AuthGateError, requireSignedIn } from "@/components/auth/AuthGate";
import ZfLayout from "@/components/ZfLayout";

export const Route = createFileRoute("/_authed")({
  ssr: false,
  // The console is for the lending team; borrowers land in their own app.
  beforeLoad: async (args) => {
    const result = await requireSignedIn(args);
    if (result?.user && result.user.role !== "admin") throw redirect({ to: "/app" });
    return result;
  },
  errorComponent: AuthGateError,
  component: AuthedLayout,
});

function AuthedLayout() {
  return (
    <ZfLayout>
      <Outlet />
    </ZfLayout>
  );
}