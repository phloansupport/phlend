import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowRight, ClipboardCheck, FileCode2, LayoutDashboard, Receipt, ScanFace, Users, Wallet } from "lucide-react";
import Logo from "@/components/zf/Logo";

const NAV = [
  { to: "/", label: "Overview", short: "Home", icon: LayoutDashboard },
  { to: "/loans", label: "Loans", short: "Loans", icon: Wallet },
  { to: "/applications", label: "Applications", short: "Apps", icon: ClipboardCheck },
  { to: "/borrowers", label: "Borrowers", short: "Borrowers", icon: Users },
  { to: "/liveness", label: "Liveness check", short: "Liveness", icon: ScanFace },
  { to: "/repayments", label: "Payments", short: "Payments", icon: Receipt },
  { to: "/code", label: "Code", short: "Code", icon: FileCode2, mobile: false },
];

function isActive(pathname, to) {
  return to === "/" ? pathname === "/" : pathname.startsWith(to);
}

function TabLink({ item, active }) {
  const Icon = item.icon;
  return (
    <Link
      to={item.to}
      className={`flex min-h-[58px] flex-1 flex-col items-center justify-center gap-1 text-[10px] font-medium ${
        active ? "text-[#007DFE]" : "text-[#64748B]"
      }`}
    >
      <Icon className="h-5 w-5" aria-hidden="true" />
      {item.short ?? item.label}
    </Link>
  );
}

function RailLink({ item, active }) {
  const Icon = item.icon;
  return (
    <Link
      to={item.to}
      className={`flex items-center gap-2.5 rounded-md border px-3 py-2 text-[13px] font-medium transition-colors ${
        active
          ? "border-[#BFE0FF] bg-[#EAF4FF] text-[#0070E0]"
          : "border-transparent text-[#475569] hover:bg-[#F2F8FF] hover:text-[#0F172A]"
      }`}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
      {item.label}
    </Link>
  );
}

export default function ZfLayout({ children }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <div className="min-h-screen bg-[#F4F8FD] font-body text-[#0F172A]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[240px] flex-col border-r border-[#E2E8F0] bg-white lg:flex">
        <div className="border-b border-[#E2E8F0] px-5 py-4">
          <Logo className="h-9 w-9" />
          <p className="mt-2 font-display text-[10px] uppercase tracking-[0.16em] text-[#94A3B8]">
            Lending Console
          </p>
        </div>

        <nav className="flex flex-col gap-1 p-3">
          {NAV.map((item) => (
            <RailLink key={item.to} item={item} active={isActive(pathname, item.to)} />
          ))}
        </nav>

        <div className="mx-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
          <p className="font-display text-[10px] uppercase tracking-[0.14em] text-[#94A3B8]">Loan book</p>
          <p className="mt-1.5 flex items-center gap-1.5 text-[12px] font-medium text-[#047857]">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#10B981] opacity-70" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#10B981]" />
            </span>
            Operational
          </p>
          <div className="mt-3 space-y-1.5 font-display text-[11px] text-[#64748B]">
            <p className="flex items-center justify-between">
              <span>Engine</span>
              <span className="text-[#0F172A]">Internal ledger</span>
            </p>
            <p className="flex items-center justify-between">
              <span>External API</span>
              <span className="text-[#0F172A]">None</span>
            </p>
          </div>
        </div>

        <Link
          to="/app"
          className="mx-3 mt-2 flex items-center justify-between rounded-lg border border-[#DBEAFE] bg-[#EAF2FF] px-3 py-2 text-[12px] font-semibold text-[#007DFE]"
        >
          Open borrower app <ArrowRight className="h-3.5 w-3.5" />
        </Link>

        <div className="mt-auto border-t border-[#E2E8F0] p-3">
          <p className="px-1 font-display text-[10px] uppercase tracking-[0.14em] text-[#94A3B8]">Operator</p>
          <p className="mt-1 px-1 text-[12px] text-[#475569]">PHLEND</p>
        </div>
      </aside>

      <div className="lg:pl-[240px]">
        <header className="sticky top-0 z-20 border-b border-[#E2E8F0] bg-white/90 backdrop-blur lg:hidden">
          <div className="flex items-center justify-between gap-3 px-4 py-2.5">
            <Logo className="h-7 w-7" />
            <Link to="/app" className="text-[12px] font-semibold text-[#007DFE]">
              Borrower app
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1400px] px-4 pb-24 pt-4 sm:px-6 lg:px-8 lg:pb-12 lg:pt-6">{children}</main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E2E8F0] bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
        <div className="flex items-stretch justify-between px-1">
          {NAV.filter((item) => item.mobile !== false).map((item) => (
            <TabLink key={item.to} item={item} active={isActive(pathname, item.to)} />
          ))}
        </div>
      </nav>
    </div>
  );
}