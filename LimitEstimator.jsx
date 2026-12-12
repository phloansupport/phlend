import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Info, TrendingUp } from "lucide-react";
import { EMPLOYMENT, TENURE, TERMS, creditLimit, quote } from "@/lib/credit";
import { returnToSearch, safeReturnTo } from "@/lib/authReturnTo";

const peso = (value) =>
  `₱${Number(value).toLocaleString("en-PH", { maximumFractionDigits: 2 })}`;

const fieldClass =
  "h-12 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFD] px-3.5 text-[14px] font-medium text-[#0B1B33] outline-none transition-colors placeholder:text-[#B4BAC3] focus:border-[#007DFE] focus:bg-white focus:ring-4 focus:ring-[#007DFE]/12";
const labelClass =
  "mb-1.5 block font-display text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7C8697]";

export default function LimitEstimator() {
  const returnTo = safeReturnTo();
  const [income, setIncome] = useState("25000");
  const [obligations, setObligations] = useState("3000");
  const [employment, setEmployment] = useState("Employed");
  const [tenure, setTenure] = useState("1-2 years");
  const [term, setTerm] = useState(6);

  const result = useMemo(
    () =>
      creditLimit({
        monthly_income: Number(income) || 0,
        other_obligations: Number(obligations) || 0,
        employment,
        tenure,
        term_months: term,
      }),
    [income, obligations, employment, tenure, term],
  );

  const plan = result.eligible ? result.quote || quote(result.limit, term) : null;

  return (
    <section id="limit" className="scroll-mt-24 bg-white">
      <div className="mx-auto w-full max-w-[1180px] px-5 py-20 sm:px-8 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.92fr)] lg:items-center lg:gap-16">
          <div>
            <p className="font-display text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#007DFE]">
              Limit check
            </p>
            <h2 className="mt-4 font-display text-[30px] font-bold leading-[1.05] tracking-[-0.03em] text-[#0B1B33] sm:text-[40px]">
              See your limit before you apply
            </h2>
            <p className="mt-4 max-w-[460px] text-[14.5px] leading-relaxed text-[#5B6472]">
              PHLEND works out a limit from what you can safely repay each month, not from what you
              ask for. Move the numbers and watch it update.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="limit-income" className={labelClass}>
                  Monthly income
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-display text-[14px] text-[#8A94A6]">
                    ₱
                  </span>
                  <input
                    id="limit-income"
                    inputMode="numeric"
                    value={income}
                    onChange={(event) => setIncome(event.target.value.replace(/[^0-9]/g, "").slice(0, 7))}
                    className={`${fieldClass} pl-7`}
                    placeholder="25000"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="limit-obligations" className={labelClass}>
                  Monthly obligations
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-display text-[14px] text-[#8A94A6]">
                    ₱
                  </span>
                  <input
                    id="limit-obligations"
                    inputMode="numeric"
                    value={obligations}
                    onChange={(event) =>
                      setObligations(event.target.value.replace(/[^0-9]/g, "").slice(0, 7))
                    }
                    className={`${fieldClass} pl-7`}
                    placeholder="0"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="limit-employment" className={labelClass}>
                  Work
                </label>
                <select
                  id="limit-employment"
                  value={employment}
                  onChange={(event) => setEmployment(event.target.value)}
                  className={fieldClass}
                >
                  {EMPLOYMENT.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="limit-tenure" className={labelClass}>
                  Time in work
                </label>
                <select
                  id="limit-tenure"
                  value={tenure}
                  onChange={(event) => setTenure(event.target.value)}
                  className={fieldClass}
                >
                  {TENURE.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-6">
              <p className={labelClass}>Repay over</p>
              <div className="inline-flex rounded-full border border-[#E2E8F0] bg-[#F8FAFD] p-1">
                {TERMS.map((months) => (
                  <button
                    key={months}
                    type="button"
                    onClick={() => setTerm(months)}
                    aria-pressed={term === months}
                    className={`rounded-full px-4 py-2 font-display text-[11px] font-semibold uppercase tracking-[0.1em] transition-colors ${
                      term === months ? "bg-[#007DFE] text-white" : "text-[#5B6472] hover:text-[#0B1B33]"
                    }`}
                  >
                    {months}m
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[32px] bg-[#05213F] p-7 text-white shadow-[0_28px_60px_rgba(0,40,100,0.28)] sm:p-9">
            <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[#007DFE]/40 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-[#38AEFF]/25 blur-3xl" />

            <div className="relative">
              <div className="flex items-center justify-between">
                <p className="font-display text-[10px] uppercase tracking-[0.18em] text-white/55">
                  Indicative limit
                </p>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 font-display text-[9.5px] uppercase tracking-[0.12em] text-[#9FD3FF]">
                  <TrendingUp className="h-3 w-3" aria-hidden="true" /> Live
                </span>
              </div>

              <p className="mt-3 font-display text-[44px] font-bold leading-none tracking-[-0.03em] sm:text-[52px]">
                {result.eligible ? peso(result.limit) : "—"}
              </p>

              {result.eligible && plan ? (
                <>
                  <div className="mt-6 grid grid-cols-2 gap-4 border-t border-white/12 pt-5">
                    <div>
                      <p className="font-display text-[9.5px] uppercase tracking-[0.14em] text-white/50">
                        Monthly for {term} months
                      </p>
                      <p className="mt-1 font-display text-[18px] font-semibold">{peso(plan.monthly)}</p>
                    </div>
                    <div>
                      <p className="font-display text-[9.5px] uppercase tracking-[0.14em] text-white/50">
                        Total to repay
                      </p>
                      <p className="mt-1 font-display text-[18px] font-semibold">{peso(plan.total)}</p>
                    </div>
                  </div>
                  <p className="mt-4 text-[11.5px] leading-relaxed text-white/55">
                    Includes {peso(plan.interest)} interest at 5% flat per month. No processing fee.
                  </p>
                </>
              ) : (
                <p className="mt-4 rounded-2xl bg-white/8 px-4 py-3 text-[12.5px] leading-relaxed text-[#FFD9A8]">
                  {result.reason || "Add your income to see an indicative limit."}
                </p>
              )}

              <Link
                to="/register"
                search={returnToSearch(returnTo)}
                className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-white font-display text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#05213F] transition-colors hover:bg-[#007DFE] hover:text-white"
              >
                {result.eligible ? `Apply for ${peso(result.limit)}` : "Apply and find out"}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <p className="mt-3 flex items-start gap-1.5 text-[10.5px] leading-relaxed text-white/45">
                <Info className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                Indicative only. Your final limit is confirmed after verification, and new borrowers
                start at up to ₱1,500.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}