import { Fingerprint, Scale, ShieldCheck } from "lucide-react";
import TrustBadges from "@/components/auth/TrustBadges";

const POINTS = [
  {
    icon: ShieldCheck,
    title: "Regulated lending",
    text: "PHLEND discloses its rate and terms before you sign, and reports to the regulators that supervise Philippine lending.",
  },
  {
    icon: Fingerprint,
    title: "Your identity stays yours",
    text: "ID and selfie checks run once during application. We never ask for your banking password or one-time codes.",
  },
  {
    icon: Scale,
    title: "Fair by default",
    text: "Limits are based on capacity to pay, not pressure. Miss a date and you get a reminder before a fee, never a surprise.",
  },
];

export default function SecuritySection() {
  return (
    <section id="security" className="scroll-mt-24 bg-[#05213F] text-white">
      <div className="mx-auto w-full max-w-[1180px] px-5 py-20 sm:px-8 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1fr)] lg:items-center lg:gap-16">
          <div>
            <p className="font-display text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#6FC0FF]">
              Security & trust
            </p>
            <h2 className="mt-4 font-display text-[30px] font-bold leading-[1.05] tracking-[-0.03em] sm:text-[40px]">
              Your money and your data, protected
            </h2>
            <p className="mt-4 max-w-[440px] text-[14.5px] leading-relaxed text-white/65">
              Every peso moves through a ledger you can see, and every application is checked against
              the same rules, whatever the amount.
            </p>

            <div className="mt-8 space-y-4">
              {POINTS.map((point) => {
                const Icon = point.icon;
                return (
                  <div key={point.title} className="flex gap-4 rounded-2xl border border-white/10 bg-white/5 p-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#007DFE]/20 text-[#8FD0FF]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-display text-[13.5px] font-semibold tracking-tight">{point.title}</p>
                      <p className="mt-1 text-[12.5px] leading-relaxed text-white/60">{point.text}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[32px] bg-white p-5 shadow-[0_30px_70px_rgba(0,20,50,0.35)] sm:p-7">
            <div className="pointer-events-none absolute -right-16 -top-20 h-52 w-52 rounded-full bg-[#EAF4FF]" />
            <div className="relative">
              <p className="font-display text-[10px] uppercase tracking-[0.18em] text-[#007DFE]">
                Licensed & supervised
              </p>
              <p className="mt-3 font-display text-[19px] font-bold leading-snug tracking-tight text-[#0B1B33]">
                A registered Philippine lending company
              </p>
              <p className="mt-2 text-[12.5px] leading-relaxed text-[#5B6472]">
                PHLEND operates under Philippine lending, anti-money-laundering and data privacy rules,
                and keeps borrower records encrypted at rest.
              </p>

              <TrustBadges
                className="mt-5"
                caption="PHLEND is a registered lending company. Deposits are insured by PDIC."
              />

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-[#F4F8FD] p-3.5">
                  <p className="font-display text-[20px] font-bold leading-none text-[#0B1B33]">256-bit</p>
                  <p className="mt-1 font-display text-[9.5px] uppercase tracking-[0.12em] text-[#8A94A6]">
                    Encryption
                  </p>
                </div>
                <div className="rounded-2xl bg-[#F4F8FD] p-3.5">
                  <p className="font-display text-[20px] font-bold leading-none text-[#0B1B33]">OTP</p>
                  <p className="mt-1 font-display text-[9.5px] uppercase tracking-[0.12em] text-[#8A94A6]">
                    Every sign-in
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}