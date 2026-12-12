import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { phApplyLoan } from "@/lib/loan-fns";
import { useBorrowerAccount } from "@/hooks/useBorrowerAccount";
import { creditLimit, PURPOSES } from "@/lib/credit";
import { INITIAL_FORM, INITIAL_REFERENCES, STEPS, toNumber, validateStep } from "@/lib/applicationForm";
import PersonalStep from "@/components/borrower/apply/wizard/PersonalStep";
import AddressStep from "@/components/borrower/apply/wizard/AddressStep";
import WorkStep from "@/components/borrower/apply/wizard/WorkStep";
import CoMakerStep from "@/components/borrower/apply/wizard/CoMakerStep";
import KycStep from "@/components/borrower/apply/kyc/KycStep";
import ReferencesStep from "@/components/borrower/apply/wizard/ReferencesStep";
import ReviewStep from "@/components/borrower/apply/wizard/ReviewStep";
import EvaluationScreen from "@/components/borrower/apply/EvaluationScreen";
import DemoSkipCard from "@/components/borrower/apply/DemoSkipCard";

const LAST = STEPS.length - 1;

export default function ApplyWizard() {
  const navigate = useNavigate();
  const { data: account, refresh } = useBorrowerAccount();
  const isDemo = Boolean(account?.borrower?.is_demo);

  const [step, setStep] = useState(0);
  const [form, setForm] = useState(INITIAL_FORM);
  const [references, setReferences] = useState(INITIAL_REFERENCES);
  const [term, setTerm] = useState(6);
  const [purpose, setPurpose] = useState(PURPOSES[0]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(null);

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const setReference = (index, key, value) =>
    setReferences((prev) => prev.map((row, i) => (i === index ? { ...row, [key]: value } : row)));

  const decision = creditLimit({
    monthly_income: form.monthly_income,
    other_obligations: form.other_obligations,
    employment: form.employment,
    tenure: form.tenure,
    age: form.age,
    term_months: term,
    ids: [form.tin, form.sss, form.gsis, form.psn].filter((value) => String(value ?? "").trim()).length,
  });

  const goTo = (next) => {
    setError("");
    setStep(next);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const next = () => {
    const message = validateStep(step, form, references);
    if (message) {
      setError(message);
      return;
    }
    goTo(step + 1);
  };

  const submit = async () => {
    for (let index = 0; index < LAST; index += 1) {
      const message = validateStep(index, form, references);
      if (message) {
        setError(message);
        setStep(index);
        return;
      }
    }
    setBusy(true);
    setError("");
    try {
      const application = await phApplyLoan({
        data: {
          ...form,
          permanent_address: form.same_as_present
            ? [form.street, form.barangay, form.city, form.province, form.region].filter(Boolean).join(", ")
            : form.permanent_address,
          age: toNumber(form.age),
          dependents: toNumber(form.dependents),
          stay_years: toNumber(form.stay_years),
          stay_months: toNumber(form.stay_months),
          monthly_rent: toNumber(form.monthly_rent),
          monthly_income: toNumber(form.monthly_income),
          net_income: toNumber(form.net_income),
          allowances: toNumber(form.allowances),
          other_income: toNumber(form.other_income),
          monthly_expenses: toNumber(form.monthly_expenses),
          other_obligations: toNumber(form.other_obligations),
          comaker_income: toNumber(form.comaker_income),
          face_match_score: toNumber(form.face_match_score),
          term_months: term,
          purpose,
          references: references
            .filter((row) => row.name.trim())
            .map((row) => ({
              name: row.name.trim(),
              relationship: row.relationship.trim(),
              address: row.address.trim(),
              mobile: row.mobile.trim(),
            })),
        },
      });
      setSubmitted(application);
    } catch (err) {
      setError(err?.message || "Could not send your application.");
    } finally {
      setBusy(false);
    }
  };

  if (submitted) {
    return (
      <EvaluationScreen
        application={submitted}
        onDone={async () => {
          await refresh();
          navigate({ to: "/app" });
        }}
      />
    );
  }

  const current = STEPS[step];

  return (
    <div className="space-y-4 pb-4">
      {isDemo ? (
        <DemoSkipCard
          onDone={async () => {
            await refresh();
            navigate({ to: "/app" });
          }}
        />
      ) : null}

      <div className="rounded-2xl bg-white px-4 py-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.05)]">
        <div className="flex items-center justify-between">
          <p className="text-[12px] font-semibold text-[#0F172A]">
            Step {step + 1} of {STEPS.length} · {current.title}
          </p>
          <p className="text-[11px] text-[#8A9099]">{Math.round(((step + 1) / STEPS.length) * 100)}%</p>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#EEF2F6]">
          <div
            className="h-full rounded-full bg-[#007DFE] transition-all"
            style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
          />
        </div>
        <p className="mt-2 text-[11px] text-[#8A9099]">{current.hint}</p>
      </div>

      {step === 0 ? <PersonalStep form={form} setField={setField} /> : null}
      {step === 1 ? <AddressStep form={form} setField={setField} /> : null}
      {step === 2 ? <WorkStep form={form} setField={setField} /> : null}
      {step === 3 ? <KycStep form={form} setField={setField} /> : null}
      {step === 4 ? <CoMakerStep form={form} setField={setField} /> : null}
      {step === 5 ? <ReferencesStep references={references} setReference={setReference} /> : null}
      {step === LAST ? (
        <ReviewStep
          form={form}
          references={references}
          decision={decision}
          term={term}
          setTerm={setTerm}
          purpose={purpose}
          setPurpose={setPurpose}
        />
      ) : null}

      {error ? (
        <p className="rounded-xl bg-[#FDECEA] px-3 py-2 text-[11px] leading-relaxed text-[#C43B33]">{error}</p>
      ) : null}

      <div className="flex items-center gap-2">
        {step > 0 ? (
          <button
            type="button"
            onClick={() => goTo(step - 1)}
            disabled={busy}
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#E2E8F0] bg-white px-5 py-3 text-[13px] font-semibold text-[#5B6472] disabled:opacity-50"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
        ) : null}
        <button
          type="button"
          onClick={step === LAST ? submit : next}
          disabled={busy}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#007DFE] py-3.5 text-[14px] font-semibold text-white disabled:opacity-50"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {busy ? "Sending application" : step === LAST ? "Submit application" : "Continue"}
          {!busy && step < LAST ? <ArrowRight className="h-4 w-4" /> : null}
        </button>
      </div>
    </div>
  );
}