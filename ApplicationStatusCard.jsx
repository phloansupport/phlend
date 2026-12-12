import { Clock3 } from "lucide-react";
import { peso, shortDate } from "@/lib/format";

export default function ApplicationStatusCard({ application }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-[0_12px_30px_rgba(0,60,140,0.12)]">
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FFF6E5] text-[#B26B00]">
          <Clock3 className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[13px] font-semibold text-[#0F172A]">Application under review</p>
          <p className="text-[11px] text-[#8A9099]">Sent {shortDate(application.submitted_at)}</p>
        </div>
      </div>

      <p className="mt-3 font-display text-[24px] font-bold tracking-tight text-[#0F172A]">
        {peso(application.amount)}
      </p>
      <p className="text-[11px] text-[#8A9099]">
        {application.term_months} months · {peso(application.monthly_payment)} monthly
      </p>

      <p className="mt-3 rounded-xl bg-[#F5F9FF] px-3 py-2 text-[11px] leading-relaxed text-[#5B6472]">
        Please wait 1 to 3 days for approval. A credit officer is reviewing your details by hand, and your
        limit appears here once approved.
      </p>
    </div>
  );
}