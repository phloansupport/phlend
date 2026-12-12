import { Quote, Star } from "lucide-react";
import { Image } from "@/components/ui/image";

const ENDORSER = {
  name: "Maricel Santos",
  role: "Sari-sari store owner · Quezon City",
  photo:
    "https://media.base44.com/images/public/6b14d0da0fbc5678fdb8771c/c6a777f2c348615ea4f687723d7e8d38_generated_image.png",
  quote:
    "PHLEND gave me a ₱1,500 credit line in minutes. No branch visit, no payslip, and I repay it straight from my phone.",
};

export default function EndorserCard() {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-white p-4 shadow-[0_16px_38px_rgba(0,60,140,0.16)] ring-1 ring-[#E6EDF6]">
      <div className="pointer-events-none absolute -right-10 -top-12 h-28 w-28 rounded-full bg-[#EAF4FF]" />

      <div className="relative flex items-center gap-3">
        <span className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl ring-2 ring-white shadow-[0_8px_18px_rgba(0,60,140,0.18)]">
          <Image
            src={ENDORSER.photo}
            alt={ENDORSER.name}
            className="h-full w-full"
            fittingType="fill"
            focalPointY={0.35}
          />
        </span>
        <div className="min-w-0">
          <p className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#0071E3]">
            Endorsed by a borrower
          </p>
          <p className="mt-0.5 truncate text-[13.5px] font-semibold text-[#0F172A]">{ENDORSER.name}</p>
          <p className="truncate text-[10.5px] text-[#8A9099]">{ENDORSER.role}</p>
          <div className="mt-1 flex items-center gap-0.5">
            {[0, 1, 2, 3, 4].map((index) => (
              <Star key={index} className="h-3 w-3 fill-[#FFC533] text-[#FFC533]" />
            ))}
          </div>
        </div>
      </div>

      <div className="relative mt-3 rounded-2xl bg-[#F5F9FF] px-3.5 py-3">
        <Quote className="h-3.5 w-3.5 text-[#9CC6FF]" />
        <p className="mt-1 text-[11.5px] leading-relaxed text-[#5B6472]">{ENDORSER.quote}</p>
      </div>
    </div>
  );
}