import { useState } from "react";
import { Check, Copy, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { peso } from "@/lib/format";
import { zfCreateCollection } from "@/lib/server-fns";

const INPUT = "h-10 w-full rounded-md border border-[#E2E8F0] px-3 text-[13px] outline-none focus:border-[#0057E9]";

export default function GenerateQrDialog({ open, onOpenChange, services }) {
  const [serviceId, setServiceId] = useState(services[0]?.id ?? "");
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [txn, setTxn] = useState(null);
  const [copied, setCopied] = useState(false);

  const create = async () => {
    const value = Number(amount);
    if (!serviceId) return setError("Choose the service that receives this payment.");
    if (!Number.isFinite(value) || value <= 0) return setError("Enter the amount to collect.");

    setBusy(true);
    setError("");
    try {
      const result = await zfCreateCollection({
        data: { service_id: serviceId, amount: value, description: `QR collection for ${peso(value)}` },
      });
      setTxn(result);
    } catch (err) {
      setError(err?.message ?? "The collection QR could not be created.");
    } finally {
      setBusy(false);
    }
  };

  const copy = async () => {
    await navigator.clipboard.writeText(txn.checkout_url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const close = (next) => {
    if (!next) {
      setTxn(null);
      setAmount("");
      setError("");
    }
    onOpenChange(next);
  };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Generate a payment QR</DialogTitle>
        </DialogHeader>

        {txn ? (
          <div className="space-y-3">
            {txn.checkout_url ? (
              <div className="flex justify-center rounded-lg border border-[#E2E8F0] bg-white p-3">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(txn.checkout_url)}`}
                  alt="PayMongo checkout QR"
                  className="h-[200px] w-[200px]"
                />
              </div>
            ) : (
              <p className="rounded-md border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2 text-[12px] text-[#B45309]">
                The engine is in sandbox mode, so no checkout link was created.
              </p>
            )}
            <p className="text-center font-display text-[13px] text-[#0F172A]">{peso(txn.amount)}</p>
            <p className="break-all rounded-md bg-[#F8FAFC] px-2.5 py-2 font-display text-[11px] text-[#475569]">
              {txn.checkout_url || "No checkout link was created."}
            </p>
            {txn.checkout_url ? (
              <button
                type="button"
                onClick={copy}
                className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-[#E2E8F0] py-2 text-[12px] font-medium text-[#475569]"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Link copied" : "Copy checkout link"}
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => setTxn(null)}
              className="w-full rounded-md bg-[#0057E9] py-2.5 text-[13px] font-medium text-white"
            >
              Create another
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-[12px] text-[#64748B]">
              Creates a real PayMongo checkout link, so any bank or e-wallet app can scan it and pay the service.
            </p>
            <div>
              <label className="text-[11px] uppercase tracking-[0.12em] text-[#94A3B8]">Receiving service</label>
              <select className={INPUT} value={serviceId} onChange={(event) => setServiceId(event.target.value)}>
                <option value="">Select a service</option>
                {services.map((service) => (
                  <option key={service.id} value={service.id}>
                    {service.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[11px] uppercase tracking-[0.12em] text-[#94A3B8]">Amount (PHP)</label>
              <input
                className={`${INPUT} font-display`}
                inputMode="decimal"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                placeholder="0.00"
              />
            </div>
            {error ? (
              <p className="rounded-md border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-[12px] text-[#B91C1C]">
                {error}
              </p>
            ) : null}
            <button
              type="button"
              onClick={create}
              disabled={busy}
              className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#0057E9] py-2.5 text-[13px] font-medium text-white disabled:opacity-60"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {busy ? "Creating" : "Create QR"}
            </button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}