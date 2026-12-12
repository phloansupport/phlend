import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, Copy } from "lucide-react";
import { useBorrowerAccount } from "@/hooks/useBorrowerAccount";
import { peso, shortDate } from "@/lib/format";

export const Route = createFileRoute("/app/pay")({
  head: () => ({ meta: [{ title: "Pay loan · PHLEND" }] }),
  component: PayPage,
});

const STEPS = [
  "Open GCash or your bank app and choose Send Money.",
  "Send the amount due to the collection account given by your loan officer.",
  "Put your loan reference in the message, then keep the receipt.",
];

function PayPage() {
  const { data } = useBorrowerAccount();
  const [copied, setCopied] = useState(false);
  const loan = (data.loans ?? []).find((row) => row.status === "active");
  const amount = loan ? Math.min(Number(loan.monthly_payment || 0), Number(loan.balance || 0)) : 0;

  const copy = async () => {
    await navigator.clipboard.writeText(loan.reference);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div>
      <header className="rounded-b-[28px] bg-gradient-to-b from-[#1E90FF] to-[#0067D6] px-5 pb-10 pt-6 text-white">
        <p className="text-[11px] uppercase tracking-[0.16em] text-white/70">PHLEND</p>
        <h1 className="mt-1 text-[20px] font-semibold">Pay your loan</h1>
        <p className="mt-1 text-[12px] text-white/80">Settle your monthly due in a few steps.</p>
      </header>

      {loan ? (
        <div className="-mt-6 space-y-4 px-4">
          <div className="rounded-2xl bg-white p-5 shadow-[0_12px_30px_rgba(0,60,140,0.10)]">
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#8A9099]">Amount due</p>
            <p className="mt-1 font-display text-[30px] font-bold tracking-tight text-[#0F172A]">{peso(amount)}</p>
            <p className="mt-1 text-[12px] text-[#8A9099]">
              Due {shortDate(loan.due_date)} · balance {peso(loan.balance)}
            </p>

            <div className="mt-4 flex items-center justify-between rounded-xl bg-[#F5F9FF] px-3 py-2.5">
              <div>
                <p className="text-[10px] uppercase tracking-[0.12em] text-[#8A9099]">Your reference</p>
                <p className="font-display text-[13px] font-semibold text-[#0F172A]">{loan.reference}</p>
              </div>
              <button
                type="button"
                onClick={copy}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#007DFE] shadow-sm"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.05)]">
            <h2 className="text-[13px] font-semibold">How to pay</h2>
            <ol className="mt-3 space-y-3">
              {STEPS.map((step, index) => (
                <li key={step} className="flex gap-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EAF2FF] text-[11px] font-semibold text-[#007DFE]">
                    {index + 1}
                  </span>
                  <p className="text-[12px] leading-relaxed text-[#475569]">{step}</p>
                </li>
              ))}
            </ol>
            <p className="mt-3 rounded-xl bg-[#FFF6E5] px-3 py-2 text-[11px] leading-relaxed text-[#B26B00]">
              Payments are posted to your loan within 1 business day after your receipt is confirmed.
            </p>
          </div>
        </div>
      ) : (
        <div className="-mt-6 px-4">
          <div className="rounded-2xl bg-white p-6 text-center shadow-[0_12px_30px_rgba(0,60,140,0.10)]">
            <p className="text-[15px] font-semibold text-[#0F172A]">You are all paid up</p>
            <p className="mt-1 text-[12px] text-[#8A9099]">There is no active loan to pay right now.</p>
          </div>
        </div>
      )}
    </div>
  );
}