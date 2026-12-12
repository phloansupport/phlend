import { useEffect, useState } from "react";
import { ContactRound, Sparkles } from "lucide-react";
import { CIVIL_STATUS, DEPENDENTS, EDUCATION, GENDERS, SUFFIXES } from "@/lib/applicationForm";
import { Chips, Section, TextField } from "@/components/borrower/apply/wizard/Field";
import PickerField from "@/components/borrower/apply/wizard/PickerField";
import DateField from "@/components/borrower/apply/wizard/DateField";
import AddressFields from "@/components/borrower/apply/wizard/AddressFields";

const ageFrom = (value) => {
  const born = new Date(value);
  if (Number.isNaN(born.getTime())) return "";
  const now = new Date();
  let years = now.getFullYear() - born.getFullYear();
  const month = now.getMonth() - born.getMonth();
  if (month < 0 || (month === 0 && now.getDate() < born.getDate())) years -= 1;
  return years > 0 && years < 120 ? String(years) : "";
};

export default function PersonalStep({ form, setField }) {
  const [canPickContacts, setCanPickContacts] = useState(false);
  const [contactNote, setContactNote] = useState("");

  useEffect(() => {
    setCanPickContacts(typeof navigator !== "undefined" && typeof navigator.contacts?.select === "function");
  }, []);

  const setBirthField = (name, value) => {
    const next = { ...form, [name]: value };
    setField(name, value);
    setField(
      "birth_place",
      [next.birth_street, next.birth_barangay, next.birth_city, next.birth_province, next.birth_region]
        .filter(Boolean)
        .join(", "),
    );
  };

  const pickFromContacts = async () => {
    setContactNote("");
    try {
      const [picked] = await navigator.contacts.select(["tel", "email"], { multiple: false });
      if (!picked) return;
      const tel = (picked.tel ?? []).find(Boolean);
      const mail = (picked.email ?? []).find(Boolean);
      if (tel) setField("mobile", String(tel).replace(/[^0-9+]/g, "").slice(0, 13));
      if (mail) setField("contact_email", String(mail).trim());
      if (!tel && !mail) setContactNote("That contact has no saved number or email.");
    } catch {
      setContactNote("Your browser did not share the contact. Type the details instead.");
    }
  };

  return (
    <div className="space-y-3">
      <Section title="Full legal name" hint="Use the name printed on your government ID.">
        <div className="grid grid-cols-2 gap-3">
          <TextField label="First name" value={form.first_name} onChange={(v) => setField("first_name", v)} placeholder="Juan" />
          <TextField label="Middle name" value={form.middle_name} onChange={(v) => setField("middle_name", v)} placeholder="Santos" />
          <TextField label="Last name" value={form.last_name} onChange={(v) => setField("last_name", v)} placeholder="Dela Cruz" />
          <PickerField
            label="Suffix"
            value={form.suffix}
            onChange={(v) => setField("suffix", v === "N/A" ? "" : v)}
            options={SUFFIXES}
            placeholder="None"
          />
        </div>
        <TextField
          label="Mother's maiden name"
          value={form.mother_maiden_name}
          onChange={(v) => setField("mother_maiden_name", v)}
          placeholder="Maria Reyes"
        />
      </Section>

      <Section title="Birth and civil status">
        <div className="grid grid-cols-2 gap-3">
          <DateField
            label="Date of birth"
            value={form.birth_date}
            onChange={(v) => {
              setField("birth_date", v);
              setField("age", ageFrom(v));
            }}
            placeholder="Select date"
            defaultYear={1995}
          />
          <div>
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#8A9099]">Age</p>
            <div className="mt-1.5 flex h-11 items-center justify-between rounded-xl border border-[#EAF2FF] bg-[#F4F9FF] px-3">
              <span className="text-[13.5px] font-semibold text-[#0F172A]">{form.age ? `${form.age} years old` : "—"}</span>
              <Sparkles className="h-4 w-4 text-[#007DFE]" />
            </div>
          </div>
        </div>
        <p className="text-[10.5px] leading-relaxed text-[#98A0A9]">
          Your age is computed from your birth date and cannot be edited.
        </p>

        <div>
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#8A9099]">Place of birth</p>
          <div className="mt-1.5 space-y-3 rounded-2xl border border-[#EFF3F8] bg-[#FBFCFE] p-3">
            <AddressFields form={form} setField={setBirthField} prefix="birth_" />
            <TextField
              label="Street / hospital / town details"
              value={form.birth_street}
              onChange={(v) => setBirthField("birth_street", v)}
              placeholder="e.g. St. Luke's Medical Center, E. Rodriguez Ave."
            />
          </div>
        </div>

        <Chips label="Gender" value={form.gender} onChange={(v) => setField("gender", v)} options={GENDERS} />
        <div className="grid grid-cols-2 gap-3">
          <TextField label="Nationality" value={form.nationality} onChange={(v) => setField("nationality", v)} placeholder="Filipino" />
          <PickerField
            label="Dependents"
            value={form.dependents}
            onChange={(v) => setField("dependents", v)}
            options={DEPENDENTS}
            placeholder="Select"
          />
        </div>
        <Chips label="Civil status" value={form.civil_status} onChange={(v) => setField("civil_status", v)} options={CIVIL_STATUS} />
        <PickerField
          label="Educational attainment"
          value={form.education}
          onChange={(v) => setField("education", v)}
          options={EDUCATION}
          placeholder="Select"
        />
      </Section>

      <Section title="Contact details" hint="Pick your number and email from your phone contacts.">
        {canPickContacts ? (
          <button
            type="button"
            onClick={pickFromContacts}
            className="flex w-full items-center gap-3 rounded-2xl border border-[#D7E7FF] bg-[#F2F8FF] px-3.5 py-3 text-left transition-transform active:scale-[0.99]"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#007DFE] text-white">
              <ContactRound className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[12.5px] font-semibold text-[#0F172A]">Choose from my contacts</span>
              <span className="block text-[10.5px] text-[#5B6472]">Fills in your mobile number and email</span>
            </span>
          </button>
        ) : null}

        <TextField
          label="Primary mobile number"
          inputMode="numeric"
          value={form.mobile}
          onChange={(v) => setField("mobile", v.replace(/[^0-9+]/g, "").slice(0, 13))}
          placeholder="09171234567"
        />
        <div className="grid grid-cols-2 gap-3">
          <TextField
            label="Alternative mobile"
            inputMode="numeric"
            value={form.alt_mobile}
            onChange={(v) => setField("alt_mobile", v.replace(/[^0-9+]/g, "").slice(0, 13))}
            placeholder="Optional"
          />
          <TextField
            label="Landline"
            inputMode="numeric"
            value={form.landline}
            onChange={(v) => setField("landline", v.replace(/[^0-9+]/g, "").slice(0, 15))}
            placeholder="Optional"
          />
        </div>
        <TextField
          label="Active email address"
          type="email"
          value={form.contact_email}
          onChange={(v) => setField("contact_email", v)}
          placeholder="you@gmail.com"
        />
        {contactNote ? <p className="text-[10.5px] text-[#B26B00]">{contactNote}</p> : null}
      </Section>

      <Section
        title="Government IDs (optional)"
        hint="Not required. Adding any one lifts your eligibility score and can raise your credit limit."
      >
        <div className="grid grid-cols-2 gap-3">
          <TextField label="TIN" value={form.tin} onChange={(v) => setField("tin", v)} placeholder="000-000-000" />
          <TextField label="SSS" value={form.sss} onChange={(v) => setField("sss", v)} placeholder="00-0000000-0" />
          <TextField label="GSIS" value={form.gsis} onChange={(v) => setField("gsis", v)} placeholder="Optional" />
          <TextField label="PhilSys (PSN)" value={form.psn} onChange={(v) => setField("psn", v)} placeholder="0000-0000-0000" />
        </div>
      </Section>
    </div>
  );
}