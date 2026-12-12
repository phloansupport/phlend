import { MoneyField, Section, TextField } from "@/components/borrower/apply/wizard/Field";
import DateField from "@/components/borrower/apply/wizard/DateField";

export default function CoMakerStep({ form, setField }) {
  return (
    <div className="space-y-3">
      <Section
        title="Co-maker / co-borrower"
        hint="Optional. Adding one can help your application, and they share responsibility for the loan."
      >
        <TextField label="Full name" value={form.comaker_name} onChange={(v) => setField("comaker_name", v)} placeholder="Maria Dela Cruz" />
        <div className="grid grid-cols-2 gap-3">
          <DateField
            label="Birth date"
            value={form.comaker_birth_date}
            onChange={(v) => setField("comaker_birth_date", v)}
            placeholder="Select date"
            defaultYear={1990}
          />
          <TextField
            label="Mobile number"
            inputMode="numeric"
            value={form.comaker_mobile}
            onChange={(v) => setField("comaker_mobile", v.replace(/[^0-9+]/g, "").slice(0, 13))}
            placeholder="09171234567"
          />
        </div>
        <TextField label="TIN / SSS number" value={form.comaker_tin} onChange={(v) => setField("comaker_tin", v)} placeholder="Optional" />
      </Section>

      <Section title="Co-maker's work">
        <TextField
          label="Employer / business name"
          value={form.comaker_employer}
          onChange={(v) => setField("comaker_employer", v)}
          placeholder="Company name"
        />
        <TextField
          label="Office / business address"
          value={form.comaker_address}
          onChange={(v) => setField("comaker_address", v)}
          placeholder="Street, barangay, city"
        />
        <div className="grid grid-cols-2 gap-3">
          <TextField label="Job title" value={form.comaker_job_title} onChange={(v) => setField("comaker_job_title", v)} placeholder="Position" />
          <MoneyField label="Monthly income" value={form.comaker_income} onChange={(v) => setField("comaker_income", v)} />
        </div>
      </Section>
    </div>
  );
}