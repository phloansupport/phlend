import { Clock3, Headphones, LockKeyhole, QrCode, ReceiptText, TrendingUp } from "lucide-react";

const FEATURES = [
  {
    icon: Clock3,
    title: "Decisions in minutes",
    text: "Your limit is set automatically from the details you give us, so there is no waiting for a callback.",
  },
  {
    icon: QrCode,
    title: "Pay by QR Ph",
    text: "Scan any QR Ph, GCash, Maya or bank code and repay straight from your PHLEND account.",
  },
  {
    icon: ReceiptText,
    title: "One clear price",
    text: "5% flat per month, shown up front. No processing fee, no surprise charges at payout.",
  },
  {
    icon: TrendingUp,
    title: "Grows with you",
    text: "Every repayment on time builds your record with us, opening the door to a bigger line later.",
  },
  {
    icon: LockKeyhole,
    title: "Protected by design",
    text: "One-time codes, liveness checks and encrypted records keep your identity and money safe.",
  },
  {
    icon: Headphones,
    title: "Real people",
    text: "Questions about a due date or a payout? Reach a human in the app, not a bot loop.",
  },
];

export default function FeatureGrid() {
  return (
    <section id="features" className="scroll-mt-24 bg-[#F4F8FD]">
      <div className="mx-auto w-full max-w-[1180px] px-5 py-20 sm:px-8 lg:py-24">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-[560px]">
            <p className="font-display text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#007DFE]">
              What you get
            </p>
            <h2 className="mt-4 font-display text-[30px] font-bold leading-[1.05] tracking-[-0.03em] text-[#0B1B33] sm:text-[40px]">
              Built for the way you actually borrow
            </h2>
          </div>
          <p className="max-w-[320px] text-[13.5px] leading-relaxed text-[#5B6472]">
            Small amounts, short terms and repayments that fit between paydays.
          </p>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <article
                key={feature.title}
                className="group rounded-3xl border border-[#E6EDF6] bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#C9E2FF] hover:shadow-[0_20px_46px_rgba(0,60,140,0.09)]"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EAF4FF] text-[#007DFE] transition-colors group-hover:bg-[#007DFE] group-hover:text-white">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-5 font-display text-[15px] font-bold tracking-tight text-[#0B1B33]">
                  {feature.title}
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-[#5B6472]">{feature.text}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}