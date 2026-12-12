import { ArrowRight } from "lucide-react";

export default function PayAmountCard({ recipient, amount, setAmount, onContinue, error }) {
  const clean = String(amount).replace(/[^0-9.]/g, "");
  const valid = Number(clean) > 0;

  return (
    <div className="rounded-3xl bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.05)]">
      <p className="text-[11px] uppercase tracking-[0.14em] text-[#8A9099]">Sending to</p>
      <p className="mt-1 truncate text-[14px] font-semibold text-[#0F172A]">{recipient}</p>

      <p className="mt-5 text-[11px] uppercase tracking-[0.14em] text-[#8A9099]">Amount</p>
      <div className="mt-1 flex items-center gap-2 border-b border-[#E2E8F0] pb-2">
        <span className="font-display text-[24px] font-bold text-[#0F172A]">₱</span>
        <input
          inputMode="decimal"
          value={amount}
          onChange={(event) => setAmount(event.target.value.replace(/[^0-9.]/g, ""))}
          placeholder="0.00"
          className="w-full bg-transparent font-display text-[24px] font-bold text-[#0F172A] outline-none placeholder:text-[#C4CAD2]"
        />
      </div>

      {error ? (
        <p className="mt-3 rounded-xl bg-[#FDECEA] px-3 py-2 text-[11px] leading-relaxed text-[#C43B33]">{error}</p>
      ) : null}

      <button
        type="button"
        onClick={onContinue}
        disabled={!valid}
        className="mt-5 flex w-full items-center justify-center gap-1.5 rounded-full bg-[#007DFE] py-3 text-[14px] font-semibold text-white disabled:opacity-50"
      >
        Continue <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}