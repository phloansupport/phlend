import { Quote, Star } from "lucide-react";
import { Image } from "@/components/ui/image";

const PHOTO =
  "https://media.base44.com/images/public/6b14d0da0fbc5678fdb8771c/c6a777f2c348615ea4f687723d7e8d38_generated_image.png";

export default function TestimonialSection() {
  return (
    <section className="bg-white">
      <div className="mx-auto w-full max-w-[1180px] px-5 py-20 sm:px-8 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center lg:gap-16">
          <figure className="relative overflow-hidden rounded-[32px] border border-[#E6EDF6] bg-[#F7FAFF] p-7 sm:p-10">
            <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#E4F1FF]" />
            <Quote className="relative h-7 w-7 text-[#9CC6FF]" aria-hidden="true" />
            <blockquote className="relative mt-4 font-display text-[21px] font-medium leading-[1.45] tracking-[-0.02em] text-[#0B1B33] sm:text-[26px]">
              “PHLEND gave me a ₱1,500 credit line in minutes. No branch visit, no payslip, and I repay
              it straight from my phone.”
            </blockquote>
            <figcaption className="relative mt-7 flex items-center gap-3.5">
              <span className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl ring-2 ring-white">
                <Image src={PHOTO} alt="Maricel Santos" className="h-full w-full" fittingType="fill" focalPointY={0.35} />
              </span>
              <div>
                <p className="font-display text-[13.5px] font-bold tracking-tight text-[#0B1B33]">
                  Maricel Santos
                </p>
                <p className="text-[11.5px] text-[#8A94A6]">Sari-sari store owner · Quezon City</p>
                <div className="mt-1 flex items-center gap-0.5" aria-label="5 out of 5 stars">
                  {[0, 1, 2, 3, 4].map((index) => (
                    <Star key={index} className="h-3 w-3 fill-[#FFC533] text-[#FFC533]" aria-hidden="true" />
                  ))}
                </div>
              </div>
            </figcaption>
          </figure>

          <div className="space-y-4">
            <p className="font-display text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#007DFE]">
              Borrowers like you
            </p>
            <h2 className="font-display text-[26px] font-bold leading-[1.1] tracking-[-0.03em] text-[#0B1B33] sm:text-[32px]">
              Small loans that keep the day moving
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-[#E6EDF6] bg-white p-4">
                <p className="font-display text-[24px] font-bold leading-none text-[#0B1B33]">3 min</p>
                <p className="mt-1.5 text-[11px] leading-snug text-[#8A94A6]">
                  From sign-up to an approved limit
                </p>
              </div>
              <div className="rounded-2xl border border-[#E6EDF6] bg-white p-4">
                <p className="font-display text-[24px] font-bold leading-none text-[#0B1B33]">0</p>
                <p className="mt-1.5 text-[11px] leading-snug text-[#8A94A6]">
                  Branch visits or printed forms
                </p>
              </div>
            </div>
            <p className="text-[12.5px] leading-relaxed text-[#5B6472]">
              PHLEND serves store owners, riders, freelancers and salaried workers across the
              Philippines. Borrow what you need, repay on your own schedule.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}