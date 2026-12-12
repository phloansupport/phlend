import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import InstallHero from "@/components/install/InstallHero";
import InstallSteps from "@/components/install/InstallSteps";

export const Route = createFileRoute("/install")({
  head: () => ({
    meta: [
      { title: "Install PHLEND" },
      { name: "description", content: "Add PHLEND to your home screen and open your loan account in one tap." },
    ],
  }),
  component: InstallPage,
});

function InstallPage() {
  // The manual steps only appear when the browser cannot push the install itself.
  const [showSteps, setShowSteps] = useState(false);

  useEffect(() => {
    if (!("onbeforeinstallprompt" in window)) setShowSteps(true);
  }, []);

  // First visit: the worker that makes the app installable takes over the page.
  // One quiet reload lets the browser offer its install window right away.
  useEffect(() => {
    if (!("serviceWorker" in navigator) || !("onbeforeinstallprompt" in window)) return;
    let cancelled = false;
    navigator.serviceWorker.ready
      .then(() => {
        if (cancelled || navigator.serviceWorker.controller) return;
        if (sessionStorage.getItem("phloan_install_reload")) return;
        sessionStorage.setItem("phloan_install_reload", "1");
        window.location.reload();
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F4F8FD] pb-10">
      <div className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full bg-[#D6E9FF] blur-3xl" />
      <div className="pointer-events-none absolute -right-24 top-56 h-56 w-56 rounded-full bg-[#E8F3FF] blur-3xl" />

      <div className="relative mx-auto w-full max-w-md space-y-3 px-4 pt-6">
        <InstallHero onFallback={() => setShowSteps(true)} />
        {showSteps ? <InstallSteps /> : null}
      </div>
    </div>
  );
}