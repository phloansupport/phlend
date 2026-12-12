import { peso } from "@/lib/format";
import { MIN_DISBURSE } from "@/lib/disburse";

export default function AmountStep({ available, amount, onAmount, onContinue, busy, error }) {
  const value = Number(amount || 0);
  const chips = [...new Set([MIN_DISBURSE, 1000, 1500, Math.floor(available)])].filter(
    (chip) => chip >= MIN_DISBURSE && chip <= available,
  );

  return (
    <div className="space-y-3">
      <div className="rounded-3xl bg-white p-5 shadow-[0_12px_30px_rgba(0,60,140,0.10)]">
        <div className="flex items-center justify-between">
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#8A9099]">
            Available to draw
          </p>
          <span className="rounded-full bg-[#EAF4FF] px-2 py-0.5 text-[10px] font-semibold text-[#0071E3]">
            Approved limit
          </span>
        </div>
        <p className="mt-1 font-display text-[27px] font-bold leading-none tracking-tight text-[#0F172A]">
          {peso(available)}
        </p>

        <p className="mt-5 text-[11.5px] font-semibold uppercase tracking-wide text-[#7C8697]">
          How much do you need?
        </p>
        <div className="mt-1.5 flex items-center gap-1.5 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFD] px-3.5 focus-within:border-[#007DFE] focus-within:bg-white">
          <span className="font-display text-[19px] font-semibold text-[#0F172A]">₱</span>
          <input
            value={amount}
            onChange={(event) => onAmount(event.target.value.replace(/[^0-9]/g, "").slice(0, 6))}
            inputMode="numeric"
            placeholder="0"
            aria-label="Amount to draw"
            className="h-14 w-full bg-transparent font-display text-[24px] font-bold tracking-tight text-[#0F172A] outline-none placeholder:text-[#C3CAD4]"
          />
        </div>

        {chips.length ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {chips.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => onAmount(String(chip))}
                className={`rounded-full px-3 py-1.5 text-[11.5px] font-semibold transition ${
                  value === chip
                    ? "bg-[#007DFE] text-white"
                    : "bg-[#F1F6FC] text-[#475569] hover:bg-[#E6F0FC]"
                }`}
              >
                {chip === Math.floor(available) ? `Max ${peso(chip)}` : peso(chip)}
              </button>
            ))}
          </div>
        ) : null}

        <p className="mt-3 text-[10.5px] leading-relaxed text-[#8A9099]">
          The smallest draw is {peso(MIN_DISBURSE)}. Charges are shown before you confirm.
        </p>
      </div>

      {error ? (
        <p className="rounded-2xl border border-[#F6D3CF] bg-[#FDECEA] px-3.5 py-2.5 text-[11.5px] leading-relaxed text-[#C43B33]">
          {error}
        </p>
      ) : null}

      <button
        type="button"
        onClick={onContinue}
        disabled={busy}
        className="h-12 w-full rounded-full bg-gradient-to-r from-[#0A87FF] to-[#0062D6] text-[14px] font-semibold text-white shadow-[0_10px_22px_rgba(0,110,230,0.28)] transition active:scale-[0.99] disabled:opacity-50"
      >
        {busy ? "Checking your limit" : "Continue"}
      </button>
    </div>
  );
}