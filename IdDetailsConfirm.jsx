import { useState } from "react";
import { ChevronLeft, ShieldCheck } from "lucide-react";
import { Section, TextField } from "@/components/borrower/apply/wizard/Field";
import DateField from "@/components/borrower/apply/wizard/DateField";
import { idTypeLabel } from "@/lib/kyc";

const has = (value) => String(value ?? "").trim().length > 0;

export default function IdDetailsConfirm({ form, setField, onBack, onConfirm }) {
  const [error, setError] = useState("");

  const submit = () => {
    if (!has(form.id_number)) return setError("Enter the ID number printed on your card.");
    if (!has(form.first_name) || !has(form.last_name)) return setError("Enter the name printed on your ID.");
    if (!has(form.birth_date)) return setError("Enter the date of birth printed on your ID.");
    setError("");
    onConfirm();
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 px-1">
        <button
          type="button"
          onClick={onBack}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#5B6472] shadow-[0_2px_8px_rgba(15,23,42,0.08)]"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <p className="text-[12px] font-semibold text-[#0F172A]">{idTypeLabel(form.id_type)}</p>
      </div>

      <Section title="Confirm your ID details" hint="Check that these match what is printed on your card. You can correct anything here.">
        <TextField
          label="ID number"
          value={form.id_number}
          onChange={(value) => setField("id_number", value.toUpperCase())}
          placeholder="e.g. 1234-5678-9012-3456"
        />
        <div className="grid grid-cols-2 gap-3">
          <TextField label="First name" value={form.first_name} onChange={(value) => setField("first_name", value)} />
          <TextField label="Middle name" value={form.middle_name} onChange={(value) => setField("middle_name", value)} />
          <TextField label="Last name" value={form.last_name} onChange={(value) => setField("last_name", value)} />
          <DateField label="Date of birth" value={form.birth_date} onChange={(value) => setField("birth_date", value)} placeholder="Select date" />
        </div>
      </Section>

      <div className="flex items-start gap-2 rounded-2xl bg-[#EAF3FF] px-3.5 py-3">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#007DFE]" />
        <p className="text-[11px] leading-relaxed text-[#2C5A8C]">
          Your ID photos are stored privately with your application. Face comparison runs on this device only.
        </p>
      </div>

      {error ? (
        <p className="rounded-xl bg-[#FDECEA] px-3 py-2 text-[11px] leading-relaxed text-[#C43B33]">{error}</p>
      ) : null}

      <button
        type="button"
        onClick={submit}
        className="w-full rounded-full bg-[#007DFE] py-3.5 text-[14px] font-semibold text-white shadow-[0_8px_18px_rgba(0,125,254,0.28)]"
      >
        These details are correct
      </button>
    </div>
  );
}