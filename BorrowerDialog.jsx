import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { phCreateBorrower } from "@/lib/loan-fns";

const FIELD = "h-10 w-full rounded-md border border-[#E2E8F0] px-3 text-[13px] outline-none focus:border-[#007DFE]";
const EMPTY = { full_name: "", phone: "", email: "", address: "", id_number: "", notes: "" };

export default function BorrowerDialog({ open, onOpenChange, onSaved }) {
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const save = async () => {
    if (form.full_name.trim().length < 2) return setError("Enter the borrower's full name.");
    setBusy(true);
    setError("");
    try {
      const created = await phCreateBorrower({ data: form });
      setForm(EMPTY);
      onOpenChange(false);
      onSaved?.(created);
    } catch (err) {
      setError(err?.message ?? "The borrower could not be saved.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[420px]">
        <DialogHeader>
          <DialogTitle>New borrower</DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          <div>
            <label className="text-[11px] uppercase tracking-[0.12em] text-[#94A3B8]">Full name</label>
            <input className={FIELD} value={form.full_name} onChange={set("full_name")} placeholder="Juan Dela Cruz" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] uppercase tracking-[0.12em] text-[#94A3B8]">Mobile</label>
              <input className={FIELD} value={form.phone} onChange={set("phone")} placeholder="0917 000 0000" />
            </div>
            <div>
              <label className="text-[11px] uppercase tracking-[0.12em] text-[#94A3B8]">ID number</label>
              <input className={FIELD} value={form.id_number} onChange={set("id_number")} placeholder="Optional" />
            </div>
          </div>
          <div>
            <label className="text-[11px] uppercase tracking-[0.12em] text-[#94A3B8]">Email</label>
            <input className={FIELD} value={form.email} onChange={set("email")} placeholder="Optional" />
          </div>
          <div>
            <label className="text-[11px] uppercase tracking-[0.12em] text-[#94A3B8]">Address</label>
            <input className={FIELD} value={form.address} onChange={set("address")} placeholder="Optional" />
          </div>
          <div>
            <label className="text-[11px] uppercase tracking-[0.12em] text-[#94A3B8]">Notes</label>
            <textarea
              className="min-h-[64px] w-full rounded-md border border-[#E2E8F0] px-3 py-2 text-[13px] outline-none focus:border-[#007DFE]"
              value={form.notes}
              onChange={set("notes")}
              placeholder="Optional"
            />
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
            {busy ? "Saving" : "Save borrower"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}