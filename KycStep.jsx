import { useState } from "react";
import { ArrowRight, BadgeCheck, IdCard, Lock, ScanFace, ShieldCheck, Sun } from "lucide-react";
import IdTypePicker from "@/components/borrower/apply/kyc/IdTypePicker";
import IdCapture from "@/components/borrower/apply/kyc/IdCapture";
import IdDetailsConfirm from "@/components/borrower/apply/kyc/IdDetailsConfirm";
import LivenessCapture from "@/components/borrower/apply/kyc/LivenessCapture";
import FaceMatch from "@/components/borrower/apply/kyc/FaceMatch";
import { idTypeLabel } from "@/lib/kyc";

const isComplete = (form) =>
  Boolean(
    form.id_type &&
      form.id_number &&
      form.id_front_uri &&
      form.id_back_uri &&
      form.selfie_uri &&
      form.liveness_passed &&
      Number(form.face_match_score) >= 50,
  );

const maskId = (value) => {
  const text = String(value ?? "");
  return text.length > 4 ? `•••• ${text.slice(-4)}` : text;
};

const PREP = [
  { icon: IdCard, title: "Your government ID", note: "Front and back, unexpired" },
  { icon: Sun, title: "Bright, even lighting", note: "No glare on the card" },
  { icon: ScanFace, title: "A quick face scan", note: "Follow two head turns" },
];

const RAIL = [
  { key: "type", label: "ID type" },
  { key: "photos", label: "Photos" },
  { key: "details", label: "Details" },
  { key: "selfie", label: "Selfie" },
];

const RAIL_INDEX = { type: 0, front: 1, back: 1, details: 2, liveness: 3, match: 3 };

function StageRail({ stage }) {
  const current = RAIL_INDEX[stage] ?? 0;
  return (
    <div className="rounded-2xl bg-white px-4 py-3 shadow-[0_2px_10px_rgba(15,23,42,0.05)]">
      <div className="flex items-start gap-1.5">
        {RAIL.map((item, index) => {
          const done = index < current;
          const active = index === current;
          return (
            <div key={item.key} className="flex-1">
              <div
                className={`h-1.5 rounded-full transition-colors duration-300 ${
                  done ? "bg-[#0E8A4F]" : active ? "bg-[#007DFE]" : "bg-[#E7ECF3]"
                }`}
              />
              <p
                className={`mt-1.5 text-[9.5px] font-semibold uppercase tracking-[0.08em] ${
                  active ? "text-[#007DFE]" : done ? "text-[#0E8A4F]" : "text-[#B3BAC3]"
                }`}
              >
                {item.label}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function KycStep({ form, setField }) {
  const [stage, setStage] = useState(isComplete(form) ? "done" : "intro");
  const [frontData, setFrontData] = useState("");
  const [selfieData, setSelfieData] = useState("");

  const reset = () => {
    setFrontData("");
    setSelfieData("");
  };

  let content = null;

  if (stage === "done") {
    content = (
      <div className="overflow-hidden rounded-[28px] bg-white shadow-[0_10px_30px_rgba(0,60,140,0.10)]">
        <div className="flex flex-col items-center gap-2 bg-gradient-to-b from-[#E9F7EF] to-white px-6 pb-5 pt-7">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#0E8A4F] text-white shadow-[0_10px_22px_rgba(14,138,79,0.35)]">
            <BadgeCheck className="h-7 w-7" />
          </span>
          <p className="text-[15px] font-semibold text-[#0F172A]">Identity verified</p>
          <p className="text-center text-[11.5px] leading-relaxed text-[#5B6472]">
            Your ID and selfie passed the liveness and face match checks.
          </p>
        </div>

        <div className="divide-y divide-[#EEF2F6] px-4">
          <div className="flex items-center justify-between py-3">
            <span className="text-[11.5px] text-[#8A9099]">ID presented</span>
            <span className="text-[11.5px] font-semibold text-[#0F172A]">{idTypeLabel(form.id_type)}</span>
          </div>
          <div className="flex items-center justify-between py-3">
            <span className="text-[11.5px] text-[#8A9099]">ID number</span>
            <span className="text-[11.5px] font-semibold text-[#0F172A]">{maskId(form.id_number)}</span>
          </div>
          <div className="flex items-center justify-between py-3">
            <span className="text-[11.5px] text-[#8A9099]">Liveness check</span>
            <span className="text-[11.5px] font-semibold text-[#0E8A4F]">Passed</span>
          </div>
          <div className="flex items-center justify-between py-3">
            <span className="text-[11.5px] text-[#8A9099]">Selfie match</span>
            <span className="text-[11.5px] font-semibold text-[#0E8A4F]">{Number(form.face_match_score)}%</span>
          </div>
        </div>

        <div className="px-4 pb-4">
          <button
            type="button"
            onClick={() => {
              reset();
              setStage("intro");
            }}
            className="w-full rounded-full border border-[#E2E8F0] bg-white py-3 text-[12px] font-semibold text-[#5B6472]"
          >
            Verify again
          </button>
        </div>
      </div>
    );
  } else if (stage === "intro") {
    content = (
      <div className="overflow-hidden rounded-[28px] bg-white shadow-[0_10px_30px_rgba(0,60,140,0.10)]">
        <div className="bg-gradient-to-b from-[#007DFE] to-[#2F9BFF] px-5 pb-6 pt-6 text-white">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-white ring-1 ring-white/30">
            <ShieldCheck className="h-6 w-6" />
          </span>
          <p className="mt-3 text-[17px] font-semibold">Verify your identity</p>
          <p className="mt-1 text-[11.5px] leading-relaxed text-white/85">
            Required by BSP rules before a loan is released. It takes about two minutes.
          </p>
        </div>

        <div className="space-y-3 px-5 pb-5 pt-4">
          {PREP.map((item, index) => (
            <div key={item.title} className="flex items-start gap-3">
              <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F4F7FB] text-[#007DFE]">
                <item.icon className="h-4 w-4" />
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#007DFE] text-[9px] font-bold text-white">
                  {index + 1}
                </span>
              </span>
              <div>
                <p className="text-[12px] font-semibold text-[#0F172A]">{item.title}</p>
                <p className="text-[11px] text-[#8A9099]">{item.note}</p>
              </div>
            </div>
          ))}

          <div className="flex items-start gap-2 rounded-2xl bg-[#F4F7FB] px-3.5 py-3">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#5B6472]" />
            <p className="text-[10.5px] leading-relaxed text-[#5B6472]">
              Face matching runs on your device. Your ID photos are stored privately and only your lending team can review
              them. You can also upload a photo of your ID instead of using the camera.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setStage("type")}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#007DFE] py-3.5 text-[14px] font-semibold text-white shadow-[0_8px_18px_rgba(0,125,254,0.28)] transition-transform active:scale-[0.99]"
          >
            Start verification <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  } else if (stage === "type") {
    content = (
      <IdTypePicker
        value={form.id_type}
        onSelect={(value) => {
          setField("id_type", value);
          setStage("front");
        }}
        onBack={() => setStage("intro")}
      />
    );
  } else if (stage === "front") {
    content = (
      <IdCapture
        side="front"
        idType={form.id_type}
        onCapture={(uri, dataUrl) => {
          setField("id_front_uri", uri);
          setFrontData(dataUrl);
          setStage("back");
        }}
        onBack={() => setStage("type")}
      />
    );
  } else if (stage === "back") {
    content = (
      <IdCapture
        side="back"
        idType={form.id_type}
        onCapture={(uri) => {
          setField("id_back_uri", uri);
          setStage("details");
        }}
        onBack={() => setStage("front")}
      />
    );
  } else if (stage === "details") {
    content = (
      <IdDetailsConfirm form={form} setField={setField} onBack={() => setStage("back")} onConfirm={() => setStage("liveness")} />
    );
  } else if (stage === "liveness") {
    content = (
      <LivenessCapture
        onDone={(uri, dataUrl) => {
          setField("selfie_uri", uri);
          setField("liveness_passed", true);
          setSelfieData(dataUrl);
          setStage("match");
        }}
        onBack={() => setStage("details")}
      />
    );
  } else if (stage === "match") {
    content = (
      <FaceMatch
        selfieDataUrl={selfieData}
        idDataUrl={frontData}
        onResult={({ score }) => setField("face_match_score", score)}
        onRetakeSelfie={() => {
          setField("selfie_uri", "");
          setField("liveness_passed", false);
          setStage("liveness");
        }}
        onRetakeId={() => {
          setField("id_front_uri", "");
          setFrontData("");
          setStage("front");
        }}
        onContinue={() => setStage("done")}
      />
    );
  }

  return (
    <div className="space-y-3">
      {RAIL_INDEX[stage] !== undefined ? <StageRail stage={stage} /> : null}
      {content}
    </div>
  );
}