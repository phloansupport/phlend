import { BadgeCheck, ScanFace, Wallet } from "lucide-react";

const STEPS = [
  {
    number: "01",
    icon: BadgeCheck,
    title: "Create your account",
    text: "Sign up with your email and mobile number, then confirm the 6-digit code we send you.",
  },
  {
    number: "02",
    icon: ScanFace,
    title: "Get your limit",
    text: "Tell us your income and obligations. PHLEND sets a limit you can genuinely afford each month.",
  },
  {
    number: "03",
    icon: Wallet,
    title: "Draw and repay",
    text: "Send funds to your e-wallet or bank, then repay in smaller amounts by QR Ph, GCash, Maya or transfer.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-24 bg-[#F4F8FD]">
      <div className="mx-auto w-full max-w-[1180px] px-5 py-20 sm:px-8 lg:py-24">
        <div className="max-w-[620px]">
          <p className="font-display text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#007DFE]">
            How it works
          </p>
          <h2 className="mt-4 font-display text-[30px] font-bold leading-[1.05] tracking-[-0.03em] text-[#0B1B33] sm:text-[40px]">
            Three steps from phone to funds
          </h2>
          <p className="mt-4 text-[14.5px] leading-relaxed text-[#5B6472]">
            Everything happens inside the app. No paperwork to print, no branch to visit, and no
            waiting days for an answer.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <article
                key={step.number}
                className="group relative overflow-hidden rounded-3xl border border-[#E6EDF6] bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#C9E2FF] hover:shadow-[0_22px_50px_rgba(0,60,140,0.10)]"
              >
                <div className="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full bg-[#F2F8FF] transition-colors group-hover:bg-[#E7F2FF]" />
                <div className="relative flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EAF4FF] text-[#007DFE]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-display text-[12px] font-semibold tracking-[0.16em] text-[#C3CEDA]">
                    {step.number}
                  </span>
                </div>
                <h3 className="relative mt-5 font-display text-[15px] font-bold tracking-tight text-[#0B1B33]">
                  {step.title}
                </h3>
                <p className="relative mt-2 text-[13px] leading-relaxed text-[#5B6472]">{step.text}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}