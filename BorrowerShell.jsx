import { Outlet } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useZfQuery } from "@/hooks/useZf";
import { phMyAccount } from "@/lib/loan-fns";
import { BorrowerProvider } from "@/hooks/useBorrowerAccount";
import BorrowerNav from "@/components/borrower/BorrowerNav";
import NoAccountNotice from "@/components/borrower/NoAccountNotice";
import Logo from "@/components/zf/Logo";

function Notice({ title, text }) {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      <Logo className="h-12 w-12" wordmark={false} />
      <p className="mt-4 text-[15px] font-semibold text-[#0F172A]">{title}</p>
      <p className="mt-1.5 text-[12px] leading-relaxed text-[#8A9099]">{text}</p>
    </div>
  );
}

export default function BorrowerShell() {
  const query = useZfQuery(() => phMyAccount());
  const account = query.data;

  let body;
  if (query.loading && !account) {
    body = (
      <div className="flex min-h-[70vh] items-center justify-center gap-2 text-[13px] text-[#8A9099]">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading your account
      </div>
    );
  } else if (query.error) {
    body = <Notice title="We could not load your account" text={query.error.message} />;
  } else if (!account?.borrower) {
    body = <NoAccountNotice />;
  } else {
    body = <Outlet />;
  }

  return (
    <BorrowerProvider value={query}>
      <div className="min-h-screen bg-[#EEF2F7] font-body text-[#0F172A]">
        <div className="mx-auto min-h-screen w-full max-w-[460px] bg-[#F5F7FA] pb-24 shadow-[0_0_50px_rgba(15,23,42,0.10)]">
          {body}
        </div>
        <BorrowerNav />
      </div>
    </BorrowerProvider>
  );
}