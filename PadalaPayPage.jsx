import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Hash, Loader2, Lock, Mail, Wallet } from "lucide-react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { MfaFlow } from "@/components/auth/MfaFlow";
import { MfaScreen } from "@/components/auth/MfaParts";
import { loginWithMfa } from "@/lib/authMfa";
import { phLinkPadalaPay } from "@/lib/loan-fns";
import { safeReturnTo, returnToSearch } from "@/lib/authReturnTo";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const field =
  "h-12 rounded-xl border-[#E2E8F0] bg-white pl-10 text-[13px] text-[#0F172A] placeholder:text-[#B4BAC3] focus-visible:ring-[#007DFE]";

export function PadalaPayPage() {
  const returnTo = safeReturnTo();
  const [accountNumber, setAccountNumber] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [mfaChallenge, setMfaChallenge] = useState(null);

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (!accountNumber.trim()) {
      setError("Enter your PadalaPay account number.");
      return;
    }
    setBusy(true);
    try {
      const result = await loginWithMfa(email, password);
      if (result.mfa_required) {
        setMfaChallenge(result);
        return;
      }
      await phLinkPadalaPay({ data: { account_number: accountNumber.trim() } });
      window.location.href = returnTo;
    } catch (err) {
      setError(err?.message || "Unable to sign in with PadalaPay.");
      setBusy(false);
    }
  }

  if (mfaChallenge) return <MfaScreen><MfaFlow challenge={mfaChallenge} returnTo={returnTo} /></MfaScreen>;

  return (
    <AuthLayout icon={Wallet} title="Continue with PadalaPay" subtitle="Sign in with the account number linked to your PadalaPay wallet.">
      <form onSubmit={submit} className="space-y-4">
        {error ? (
          <p className="rounded-xl bg-[#FDECEA] px-3 py-2 text-[11.5px] leading-relaxed text-[#C43B33]">{error}</p>
        ) : null}

        <div className="space-y-1.5">
          <Label htmlFor="padala-account">PadalaPay account number</Label>
          <div className="relative">
            <Hash className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A9099]" />
            <Input
              id="padala-account"
              value={accountNumber}
              onChange={(event) => setAccountNumber(event.target.value)}
              placeholder="PP-0000-0000"
              className={field}
              autoFocus
              required
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="padala-email">Email</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A9099]" />
            <Input
              id="padala-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@gmail.com"
              className={field}
              required
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="padala-password">Password</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A9099]" />
            <Input
              id="padala-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••"
              className={field}
              required
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={busy}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#007DFE] text-[14px] font-semibold text-white disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {busy ? "Checking your account" : "Continue"}
        </button>
      </form>

      <p className="mt-5 text-center text-[12px] text-[#8A9099]">
        New to PHLEND?{" "}
        <Link to="/register" search={returnToSearch(returnTo)} className="font-semibold text-[#007DFE]">
          Apply now
        </Link>
      </p>
      <p className="mt-2 text-center text-[12px] text-[#8A9099]">
        <Link to="/login" className="font-medium text-[#5B6472]">
          Back
        </Link>
      </p>
    </AuthLayout>
  );
}