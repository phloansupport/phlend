import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import FormField, { GCASH_INPUT } from "@/components/ph/FormField";
import { phSetCreditLimit } from "@/lib/loan-fns";
import { peso } from "@/lib/format";

/** Admin: sets how much a borrower may draw against their credit line. */
export default function CreditLimitDialog({ open, onOpenChange, borrower, limit, outstanding = 0, onSaved }) {
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setValue(String(limit ?? 0));
    setError("");
  }, [open, limit]);

  if (!borrower) return null;

  const amount = Number(value || 0);
  const available = Math.max(0, amount - outstanding);

  const save = async () => {
    if (!(amount >= 0)) return setError("Enter a credit limit.");
    setBusy(true);
    setError("");
    try {
      await phSetCreditLimit({ data: { borrower_id: borrower.id, credit_limit: amount } });
      onOpenChange(false);
      onSaved?.();
    } catch (err) {
      setError(err?.message ?? "The credit limit could not be saved.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[420px] rounded-[26px] border-0 p-0">
        <div className="rounded-t-[26px] bg-[linear-gradient(135deg,#0A87FF_0%,#0A62D6_100%)] px-5 pb-5 pt-5 text-white">
          <DialogHeader>
            <DialogTitle className="text-[16px] font-semibold text-white">Credit limit</DialogTitle>
          </DialogHeader>
          <p className="mt-1 text-[11.5px] text-white/75">{borrower.full_name}</p>
          <p className="mt-3 text-[10.5px] uppercase tracking-[0.16em] text-white/55">Available to draw</p>
          <p className="font-display text-[24px] font-bold leading-tight">{peso(available)}</p>
          <p className="text-[11px] text-white/70">Outstanding {peso(outstanding)}</p>
        </div>

        <div className="space-y-3.5 px-5 pb-5 pt-4">
          <FormField label="Approved credit limit" hint="The borrower can draw up to this amount, less what is still outstanding.">
            <input className={GCASH_INPUT} inputMode="decimal" value={value} onChange={(event) => setValue(event.target.value)} />
          </FormField>

          <div className="flex gap-1.5">
            {[1000, 3000, 5000, 10000].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setValue(String(preset))}
                className="flex-1 rounded-full bg-[#F1F6FC] px-2 py-2 text-[11.5px] font-semibold text-[#5B6B80]"
              >
                {peso(preset).replace(".00", "")}
              </button>
            ))}
          </div>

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
            {busy ? "Saving" : "Save credit limit"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}