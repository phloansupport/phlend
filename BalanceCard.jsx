import { Link } from "@tanstack/react-router";
import { peso, shortDate } from "@/lib/format";

export default function BalanceCard({ primary, outstanding }) {
  const paid = Number(primary?.amount_paid || 0);
  const total = Number(primary?.total_payable || 0);
  const progress = total ? Math.min(100, Math.round((paid / total) * 100)) : 0;
  const nextDue = primary && primary.status === "active" ? Number(primary.monthly_payment || 0) : 0;

  return (
    <div className="rounded-2xl bg-white p-5 shadow-[0_12px_30px_rgba(0,60,140,0.12)]">
      <p className="text-[11px] uppercase tracking-[0.14em] text-[#8A9099]">Outstanding balance</p>
      <p className="mt-1 font-display text-[30px] font-bold tracking-tight text-[#0F172A]">{peso(outstanding)}</p>

      {primary ? (
        <>
          <div className="mt-3 flex items-center justify-between text-[11px] text-[#8A9099]">
            <span>
              {peso(paid)} paid of {peso(total)}
            </span>
            <span>{progress}%</span>
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#EEF2F7]">
            <div className="h-full rounded-full bg-[#007DFE]" style={{ width: `${progress}%` }} />
          </div>

          {primary.status === "active" ? (
            <div className="mt-4 flex items-center justify-between rounded-xl bg-[#F5F9FF] px-3 py-2.5">
              <div>
                <p className="text-[10px] uppercase tracking-[0.12em] text-[#8A9099]">Next due</p>
                <p className="text-[13px] font-semibold text-[#0F172A]">
                  {peso(nextDue)} · {shortDate(primary.due_date)}
                </p>
              </div>
              <Link
                to="/app/loans/$loanId"
                params={{ loanId: primary.id }}
                className="text-[12px] font-semibold text-[#007DFE]"
              >
                View
              </Link>
            </div>
          ) : null}
        </>
      ) : (
        <p className="mt-2 text-[12px] text-[#8A9099]">You have no active loan.</p>
      )}
    </div>
  );
}