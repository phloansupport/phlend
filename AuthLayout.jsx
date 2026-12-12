import { BadgeCheck, Quote, ShieldCheck } from "lucide-react";
import Logo from "@/components/zf/Logo";
import TrustBadges from "@/components/auth/TrustBadges";

const POINTS = [
  "Approved in minutes, no payslips",
  "Repay by QR Ph, GCash, Maya or bank",
  "Regulated rates, zero hidden fees",
];

/**
 * Full-screen auth shell. Desktop: a navy brand panel beside a white form card.
 * Mobile: a blue banner carrying the page title, with the card overlapping it.
 */
export function AuthLayout({ icon: Icon, title, subtitle, footer, children }) {
  return (
    <div className="min-h-screen bg-[#F4F8FD] lg:grid lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1fr)]">
      <aside className="relative hidden overflow-hidden bg-[#05213F] px-12 py-12 lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#007DFE]/35 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -right-20 h-80 w-80 rounded-full bg-[#38AEFF]/20 blur-3xl" />

        <div className="relative">
          <Logo tone="dark" className="h-10 w-10" />
        </div>

        <div className="relative max-w-[400px]">
          <p className="font-display text-[10px] font-semibold uppercase tracking-[0.2em] text-[#6FC0FF]">
            PHLEND · digital credit
          </p>
          <h2 className="mt-4 font-display text-[36px] font-bold leading-[1.03] tracking-[-0.035em] text-white">
            Credit that moves with you.
          </h2>
          <p className="mt-4 text-[13.5px] leading-relaxed text-white/60">
            A credit line for everyday needs, drawn in minutes and repaid from your phone.
          </p>

          <ul className="mt-8 space-y-3">
            {POINTS.map((point) => (
              <li key={point} className="flex items-center gap-3 text-[13px] text-white/80">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#007DFE]/25 text-[#8FD0FF]">
                  <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                {point}
              </li>
            ))}
          </ul>

          <figure className="mt-9 rounded-2xl border border-white/12 bg-white/5 p-4">
            <Quote className="h-4 w-4 text-[#6FC0FF]" aria-hidden="true" />
            <blockquote className="mt-2 text-[12.5px] leading-relaxed text-white/75">
              “PHLEND gave me a ₱1,500 credit line in minutes. No branch visit, no payslip, and I repay
              it straight from my phone.”
            </blockquote>
            <figcaption className="mt-3 flex items-center gap-2 font-display text-[10px] uppercase tracking-[0.12em] text-white/45">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> Maricel S. · Quezon City
            </figcaption>
          </figure>
        </div>

        <TrustBadges
          className="relative"
          tone="dark"
          caption="PHLEND is a registered lending company. Deposits are insured by PDIC."
        />
      </aside>

      <main className="relative flex min-h-screen flex-col">
        <div className="relative overflow-hidden bg-gradient-to-br from-[#38AEFF] via-[#007DFE] to-[#0050B8] px-5 pb-16 pt-6 text-white lg:hidden">
          <div className="pointer-events-none absolute -right-16 -top-20 h-52 w-52 rounded-full bg-white/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-14 h-48 w-48 rounded-full bg-[#9BD8FF]/25 blur-3xl" />
          <div className="relative mx-auto w-full max-w-[440px]">
            <Logo tone="dark" className="h-9 w-9" />
            <div className="mt-6 flex items-center gap-3">
              {Icon ? (
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-inset ring-white/30">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
              ) : null}
              <div>
                <h1 className="font-display text-[21px] font-bold leading-tight tracking-tight">{title}</h1>
                {subtitle ? <p className="mt-1 text-[12px] leading-relaxed text-white/80">{subtitle}</p> : null}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-1 justify-center px-4 pb-10 lg:items-center lg:px-10 lg:py-12">
          <div className="w-full max-w-[440px] lg:-mt-0 -mt-10">
            <div className="rounded-[28px] bg-white p-6 shadow-[0_24px_60px_rgba(0,50,120,0.14)] ring-1 ring-[#E6EDF6] lg:p-8">
              <div className="hidden lg:block">
                {Icon ? (
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EAF4FF] text-[#007DFE]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                ) : null}
                <h1 className="mt-4 font-display text-[23px] font-bold leading-tight tracking-[-0.02em] text-[#0B1B33]">
                  {title}
                </h1>
                {subtitle ? <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#5B6472]">{subtitle}</p> : null}
              </div>

              <div className="lg:mt-5">{children}</div>
            </div>

            {footer ? <div className="mt-5 text-center text-[12px] text-[#8A9099]">{footer}</div> : null}
          </div>
        </div>
      </main>
    </div>
  );
}