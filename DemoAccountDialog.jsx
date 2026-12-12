import { useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { phCreateDemoAccount } from "@/lib/loan-fns";
import { DEMO_PASSWORD } from "@/lib/demo";
import { peso } from "@/lib/format";

const FIELD = "h-10 w-full rounded-md border border-[#E2E8F0] px-3 text-[13px] outline-none focus:border-[#007DFE]";
const EMPTY = { full_name: "", email: "" };

export default function DemoAccountDialog({ open, onOpenChange, onSaved }) {
  const [form, setForm] = useState(EMPTY);
  const [created, setCreated] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const change = (next) => {
    if (!next) setCreated(null);
    onOpenChange(next);
  };

  const save = async () => {
    if (form.full_name.trim().length < 2) return setError("Enter the name for the sample account.");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) return setError("Enter a valid email address.");
    setBusy(true);
    setError("");
    try {
      const email = form.email.trim();
      const result = await phCreateDemoAccount({ data: { ...form, email } });
      setForm(EMPTY);
      setCreated({
        email,
        invited: Boolean(result?.invited),
        has_login: Boolean(result?.has_login),
        invite_error: result?.invite_error ?? "",
      });
      onSaved?.(result);
    } catch (err) {
      setError(err?.message ?? "The demo account could not be created.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={change}>
      <DialogContent className="max-w-[420px]">
        <DialogHeader>
          <DialogTitle>{created ? "Demo account ready" : "New demo account"}</DialogTitle>
        </DialogHeader>

        {created ? (
          <div className="space-y-3">
            <p className="flex items-center gap-2 rounded-lg bg-[#ECFDF5] px-3 py-2.5 text-[12px] font-semibold text-[#047857]">
              <Check className="h-4 w-4" /> Approved for {peso(5000)}
            </p>

            <div className="space-y-1.5 rounded-lg border border-[#E2E8F0] px-3 py-2.5 text-[12px]">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[#94A3B8]">Email</span>
                <span className="truncate font-medium text-[#0F172A]">{created.email}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[#94A3B8]">Password</span>
                <span className="font-display font-semibold text-[#0F172A]">{DEMO_PASSWORD}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[#94A3B8]">Credit limit</span>
                <span className="font-medium text-[#0F172A]">{peso(5000)}</span>
              </div>
            </div>

            {created.invited ? (
              <p className="text-[12px] leading-relaxed text-[#64748B]">
                An invite just went to this inbox. They set the password {DEMO_PASSWORD} when they accept it, then sign
                in and land straight on the dashboard.
              </p>
            ) : created.has_login ? (
              <p className="text-[12px] leading-relaxed text-[#64748B]">
                This email already has a login, so its existing password still applies.
              </p>
            ) : (
              <p className="rounded-md border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-[12px] leading-relaxed text-[#B91C1C]">
                No sign-in was created for this email, so it cannot log in yet. Use an email that can receive the
                PHLEND invite, then set the password {DEMO_PASSWORD} from that inbox.
                {created.invite_error ? ` (${created.invite_error})` : ""}
              </p>
            )}

            <button
              type="button"
              onClick={() => change(false)}
              className="inline-flex w-full items-center justify-center rounded-lg bg-[#007DFE] py-2.5 text-[13px] font-semibold text-white"
            >
              Done
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="rounded-lg bg-[#EAF4FF] px-3 py-2.5 text-[12px] leading-relaxed text-[#5B6472]">
              We invite this email to sign in with the demo password{" "}
              <span className="font-display font-semibold text-[#0F172A]">{DEMO_PASSWORD}</span>. The account is
              already approved for a {peso(5000)} limit, so the first sign-in opens the dashboard straight away.
            </p>

            <div>
              <label className="text-[11px] uppercase tracking-[0.12em] text-[#94A3B8]">Full name</label>
              <input
                className={FIELD}
                value={form.full_name}
                onChange={set("full_name")}
                placeholder="Demo Borrower"
              />
            </div>
            <div>
              <label className="text-[11px] uppercase tracking-[0.12em] text-[#94A3B8]">Email to sign in with</label>
              <input
                className={FIELD}
                value={form.email}
                onChange={set("email")}
                placeholder="demo@example.com"
                inputMode="email"
              />
            </div>

            {error ? (
              <p className="rounded-md border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-[12px] text-[#B91C1C]">
                {error}
              </p>
            ) : null}

            <button
              type="button"
              onClick={save}
              disabled={busy}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#007DFE] py-2.5 text-[13px] font-semibold text-white disabled:opacity-60"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {busy ? "Creating" : "Create demo account"}
            </button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}