import { PURPOSES, RATE, TERMS } from "@/lib/credit";
import { Chip, Field } from "@/components/borrower/apply/parts";

export default function LoanTermsCard({ term, setTerm, purpose, setPurpose }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.05)]">
      <p className="text-[13px] font-semibold text-[#0F172A]">Loan details</p>
      <p className="mt-0.5 text-[11px] text-[#8A9099]">
        {RATE}% flat interest per month. Your limit adjusts with the term.
      </p>

      <div className="mt-4 space-y-4">
        <Field label="Payment term">
          <div className="flex flex-wrap gap-2">
            {TERMS.map((value) => (
              <Chip key={value} active={term === value} onClick={() => setTerm(value)}>
                {value} months
              </Chip>
            ))}
          </div>
        </Field>

        <Field label="Purpose">
          <div className="flex flex-wrap gap-2">
            {PURPOSES.map((value) => (
              <Chip key={value} active={purpose === value} onClick={() => setPurpose(value)}>
                {value}
              </Chip>
            ))}
          </div>
        </Field>
      </div>
    </div>
  );
}