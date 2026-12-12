import CreditLimitCard from "@/components/borrower/apply/CreditLimitCard";
import { idTypeLabel } from "@/lib/kyc";
import LoanTermsCard from "@/components/borrower/apply/LoanTermsCard";

const Row = ({ label, value }) => {
  if (!value) return null;
  return (
    <div className="flex items-start justify-between gap-4 py-2">
      <span className="text-[11px] text-[#8A9099]">{label}</span>
      <span className="max-w-[62%] text-right text-[12px] font-medium text-[#0F172A]">{value}</span>
    </div>
  );
};

export default function ReviewStep({ form, references, decision, term, setTerm, purpose, setPurpose }) {
  const address = [form.street, form.barangay, form.city, form.province, form.region].filter(Boolean).join(", ");
  const fullName = [form.first_name, form.middle_name, form.last_name, form.suffix].filter(Boolean).join(" ");
  const coMaker = form.comaker_name.trim();
  const given = references.filter((row) => row.name.trim()).length;

  return (
    <div className="space-y-3">
      <CreditLimitCard decision={decision} />
      <LoanTermsCard term={term} setTerm={setTerm} purpose={purpose} setPurpose={setPurpose} />

      <div className="rounded-2xl bg-white px-4 py-2 shadow-[0_2px_10px_rgba(15,23,42,0.05)]">
        <div className="divide-y divide-[#EEF2F6]">
          <Row label="Name" value={fullName} />
          <Row label="Birth date" value={form.birth_date} />
          <Row label="Civil status" value={form.civil_status} />
          <Row label="Mobile" value={form.mobile} />
          <Row label="Email" value={form.contact_email} />
          <Row label="Present address" value={address} />
          <Row label="Employment" value={`${form.employment} · ${form.employer}`} />
          <Row label="Length in job" value={form.tenure} />
          <Row label="Gross monthly income" value={form.monthly_income ? `₱${form.monthly_income}` : ""} />
          <Row label="Existing obligations" value={form.other_obligations ? `₱${form.other_obligations}` : ""} />
          <Row
            label="Identity"
            value={
              form.id_type
                ? `${idTypeLabel(form.id_type)} · •••• ${String(form.id_number).slice(-4)} · ${Number(form.face_match_score)}% match`
                : ""
            }
          />
          <Row label="Co-maker" value={coMaker} />
          <Row label="References given" value={given ? `${given} of 3` : ""} />
        </div>
      </div>

      <p className="px-1 text-[10.5px] leading-relaxed text-[#98A0A9]">
        By submitting, you agree to a credit check on the details above and to PHLEND's data privacy terms. Your limit is set
        by PHLEND, not chosen by you.
      </p>
    </div>
  );
}