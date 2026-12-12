import { CheckCircle2, Loader2, Plus } from "lucide-react";
import { peso } from "@/lib/format";

const QUICK = [500, 1000, 2000, 5000];

const mask = (value) => {
  const v = String(value || "");
  return v.length > 4 ? `${v.slice(0, 4)}•••${v.slice(-4)}` : v;
};

const initials = (name) => String(name || "?").trim().slice(0, 1).toUpperCase();

export default function DepositAmountForm({
  services,
  serviceId,
  onServiceChange,
  amount,
  onAmountChange,
  onSubmit,
  busy,
  error,
  locked,
}) {
  const value = Number(amount) || 0;
  const selected = services.find((service) => service.id === serviceId) ?? null;
  const ready = Boolean(selected?.deposit_account_number);

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-[#0A84FF] via-[#0072F0] to-[#0053C8] px-5 pb-6 pt-5 text-white shadow-[0_18px_36px_-18px_rgba(0,114,240,0.85)]">
        <span className="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full bg-white/10" />
        <span className="pointer-events-none absolute -bottom-14 -left-10 h-28 w-28 rounded-full bg-white/10" />

        <div className="relative flex items-center justify-between">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/75">Cash in</p>
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15">
            <Plus className="h-4 w-4" />
          </span>
        </div>

        <div className="relative mt-4 flex items-end gap-1">
          <span className="pb-1.5 text-[22px] font-semibold leading-none">₱</span>
          <input
            inputMode="decimal"
            value={amount}
            onChange={(event) => onAmountChange(event.target.value)}
            placeholder="0.00"
            className="w-full min-w-0 bg-transparent text-[34px] font-bold leading-none tracking-tight text-white outline-none placeholder:text-white/40"
          />
        </div>

        <p className="relative mt-2 text-[11.5px] text-white/75">
          {locked && selected
            ? `Goes straight to your ${selected.name} account`
            : "Enter the amount you want to deposit"}
        </p>
      </div>

      <div className="rounded-3xl border border-[#E8EFFA] bg-white p-4 shadow-[0_12px_30px_-26px_rgba(15,23,42,0.6)]">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#94A3B8]">Credit to</p>

        {locked && selected ? (
          <div className="mt-2 flex items-center gap-3 rounded-2xl bg-[#F3F8FF] px-3 py-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0A84FF] text-[13px] font-bold text-white">
              {initials(selected.name)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-[#0F172A]">{selected.name}</p>
              <p className="truncate font-display text-[11px] text-[#64748B]">
                {ready ? mask(selected.deposit_account_number) : "No account set"}
              </p>
            </div>
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0A84FF]" />
          </div>
        ) : (
          <div className="mt-2 grid grid-cols-2 gap-2">
            {services.map((service) => {
              const active = service.id === serviceId;
              const hasAccount = Boolean(service.deposit_account_number);
              return (
                <button
                  key={service.id}
                  type="button"
                  onClick={() => onServiceChange(service.id)}
                  className={`rounded-2xl border px-3 py-2.5 text-left transition ${
                    active
                      ? "border-[#0A84FF] bg-[#F3F8FF]"
                      : "border-[#E8EFFA] bg-white hover:border-[#BFD8FB]"
                  }`}
                >
                  <p className="text-[12.5px] font-semibold text-[#0F172A]">{service.name}</p>
                  <p className="mt-0.5 font-display text-[10px] uppercase tracking-[0.08em] text-[#94A3B8]">
                    {service.code}
                  </p>
                  <p
                    className={`mt-1.5 truncate font-display text-[11px] ${
                      hasAccount ? "text-[#475569]" : "text-[#B45309]"
                    }`}
                  >
                    {hasAccount ? mask(service.deposit_account_number) : "No account set"}
                  </p>
                </button>
              );
            })}
          </div>
        )}

        <div className="mt-3 flex flex-wrap gap-1.5">
          {QUICK.map((quick) => (
            <button
              key={quick}
              type="button"
              onClick={() => onAmountChange(String(quick))}
              className={`rounded-full px-3 py-1.5 font-display text-[11.5px] font-medium transition ${
                value === quick
                  ? "bg-[#0A84FF] text-white"
                  : "bg-[#F3F8FF] text-[#0A84FF] hover:bg-[#E4EFFE]"
              }`}
            >
              {peso(quick).replace(".00", "")}
            </button>
          ))}
        </div>

        {selected ? (
          <p className="mt-3 text-[11.5px] leading-relaxed text-[#64748B]">
            {ready ? (
              <>
                Send <span className="font-semibold text-[#0F172A]">{peso(value)}</span> to{" "}
                {selected.deposit_institution || selected.name}. The payment code is shown next.
              </>
            ) : (
              <>{selected.name} has no receiving account yet. Add one in Services before taking deposits.</>
            )}
          </p>
        ) : null}

        {error ? (
          <p className="mt-3 rounded-2xl bg-[#FEF2F2] px-3 py-2 text-[12px] text-[#B91C1C]">{error}</p>
        ) : null}
      </div>

      <button
        type="button"
        onClick={onSubmit}
        disabled={busy}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0A84FF] py-3.5 text-[14px] font-semibold text-white shadow-[0_12px_24px_-14px_rgba(10,132,255,0.9)] disabled:opacity-60"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {busy ? "Opening the deposit" : value > 0 ? `Continue with ${peso(value)}` : "Continue"}
      </button>

      <p className="pb-2 text-center text-[11px] text-[#94A3B8]">
        10 minutes to pay. The deposit closes on its own after that.
      </p>
    </div>
  );
}