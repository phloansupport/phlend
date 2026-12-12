import { OWNERSHIP, STAY_MONTHS, STAY_YEARS } from "@/lib/applicationForm";
import { Chips, MoneyField, Section, TextField } from "@/components/borrower/apply/wizard/Field";
import PickerField from "@/components/borrower/apply/wizard/PickerField";
import AddressFields from "@/components/borrower/apply/wizard/AddressFields";

const join = (...parts) => parts.filter(Boolean).join(", ");

export default function AddressStep({ form, setField }) {
  const rented = form.home_ownership === "Rented" || form.home_ownership === "Mortgaged";

  const presentAddress = join(form.street, form.barangay, form.city, form.province, form.region);

  const setPermanentField = (name, value) => {
    const next = { ...form, [name]: value };
    setField(name, value);
    setField(
      "permanent_address",
      join(next.permanent_street, next.permanent_barangay, next.permanent_city, next.permanent_province, next.permanent_region),
    );
  };

  const applySameAddress = (same) => {
    setField("same_as_present", same);
    if (!same) return;
    setField("permanent_region", form.region);
    setField("permanent_province", form.province);
    setField("permanent_city", form.city);
    setField("permanent_barangay", form.barangay);
    setField("permanent_street", form.street);
    setField("permanent_address", presentAddress);
  };

  return (
    <div className="space-y-3">
      <Section title="Present address" hint="Where you live today. A credit officer may visit.">
        <AddressFields form={form} setField={setField} />
        <TextField
          label="House / unit no., street, subdivision"
          value={form.street}
          onChange={(v) => setField("street", v)}
          placeholder="Unit 4B, 12 Mabini St., Villa Aurora"
        />
      </Section>

      <Section title="Permanent address" hint="The address on your ID. It can differ from where you live now.">
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#F4F7FB] px-3.5 py-3">
          <div>
            <p className="text-[12px] font-semibold text-[#0F172A]">Same as present address</p>
            <p className="text-[10.5px] text-[#8A9099]">Copies the address above</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={form.same_as_present}
            onClick={() => applySameAddress(!form.same_as_present)}
            className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
              form.same_as_present ? "bg-[#007DFE]" : "bg-[#D8E0EA]"
            }`}
          >
            <span
              className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${
                form.same_as_present ? "left-6" : "left-1"
              }`}
            />
          </button>
        </div>

        {form.same_as_present ? (
          <p className="rounded-xl bg-[#EAF2FF] px-3 py-2.5 text-[11px] leading-relaxed text-[#2C5A8C]">
            {presentAddress || "Your present address will be used."}
          </p>
        ) : (
          <>
            <AddressFields form={form} setField={setPermanentField} prefix="permanent_" />
            <TextField
              label="House / unit no., street, subdivision"
              value={form.permanent_street}
              onChange={(v) => setPermanentField("permanent_street", v)}
              placeholder="Street, subdivision, house number"
            />
          </>
        )}
      </Section>

      <Section title="Housing">
        <div className="grid grid-cols-2 gap-3">
          <PickerField
            label="Years of stay"
            value={form.stay_years}
            onChange={(v) => setField("stay_years", v)}
            options={STAY_YEARS}
            placeholder="Years"
          />
          <PickerField
            label="Months"
            value={form.stay_months}
            onChange={(v) => setField("stay_months", v)}
            options={STAY_MONTHS}
            placeholder="Months"
          />
        </div>
        <Chips
          label="Home ownership"
          value={form.home_ownership}
          onChange={(v) => setField("home_ownership", v)}
          options={OWNERSHIP}
        />
        {rented ? (
          <MoneyField
            label="Monthly rent / mortgage"
            value={form.monthly_rent}
            onChange={(v) => setField("monthly_rent", v)}
          />
        ) : null}
        <TextField
          label="Nearest landmark"
          hint="Helps our field officer find your home."
          value={form.landmark}
          onChange={(v) => setField("landmark", v)}
          placeholder="Beside Barangay Hall"
        />
      </Section>
    </div>
  );
}