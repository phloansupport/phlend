import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, Loader2, Lock, Mail, MailCheck, Phone, ShieldCheck, UserPlus, UserRound } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AUTH_FIELD_CLASS, AuthError, AuthField } from "@/components/auth/AuthField";
import { MfaFlow } from "@/components/auth/MfaFlow";
import { MfaScreen } from "@/components/auth/MfaParts";
import PasswordMeter from "@/components/auth/PasswordMeter";
import { AuthLink } from "@/components/auth/parts";
import { Input } from "@/components/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { safeReturnTo } from "@/lib/authReturnTo";
import { phRegisterBorrower } from "@/lib/loan-fns";

const primary =
  "mt-1 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#0A87FF] to-[#0062D6] font-display text-[11.5px] font-semibold uppercase tracking-[0.12em] text-white shadow-[0_12px_26px_rgba(0,110,230,0.28)] transition hover:brightness-105 active:scale-[0.99] disabled:opacity-60";

const toggle =
  "absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full p-2 text-[#98A2B3] transition-colors hover:text-[#0B1B33]";

const isAlreadyVerified = (err) => err?.status === 400 && /already verified/i.test(err?.message ?? "");

function StepBar({ step }) {
  return (
    <div className="mb-5">
      <div className="flex items-center justify-between font-display text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#8A94A6]">
        <span>Step {step + 1} of 2</span>
        <span className="text-[#007DFE]">{step === 0 ? "Your details" : "Verify email"}</span>
      </div>
      <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-[#E9EFF7]">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#38AEFF] to-[#007DFE] transition-all duration-500"
          style={{ width: step === 0 ? "50%" : "100%" }}
        />
      </div>
    </div>
  );
}

/**
 * The /register page: apply → mobile number, email and password → 6-digit code
 * emailed by the platform → verifyOtp → setToken. Registration alone never signs
 * the user in, so the code step is always completed.
 */
export function RegisterPage() {
  const returnTo = safeReturnTo();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [step, setStep] = useState("form");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [mfaChallenge, setMfaChallenge] = useState(null);

  async function register(event) {
    event.preventDefault();
    setError("");
    if (!/^09\d{9}$/.test(phone.trim())) {
      setError("Enter a valid PH mobile number, e.g. 09171234567.");
      return;
    }
    if (password.length < 6) {
      setError("Your password must be at least 6 characters.");
      return;
    }
    setBusy(true);
    try {
      await base44.auth.register({ email: email.trim(), password });
      setStep("otp");
    } catch (err) {
      setError(err?.message || "We could not create your account.");
    } finally {
      setBusy(false);
    }
  }

  async function verify(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const result = await base44.auth.verifyOtp({ email: email.trim(), otpCode });
      if (result?.mfa_required) {
        setMfaChallenge(result);
        return;
      }
      if (result?.access_token) base44.auth.setToken(result.access_token);
      await phRegisterBorrower({ data: { full_name: fullName.trim(), phone: phone.trim() } }).catch(() => null);
      window.location.href = returnTo;
    } catch (err) {
      if (isAlreadyVerified(err)) setStep("already_verified");
      else setError(err?.message || "That code is not valid.");
      setBusy(false);
    }
  }

  async function resend() {
    setError("");
    try {
      await base44.auth.resendOtp(email.trim());
      toast("Code sent", { description: "Check your email for the new code." });
    } catch (err) {
      if (isAlreadyVerified(err)) setStep("already_verified");
      else setError(err?.message || "We could not resend the code.");
    }
  }

  if (mfaChallenge) return <MfaScreen><MfaFlow challenge={mfaChallenge} returnTo={returnTo} /></MfaScreen>;

  if (step === "already_verified") {
    return (
      <AuthLayout icon={UserPlus} title="You're already verified" subtitle="Log in to continue where you left off.">
        <p className="mb-4 rounded-xl bg-[#F1F7FF] px-3.5 py-3 text-[12px] leading-relaxed text-[#5B6472]">
          <span className="font-semibold text-[#0B1B33]">{email}</span> already has a verified PHLEND account.
        </p>
        <AuthLink to="/login/email" returnTo={returnTo} className={primary}>
          Log in <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </AuthLink>
      </AuthLayout>
    );
  }

  if (step === "otp") {
    return (
      <AuthLayout
        icon={MailCheck}
        title="Check your email"
        subtitle="Enter the 6-digit code we sent to confirm it's you."
      >
        <StepBar step={1} />
        <p className="mb-4 text-[12.5px] leading-relaxed text-[#5B6472]">
          We sent a code to <span className="font-semibold text-[#0B1B33]">{email}</span>. It expires in
          10 minutes.
        </p>
        <AuthError>{error}</AuthError>
        <form onSubmit={verify}>
          <div className="mb-6 flex justify-center">
            <InputOTP maxLength={6} value={otpCode} onChange={setOtpCode} autoFocus autoComplete="one-time-code">
              <InputOTPGroup className="gap-2">
                {[0, 1, 2, 3, 4, 5].map((index) => (
                  <InputOTPSlot
                    key={index}
                    index={index}
                    className="h-12 w-11 rounded-xl border border-[#E2E8F0] bg-[#F8FAFD] font-display text-[16px] font-semibold text-[#0B1B33] shadow-none first:rounded-xl last:rounded-xl"
                  />
                ))}
              </InputOTPGroup>
            </InputOTP>
          </div>
          <button type="submit" disabled={busy || otpCode.length < 6} className={primary}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Check className="h-4 w-4" aria-hidden="true" />}
            {busy ? "Verifying" : "Verify and open my account"}
          </button>
          <div className="mt-4 flex items-center justify-between text-[12px]">
            <button
              type="button"
              onClick={() => {
                setError("");
                setOtpCode("");
                setStep("form");
              }}
              className="inline-flex items-center gap-1 font-semibold text-[#8A94A6] hover:text-[#0B1B33]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Change email
            </button>
            <button type="button" onClick={resend} className="font-semibold text-[#007DFE] hover:underline">
              Resend code
            </button>
          </div>
        </form>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      icon={UserPlus}
      title="Create your account"
      subtitle="Takes about a minute. No paperwork, no branch visit."
    >
      <StepBar step={0} />

      <form onSubmit={register} className="space-y-3.5">
        <AuthError>{error}</AuthError>

        <AuthField id="apply-name" label="Full name" icon={UserRound}>
          <Input
            id="apply-name"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            placeholder="Juan Dela Cruz"
            className={AUTH_FIELD_CLASS}
            autoComplete="name"
            required
          />
        </AuthField>

        <AuthField id="apply-phone" label="Mobile number" icon={Phone}>
          <Input
            id="apply-phone"
            type="tel"
            inputMode="numeric"
            value={phone}
            onChange={(event) => setPhone(event.target.value.replace(/[^0-9]/g, "").slice(0, 11))}
            placeholder="09171234567"
            className={AUTH_FIELD_CLASS}
            autoComplete="tel"
            required
          />
        </AuthField>

        <AuthField id="apply-email" label="Email address" icon={Mail}>
          <Input
            id="apply-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            className={AUTH_FIELD_CLASS}
            autoComplete="email"
            required
          />
        </AuthField>

        <AuthField
          id="apply-password"
          label="Password"
          icon={Lock}
          trailing={
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className={toggle}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          }
        >
          <Input
            id="apply-password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="At least 6 characters"
            className={AUTH_FIELD_CLASS}
            autoComplete="new-password"
            required
          />
        </AuthField>

        <PasswordMeter value={password} />

        <button type="submit" disabled={busy} className={primary}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
          {busy ? "Sending your code" : "Continue"}
          {busy ? null : <ArrowRight className="h-4 w-4" aria-hidden="true" />}
        </button>
      </form>

      <div className="mt-4 flex items-center justify-center gap-1.5 text-[10.5px] text-[#98A2B3]">
        <ShieldCheck className="h-3.5 w-3.5 text-[#007DFE]" aria-hidden="true" />
        Your details are encrypted and never sold.
      </div>

      <p className="mt-3 text-center text-[10.5px] leading-relaxed text-[#A0A8B4]">
        By continuing you agree to PHLEND's Terms of Service and Privacy Policy.
      </p>

      <p className="mt-3 text-center text-[12.5px] text-[#8A9099]">
        Already have an account?{" "}
        <AuthLink to="/login/email" returnTo={returnTo}>
          Log in
        </AuthLink>
      </p>
    </AuthLayout>
  );
}