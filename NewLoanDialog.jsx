import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { peso } from "@/lib/format";
import { phCreateLoan } from "@/lib/loan-fns";

const FIELD = "h-10 w-full rounded-md border border-[#E2E8F0] px-3 text-[13px] outline-none focus:border-[#007DFE]";
const TERMS = [3, 6, 9, 12, 18, 24];

const today = () => new Date().toISOString().slice(0, 10);
const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

export default function NewLoanDialog({ open, onOpenChange, borrowers, onSaved }) {
  const [form, setForm] = useState({
    borrower_id: "",
    principal: "",
    interest_rate: "5",
    term_months: "6",
    start_date: today(),
    purpose: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const principal = Number(form.principal) || 0;
  const rate = Number(form.interest_rate) || 0;
  const term = Number(form.term_months) || 0;
  const total = round2(principal + (principal * rate * term) / 100);
  const monthly = term ? round2(total / term) : 0;

  const save = async () => {
    if (!form.borrower_id) return setError("Choose a borrower.");
    if (!(principal > 0)) return setError("Enter the loan amount.");
    if (!(term > 0)) return setError("Choose a term.");
    setBusy(true);
    setError("");
    try {
      const created = await phCreateLoan({
        data: {
          borrower_id: form.borrower_id,
          principal,
          interest_rate: rate,
          term_months: term,
          start_date: new Date(`${form.start_date}T12:00:00`).toISOString(),
          purpose: form.purpose,
        },
      });
      setForm({ ...form, borrower_id: "", principal: "", purpose: "" });
      onOpenChange(false);
      onSaved?.(created);
    } catch (err) {
      setError(err?.message ?? "The loan could not be created.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[440px]">
        <DialogHeader>
          <DialogTitle>New loan</DialogTitle>
        </DialogHeader>

        {borrowers.length === 0 ? (
          <div className="space-y-3">
            <p className="text-[13px] text-[#64748B]">Add a borrower first, then you can create a loan for them.</p>
            <Link
              to="/borrowers"
              onClick={() => onOpenChange(false)}
              className="block rounded-lg bg-[#007DFE] py-2.5 text-center text-[13px] font-semibold text-white"
            >
              Go to borrowers
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            <div>
              <label className="text-[11px] uppercase tracking-[0.12em] text-[#94A3B8]">Borrower</label>
              <select className={FIELD} value={form.borrower_id} onChange={set("borrower_id")}>
                <option value="">Select a borrower</option>
                {borrowers.map((borrower) => (
                  <option key={borrower.id} value={borrower.id}>
                    {borrower.full_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] uppercase tracking-[0.12em] text-[#94A3B8]">Loan amount</label>
                <input
                  className={`${FIELD} font-display`}
                  inputMode="decimal"
                  value={form.principal}
                  onChange={set("principal")}
                  placeholder="0.00"
                />
              </div>
              <div>
                <label className="text-[11px] uppercase tracking-[0.12em] text-[#94A3B8]">Interest / month</label>
                <input
                  className={`${FIELD} font-display`}
                  inputMode="decimal"
                  value={form.interest_rate}
                  onChange={set("interest_rate")}
                  placeholder="5"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] uppercase tracking-[0.12em] text-[#94A3B8]">Term</label>
                <select className={FIELD} value={form.term_months} onChange={set("term_months")}>
                  {TERMS.map((months) => (
                    <option key={months} value={months}>
                      {months} months
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[11px] uppercase tracking-[0.12em] text-[#94A3B8]">Release date</label>
                <input type="date" className={FIELD} value={form.start_date} onChange={set("start_date")} />
              </div>
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-[0.12em] text-[#94A3B8]">Purpose</label>
              <input className={FIELD} value={form.purpose} onChange={set("purpose")} placeholder="Optional" />
            </div>

            <div className="rounded-xl bg-[#F7F9FC] px-4 py-3">
              <div className="flex items-center justify-between text-[12px] text-[#64748B]">
                <span>Total payable</span>
                <span className="font-display text-[14px] font-semibold text-[#0F172A]">{peso(total)}</span>
              </div>
              <div className="mt-1 flex items-center justify-between text-[12px] text-[#64748B]">
                <span>Monthly payment</span>
                <span className="font-display text-[14px] font-semibold text-[#007DFE]">{peso(monthly)}</span>
              </div>
            </div>

            {error ? (
              <p className="rounded-md border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-[12px] text-[#B91C1C]">{error}</p>
            ) : null}

            <button
              type="button"
              onClick={save}
              disabled={busy}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#007DFE] py-2.5 text-[13px] font-semibold text-white disabled:opacity-60"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {busy ? "Creating" : "Create loan"}
            </button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}