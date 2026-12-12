import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import FormField, { GCASH_INPUT } from "@/components/ph/FormField";
import { phUpdateLoan } from "@/lib/loan-fns";
import { peso } from "@/lib/format";

const STATUSES = [
  { key: "active", label: "Active" },
  { key: "closed", label: "Closed" },
  { key: "cancelled", label: "Cancelled" },
];

const blank = (loan) => ({
  principal: String(loan.principal ?? ""),
  interest_rate: String(loan.interest_rate ?? ""),
  term_months: String(loan.term_months ?? ""),
  balance: String(loan.balance ?? ""),
  due_date: String(loan.due_date || "").slice(0, 10),
  status: loan.status || "active",
  notes: loan.notes || "",
});

/** Admin: edits a loan's terms, due date, outstanding balance and status. */
export default function LoanEditDialog({ open, onOpenChange, loan, onSaved }) {
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open || !loan) return;
    setForm(blank(loan));
    setError("");
  }, [open, loan]);

  if (!form || !loan) return null;

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const principal = Number(form.principal || 0);
  const rate = Number(form.interest_rate || 0);
  const term = Math.max(1, Number(form.term_months || 1));
  const previewTotal = principal + (principal * rate * term) / 100;

  const save = async () => {
    if (!(principal > 0)) return setError("Enter the loan amount.");
    setBusy(true);
    setError("");
    try {
      const updated = await phUpdateLoan({
        data: {
          loan_id: loan.id,
          principal,
          interest_rate: rate,
          term_months: term,
          balance: Number(form.balance || 0),
          due_date: form.due_date ? new Date(`${form.due_date}T00:00:00`).toISOString() : undefined,
          status: form.status,
          notes: form.notes,
        },
      });
      onOpenChange(false);
      onSaved?.(updated);
    } catch (err) {
      setError(err?.message ?? "The loan could not be saved.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[460px] rounded-[26px] border-0 p-0">
        <div className="rounded-t-[26px] bg-[linear-gradient(135deg,#0A87FF_0%,#0A62D6_100%)] px-5 pb-5 pt-5 text-white">
          <DialogHeader>
            <DialogTitle className="text-[16px] font-semibold text-white">Manage loan</DialogTitle>
          </DialogHeader>
          <p className="mt-1 text-[11.5px] text-white/75">{loan.borrower_name} · {loan.reference}</p>
          <p className="mt-3 text-[10.5px] uppercase tracking-[0.16em] text-white/55">New total payable</p>
          <p className="font-display text-[24px] font-bold leading-tight">{peso(previewTotal)}</p>
          <p className="text-[11px] text-white/70">
            {peso(previewTotal / term)} per month over {term} month{term === 1 ? "" : "s"}
          </p>
        </div>

        <div className="space-y-3.5 px-5 pb-5 pt-4">
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Loan amount">
              <input className={GCASH_INPUT} inputMode="decimal" value={form.principal} onChange={set("principal")} />
            </FormField>
            <FormField label="Monthly rate %">
              <input className={GCASH_INPUT} inputMode="decimal" value={form.interest_rate} onChange={set("interest_rate")} />
            </FormField>
            <FormField label="Term (months)">
              <input className={GCASH_INPUT} inputMode="numeric" value={form.term_months} onChange={set("term_months")} />
            </FormField>
            <FormField label="Outstanding balance" hint="What is still owed now.">
              <input className={GCASH_INPUT} inputMode="decimal" value={form.balance} onChange={set("balance")} />
            </FormField>
          </div>

          <FormField label="Due date">
            <input type="date" className={GCASH_INPUT} value={form.due_date} onChange={set("due_date")} />
          </FormField>

          <div>
            <span className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#8FA0B5]">Status</span>
            <div className="mt-1.5 flex gap-1.5">
              {STATUSES.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setForm((current) => ({ ...current, status: item.key }))}
                  className={`flex-1 rounded-full px-2 py-2 text-[11.5px] font-semibold ${
                    form.status === item.key
                      ? "bg-[#007DFE] text-white shadow-[0_6px_16px_rgba(0,125,254,0.3)]"
                      : "bg-[#F1F6FC] text-[#5B6B80]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <FormField label="Internal notes">
            <textarea
              className="min-h-[60px] w-full rounded-2xl border border-[#E4EDF9] bg-[#F7FAFF] px-3.5 py-2.5 text-[13px] text-[#0F172A] outline-none focus:border-[#007DFE] focus:bg-white"
              value={form.notes}
              onChange={set("notes")}
              placeholder="Optional"
            />
          </FormField>

          {error ? (
            <p className="rounded-2xl bg-[#FDECEA] px-3.5 py-2.5 text-[12px] text-[#C43B33]">{error}</p>
          ) : null}

          <button
            type="button"
            onClick={save}
            disabled={busy}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#007DFE] py-3 text-[13px] font-semibold text-white shadow-[0_10px_24px_rgba(0,125,254,0.32)] disabled:opacity-60"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {busy ? "Saving" : "Save changes"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}