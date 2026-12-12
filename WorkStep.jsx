import { EMPLOYMENT, TENURE } from "@/lib/credit";
import { EMPLOYMENT_STATUS, JOB_TITLES, SOURCES } from "@/lib/applicationForm";
import { Chips, MoneyField, Section, TextField } from "@/components/borrower/apply/wizard/Field";
import PickerField from "@/components/borrower/apply/wizard/PickerField";
import DateField from "@/components/borrower/apply/wizard/DateField";

export default function WorkStep({ form, setField }) {
  return (
    <div className="space-y-3">
      <Section title="Source of funds" hint="PHLEND uses this to check your capacity to pay.">
        <Chips label="Where your money comes from" value={form.source_of_funds} onChange={(v) => setField("source_of_funds", v)} options={SOURCES} />
        <Chips label="Employment type" value={form.employment} onChange={(v) => setField("employment", v)} options={EMPLOYMENT} />
        <TextField
          label="Employer / business name"
          value={form.employer}
          onChange={(v) => setField("employer", v)}
          placeholder="ABC Trading Inc."
        />
        <TextField
          label="Office / business address"
          value={form.employer_address}
          onChange={(v) => setField("employer_address", v)}
          placeholder="Street, barangay, city"
        />
        <div className="grid grid-cols-2 gap-3">
          <TextField
            label="Office landline (optional)"
            inputMode="numeric"
            value={form.employer_landline}
            onChange={(v) => setField("employer_landline", v.replace(/[^0-9+]/g, "").slice(0, 15))}
            placeholder="(02) 8123 4567"
          />
          <DateField
            label="Date hired"
            value={form.date_hired}
            onChange={(v) => setField("date_hired", v)}
            placeholder="Select date"
            defaultYear={new Date().getFullYear()}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <PickerField
            label="Job title / position"
            value={form.job_title}
            onChange={(v) => setField("job_title", v)}
            options={JOB_TITLES}
            placeholder="Select or type"
            searchable
            allowCustom
          />
          <TextField label="Rank / level" value={form.rank} onChange={(v) => setField("rank", v)} placeholder="Rank and file" />
        </div>
        <TextField label="Department" value={form.department} onChange={(v) => setField("department", v)} placeholder="Operations" />
        <Chips
          label="Employment status"
          value={form.employment_status}
          onChange={(v) => setField("employment_status", v)}
          options={EMPLOYMENT_STATUS}
        />
        <Chips label="Length in this job" value={form.tenure} onChange={(v) => setField("tenure", v)} options={TENURE} />
        <TextField
          label="Previous employer"
          hint="Only if you have been in your current job for less than 2 years."
          value={form.previous_employer}
          onChange={(v) => setField("previous_employer", v)}
          placeholder="Company name"
        />
      </Section>

      <Section title="Income and obligations">
        <MoneyField label="Gross monthly income" value={form.monthly_income} onChange={(v) => setField("monthly_income", v)} />
        <div className="grid grid-cols-2 gap-3">
          <MoneyField label="Net take-home pay" value={form.net_income} onChange={(v) => setField("net_income", v)} />
          <MoneyField label="Allowances" value={form.allowances} onChange={(v) => setField("allowances", v)} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <MoneyField label="Other income" value={form.other_income} onChange={(v) => setField("other_income", v)} />
          <MoneyField label="Monthly household expenses" value={form.monthly_expenses} onChange={(v) => setField("monthly_expenses", v)} />
        </div>
        <MoneyField
          label="Existing loan / card amortization"
          hint="Credit cards, active loans and other monthly dues."
          value={form.other_obligations}
          onChange={(v) => setField("other_obligations", v)}
        />
      </Section>
    </div>
  );
}