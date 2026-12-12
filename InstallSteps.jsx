import { Globe, MoreVertical, Plus, Share, Smartphone } from "lucide-react";

function Step({ icon: Icon, title, body }) {
  return (
    <div className="flex items-start gap-3 py-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EAF2FF] text-[#007DFE]">
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <p className="text-[12.5px] font-semibold text-[#0F172A]">{title}</p>
        <p className="mt-0.5 text-[11px] leading-relaxed text-[#8A9099]">{body}</p>
      </div>
    </div>
  );
}

export default function InstallSteps() {
  return (
    <div className="rounded-3xl bg-white p-4 shadow-[0_12px_30px_rgba(0,60,140,0.10)]">
      <p className="text-[13px] font-semibold text-[#0F172A]">Two taps to install</p>
      <div className="mt-1 divide-y divide-[#F1F5F9]">
        <Step
          icon={Smartphone}
          title="On iPhone or iPad"
          body="Open this page in Safari, tap Share at the bottom, then choose Add to Home Screen."
        />
        <Step
          icon={MoreVertical}
          title="On Android"
          body="Open this page in Chrome, tap the three dots at the top right, then choose Install app or Add to Home screen."
        />
        <Step
          icon={Share}
          title="On a computer"
          body="Click the install icon in the address bar to add PHLEND to your desktop."
        />
      </div>

      <p className="mt-1 flex items-start gap-1.5 rounded-2xl bg-[#F7FAFE] px-3 py-2.5 text-[10.5px] leading-relaxed text-[#8A9099]">
        <Globe className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#007DFE]" />
        The installed app opens straight to your loan account and keeps you signed in.
      </p>

      <p className="mt-2 flex items-center gap-1.5 text-[10px] text-[#B4BAC3]">
        <Plus className="h-3 w-3" /> No download from an app store needed.
      </p>
    </div>
  );
}