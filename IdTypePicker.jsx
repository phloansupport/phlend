import { ChevronLeft, IdCard, ShieldCheck } from "lucide-react";
import { ID_TYPES } from "@/lib/kyc";

export default function IdTypePicker({ value, onSelect, onBack }) {
  return (
    <div className="overflow-hidden rounded-[28px] bg-white shadow-[0_10px_30px_rgba(0,60,140,0.10)]">
      <div className="flex items-center gap-2 border-b border-[#EEF2F6] px-4 py-3.5">
        <button
          type="button"
          onClick={onBack}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F4F7FB] text-[#5B6472]"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <div>
          <p className="text-[13px] font-semibold text-[#0F172A]">Choose your ID</p>
          <p className="text-[11px] text-[#8A9099]">Use an unexpired government ID with your photo</p>
        </div>
      </div>

      <div className="space-y-2 p-3">
        {ID_TYPES.map((type) => {
          const active = value === type.value;
          return (
            <button
              key={type.value}
              type="button"
              onClick={() => onSelect(type.value)}
              className={`flex w-full items-center gap-3 rounded-2xl border px-3.5 py-3 text-left transition-all duration-200 active:scale-[0.99] ${
                active ? "border-[#007DFE] bg-[#F0F7FF]" : "border-[#E7ECF3] bg-white"
              }`}
            >
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
                  active ? "bg-[#007DFE] text-white" : "bg-[#F4F7FB] text-[#007DFE]"
                }`}
              >
                <IdCard className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12.5px] font-semibold text-[#0F172A]">{type.label}</span>
                <span className="block truncate text-[11px] text-[#8A9099]">{type.note}</span>
              </span>
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                  active ? "border-[#007DFE] bg-[#007DFE]" : "border-[#D8E0EA]"
                }`}
              >
                {active ? <span className="h-1.5 w-1.5 rounded-full bg-white" /> : null}
              </span>
            </button>
          );
        })}

        <div className="flex items-start gap-2 rounded-2xl bg-[#F4F7FB] px-3.5 py-3">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#007DFE]" />
          <p className="text-[10.5px] leading-relaxed text-[#5B6472]">
            PhilSys gets the fastest review. You can also upload a saved photo of your ID instead of using the camera.
          </p>
        </div>
      </div>
    </div>
  );
}