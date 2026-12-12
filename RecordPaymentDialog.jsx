import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { peso } from "@/lib/format";
import { phRecordRepayment } from "@/lib/loan-fns";

const FIELD = "h-10 w-full rounded-md border border-[#E2E8F0] px-3 text-[13px] outline-none focus:border-[#007DFE]";
const today = () => new Date().toISOString().slice(0, 10);

export default function RecordPaymentDialog({ open, onOpenChange, loan, onSaved }) {
  const suggested = Math.min(Number(loan?.balance || 0), Number(loan?.monthly_payment || 0)) || Number(loan?.balance || 0);
  const [amount, setAmount] = useState(String(suggested));
  const [method, setMethod] = useState("cash");
  const [date, setDate] = useState(today());
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setAmount(String(suggested));
    setMethod("cash");
    setDate(today());
    setReference("");
    setNotes("");
    setError("");
  }, [open, suggested]);

  const save = async () => {
    const value = Number(amount);
    if (!(value > 0)) return setError("Enter the amount received.");
    setBusy(true);
    setError("");
    try {
      const result = await phRecordRepayment({
        data: {
          loan_id: loan.id,
          amount: value,
          method,
          reference,
          notes,
          paid_at: new Date(`${date}T12:00:00`).toISOString(),
        },
      });
      onOpenChange(false);
      onSaved?.(result);
    } catch (err) {
      setError(err?.message ?? "The payment could not be recorded.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[420px]">
        <DialogHeader>
          <DialogTitle>Record payment</DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          <div className="flex items-center justify-between rounded-lg bg-[#F7F9FC] px-4 py-2.5 text-[12px] text-[#64748B]">
            <span>Remaining balance</span>
            <span className="font-display text-[14px] font-semibold text-[#0F172A]">{peso(loan?.balance)}</span>
          </div>

          <div>
            <label className="text-[11px] uppercase tracking-[0.12em] text-[#94A3B8]">Amount received</label>
            <input
              className={`${FIELD} font-display`}
              inputMode="decimal"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="0.00"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] uppercase tracking-[0.12em] text-[#94A3B8]">Method</label>
              <select className={FIELD} value={method} onChange={(event) => setMethod(event.target.value)}>
                <option value="cash">Cash</option>
                <option value="gcash">GCash</option>
                <option value="bank_transfer">Bank transfer</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] uppercase tracking-[0.12em] text-[#94A3B8]">Date paid</label>
              <input type="date" className={FIELD} value={date} onChange={(event) => setDate(event.target.value)} />
            </div>
          </div>

          <div>
            <label className="text-[11px] uppercase tracking-[0.12em] text-[#94A3B8]">Reference no.</label>
            <input className={FIELD} value={reference} onChange={(event) => setReference(event.target.value)} placeholder="Optional" />
          </div>

          <div>
            <label className="text-[11px] uppercase tracking-[0.12em] text-[#94A3B8]">Notes</label>
            <input className={FIELD} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Optional" />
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
            {busy ? "Recording" : "Record payment"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}