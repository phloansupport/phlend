import { Section, TextField } from "@/components/borrower/apply/wizard/Field";

export default function ReferencesStep({ references, setReference }) {
  return (
    <div className="space-y-3">
      <Section title="Character references" hint="Two people who are not living with you and can vouch for you.">
        <p className="text-[11px] leading-relaxed text-[#8A9099]">
          A credit officer may call them to confirm your details. Relatives outside your household are fine.
        </p>
      </Section>

      {references.map((reference, index) => (
        <div key={index} className="rounded-2xl bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.05)]">
          <p className="text-[12px] font-semibold text-[#0F172A]">
            Reference {index + 1}
            {index < 2 ? <span className="ml-1 text-[#007DFE]">*</span> : null}
          </p>
          <div className="mt-3 space-y-3">
            <TextField label="Full name" value={reference.name} onChange={(v) => setReference(index, "name", v)} placeholder="Juan Dela Cruz" />
            <div className="grid grid-cols-2 gap-3">
              <TextField
                label="Relationship"
                value={reference.relationship}
                onChange={(v) => setReference(index, "relationship", v)}
                placeholder="Friend"
              />
              <TextField
                label="Mobile number"
                inputMode="numeric"
                value={reference.mobile}
                onChange={(v) => setReference(index, "mobile", v.replace(/[^0-9+]/g, "").slice(0, 13))}
                placeholder="09171234567"
              />
            </div>
            <TextField
              label="Address"
              value={reference.address}
              onChange={(v) => setReference(index, "address", v)}
              placeholder="Street, barangay, city"
            />
          </div>
        </div>
      ))}
    </div>
  );
}