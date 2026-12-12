import { Link, useRouterState } from "@tanstack/react-router";
import { Landmark, QrCode, Receipt, UserRound, Wallet } from "lucide-react";

const ITEMS = [
  { to: "/app", label: "Loan", icon: Wallet, exact: true },
  { to: "/app/partners", label: "Partners", icon: Landmark },
  { to: "/app/scan", label: "Scan", icon: QrCode, center: true },
  { to: "/app/transactions", label: "Transaction", icon: Receipt },
  { to: "/app/profile", label: "Profile", icon: UserRound },
];

export default function BorrowerNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[460px] border-t border-[#E2E8F0] bg-white pb-[env(safe-area-inset-bottom)]">
      <div className="flex items-end justify-between px-2">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);

          if (item.center) {
            return (
              <Link key={item.to} to={item.to} className="flex w-[68px] shrink-0 flex-col items-center">
                <span className="-mt-5 flex h-14 w-14 items-center justify-center rounded-full bg-[#007DFE] text-white shadow-[0_8px_20px_rgba(0,125,254,0.45)] ring-4 ring-white">
                  <Icon className="h-6 w-6" />
                </span>
                <span className={`pb-1.5 pt-1 text-[10px] font-medium ${active ? "text-[#007DFE]" : "text-[#8A9099]"}`}>
                  {item.label}
                </span>
              </Link>
            );
          }

          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex flex-1 flex-col items-center gap-1 pb-2 pt-2.5 text-[10px] font-medium ${
                active ? "text-[#007DFE]" : "text-[#8A9099]"
              }`}
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}