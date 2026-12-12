import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BadgeCheck,
  ChevronRight,
  Download,
  FileText,
  Hash,
  Landmark,
  LogOut,
  Mail,
  MapPin,
  Phone,
  Receipt,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { useBorrowerAccount } from "@/hooks/useBorrowerAccount";
import { shortDate } from "@/lib/format";
import ProfileStats from "@/components/borrower/ProfileStats";
import BorrowerAvatar from "@/components/borrower/BorrowerAvatar";

export const Route = createFileRoute("/app/profile")({
  head: () => ({ meta: [{ title: "Profile · PHLEND" }] }),
  component: ProfilePage,
});

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 py-2.5">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#8A9099]" />
      <div className="min-w-0 flex-1">
        <p className="text-[10.5px] uppercase tracking-[0.12em] text-[#8A9099]">{label}</p>
        <p className="mt-0.5 break-words text-[12.5px] font-medium text-[#0F172A]">{value}</p>
      </div>
    </div>
  );
}

function MenuLink({ to, icon: Icon, label }) {
  return (
    <Link to={to} className="flex items-center gap-3 px-4 py-3.5">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EAF2FF] text-[#007DFE]">
        <Icon className="h-4 w-4" />
      </span>
      <span className="flex-1 text-[13px] font-medium text-[#0F172A]">{label}</span>
      <ChevronRight className="h-4 w-4 text-[#C4CAD2]" />
    </Link>
  );
}

function ProfilePage() {
  const { user, logout } = useAuth();
  const { data } = useBorrowerAccount();
  const borrower = data.borrower;
  const blocked = borrower.status === "blocked";

  return (
    <div className="pb-6">
      <header className="rounded-b-[28px] bg-gradient-to-b from-[#1E90FF] to-[#0067D6] px-5 pb-16 pt-6 text-white">
        <div className="flex items-center gap-3.5">
          <BorrowerAvatar fileUri={borrower.selfie_uri} name={borrower.full_name} />
          <div className="min-w-0">
            <p className="truncate text-[18px] font-semibold">{borrower.full_name}</p>
            <p className="truncate text-[12px] text-white/80">{borrower.phone || user?.email || ""}</p>
            <span
              className={`mt-1.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                blocked ? "bg-[#FDE2E1] text-[#B42318]" : "bg-white/25 text-white"
              }`}
            >
              <BadgeCheck className="h-3 w-3" />
              {blocked ? "Account on hold" : "Verified account"}
            </span>
          </div>
        </div>
      </header>

      <div className="-mt-11 space-y-3 px-4">
        <div className="rounded-2xl bg-white p-4 shadow-[0_12px_30px_rgba(0,60,140,0.10)]">
          <ProfileStats loans={data.loans} repayments={data.repayments} />
        </div>

        <div className="rounded-2xl bg-white px-4 py-2 shadow-[0_2px_10px_rgba(15,23,42,0.05)]">
          <div className="flex items-center justify-between border-b border-[#F1F5F9] py-3">
            <p className="text-[13px] font-semibold text-[#0F172A]">Personal information</p>
            <span className="text-[10px] font-medium text-[#8A9099]">
              Since {shortDate(borrower.created_date)}
            </span>
          </div>
          <div className="divide-y divide-[#F1F5F9]">
            <InfoRow icon={Phone} label="Mobile number" value={borrower.phone || "Not on file"} />
            <InfoRow icon={Hash} label="PHLEND account number" value={borrower.account_number || "Pending"} />
            <InfoRow icon={Mail} label="Email" value={borrower.email || user?.email || "Not on file"} />
            <InfoRow icon={MapPin} label="Address" value={borrower.address || "Not on file"} />
            <InfoRow icon={FileText} label="ID number" value={borrower.id_number || "Not on file"} />
          </div>
          <p className="flex items-start gap-1.5 border-t border-[#F1F5F9] py-2.5 text-[10px] leading-relaxed text-[#8A9099]">
            <ShieldCheck className="mt-0.5 h-3 w-3 shrink-0 text-[#0B8A45]" />
            Used only to verify your loan account. Ask your lender to update anything that changed.
          </p>
        </div>

        <div className="divide-y divide-[#F1F5F9] rounded-2xl bg-white shadow-[0_2px_10px_rgba(15,23,42,0.05)]">
          <MenuLink to="/app/loans" icon={Wallet} label="My loans" />
          <MenuLink to="/app/transactions" icon={Receipt} label="Transaction history" />
          <MenuLink to="/app/partners" icon={Landmark} label="Partner lenders" />
          <MenuLink to="/install" icon={Download} label="Install the PHLEND app" />
        </div>

        {user?.role === "admin" ? (
          <Link
            to="/"
            className="block rounded-xl border border-[#DBEAFE] bg-[#EAF2FF] py-3 text-center text-[13px] font-semibold text-[#007DFE]"
          >
            Open the lender console
          </Link>
        ) : null}

        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white py-3.5 text-[13px] font-semibold text-[#C43B33] shadow-[0_2px_10px_rgba(15,23,42,0.05)]"
        >
          <LogOut className="h-4 w-4" /> Sign out
        </button>
      </div>
    </div>
  );
}