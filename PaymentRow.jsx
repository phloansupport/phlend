import { ArrowUpRight } from "lucide-react";
import { clockTime, peso, shortDate } from "@/lib/format";

const METHOD_LABEL = { cash: "Cash", gcash: "GCash", bank_transfer: "Bank transfer" };

export default function PaymentRow({ payment }) {
  return (
    <div className="flex items-center justify-between gap-3 py-3">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EAF2FF] text-[#007DFE]">
          <ArrowUpRight className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-[12.5px] font-semibold text-[#0F172A]">Loan payment</p>
          <p className="truncate text-[10.5px] text-[#8A9099]">
            {METHOD_LABEL[payment.method] ?? payment.method} · {shortDate(payment.paid_at)} {clockTime(payment.paid_at)}
          </p>
        </div>
      </div>
      <div className="shrink-0 text-right">
        <p className="font-display text-[12.5px] font-semibold text-[#0F172A]">-{peso(payment.amount)}</p>
        <p className="text-[10px] text-[#8A9099]">Completed</p>
      </div>
    </div>
  );
}