import { useState } from "react";
import { Loader2 } from "lucide-react";
import Logo from "@/components/zf/Logo";
import { phRegisterBorrower } from "@/lib/loan-fns";
import { useAuth } from "@/lib/AuthContext";
import { useBorrowerAccount } from "@/hooks/useBorrowerAccount";

export default function NoAccountNotice() {
  const { user } = useAuth();
  const { refresh } = useBorrowerAccount();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const open = async () => {
    setBusy(true);
    setError("");
    try {
      await phRegisterBorrower({
        data: { full_name: user?.full_name || user?.email || "PHLEND borrower", phone: "" },
      });
      await refresh();
    } catch (err) {
      setError(err?.message || "We could not open your account. Please try again.");
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      <Logo className="h-12 w-12" wordmark={false} />
      <p className="mt-4 text-[15px] font-semibold text-[#0F172A]">Set up your loan account</p>
      <p className="mt-1.5 text-[12px] leading-relaxed text-[#8A9099]">
        Open a PHLEND account for {user?.email ?? "your email"} to apply for a loan and track your balance.
      </p>
      {error ? (
        <p className="mt-3 rounded-xl bg-[#FDECEA] px-3 py-2 text-[11px] text-[#C43B33]">{error}</p>
      ) : null}
      <button
        type="button"
        onClick={open}
        disabled={busy}
        className="mt-4 inline-flex items-center justify-center gap-2 rounded-full bg-[#007DFE] px-6 py-3 text-[13px] font-semibold text-white shadow-[0_8px_18px_rgba(0,125,254,0.28)] disabled:opacity-60"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {busy ? "Opening account" : "Create my account"}
      </button>
    </div>
  );
}