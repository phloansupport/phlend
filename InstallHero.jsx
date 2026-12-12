import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { CheckCircle2, Download, Star } from "lucide-react";
import { Image } from "@/components/ui/image";
import Logo from "@/components/zf/Logo";
import { useInstallPrompt } from "@/hooks/useInstallPrompt";

const AMBASSADOR_URL =
  "https://base44.app/api/apps/6b14d0da0fbc5678fdb8771c/files/mp/public/6b14d0da0fbc5678fdb8771c/2feb65986d7b6ac40bef1b9b013a6e0a_phloan-ambassador.png";

const RATING = "4.8";
const RATINGS = "12,480";

function Stat({ value, label }) {
  return (
    <div className="px-1">
      <p className="font-display text-[13px] font-bold text-[#0F172A]">{value}</p>
      <p className="mt-0.5 text-[9.5px] uppercase tracking-[0.1em] text-[#8A9099]">{label}</p>
    </div>
  );
}

export default function InstallHero({ onFallback }) {
  const { installed, promptInstall, waitForInstallEvent } = useInstallPrompt();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleInstall() {
    setMessage("");
    setBusy(true);
    try {
      await waitForInstallEvent();
      const outcome = await promptInstall();
      if (outcome === "accepted") setMessage("PHLEND is installing. Look for the new icon on your home screen.");
      else if (outcome === "dismissed") setMessage("Install cancelled. You can try again any time.");
      else {
        setMessage("Your browser did not open the install window. Use the steps below.");
        onFallback?.();
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="overflow-hidden rounded-[28px] bg-white shadow-[0_18px_40px_rgba(0,60,140,0.14)]">
      <div className="relative">
        <Image
          src={AMBASSADOR_URL}
          alt="PHLEND ambassador holding the PHLEND app"
          className="aspect-[4/5] w-full"
          fittingType="fill"
          focalPointY={0.3}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#02203C] via-[#02203C]/55 to-transparent" />

        <span className="absolute left-3 top-3 rounded-full bg-white/20 px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur">
          Official app
        </span>

        <div className="absolute inset-x-0 bottom-0 p-4 text-left">
          <h1 className="text-[21px] font-bold leading-[1.15] tracking-tight text-white">
            Your loan,
            <br />
            one tap away.
          </h1>
          <p className="mt-1.5 text-[11.5px] leading-relaxed text-white/85">
            Install PHLEND and open your loan account straight from your home screen.
          </p>
          <div className="mt-2 flex items-center gap-1.5">
            <div className="flex items-center gap-0.5">
              {[0, 1, 2, 3, 4].map((index) => (
                <Star key={index} className="h-3 w-3 fill-[#FFC93C] text-[#FFC93C]" />
              ))}
            </div>
            <span className="text-[11.5px] font-bold text-white">{RATING}</span>
            <span className="text-[10.5px] text-white/75">({RATINGS} ratings)</span>
          </div>
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-center gap-2.5">
          <Logo className="h-9 w-9" wordmark={false} />
          <div className="min-w-0 text-left">
            <p className="text-[14px] font-bold tracking-tight text-[#0F172A]">PHLEND</p>
            <p className="text-[10.5px] text-[#8A9099]">Personal loans · Official app</p>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-3 divide-x divide-[#EEF2F7] rounded-2xl bg-[#F7FAFE] py-2.5">
          <Stat value="1M+" label="Downloads" />
          <Stat value="18 MB" label="App size" />
          <Stat value="18+" label="Age rating" />
        </div>

        {installed ? (
          <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#E9F8EF] px-4 py-2.5 text-[12.5px] font-semibold text-[#0B8A45]">
            <CheckCircle2 className="h-4 w-4" /> Installed on this device
          </p>
        ) : (
          <button
            type="button"
            onClick={handleInstall}
            disabled={busy}
            className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#0A87FF] to-[#0062D6] text-[14px] font-semibold text-white shadow-[0_10px_22px_rgba(0,110,230,0.28)] transition active:scale-[0.99] disabled:opacity-70"
          >
            <Download className="h-4 w-4" />
            {busy ? "Opening install window" : "Install app"}
          </button>
        )}

        {message ? (
          <p className="mt-2.5 inline-flex items-start gap-1.5 rounded-2xl bg-[#F1F7FF] px-3 py-2 text-left text-[11px] leading-relaxed text-[#0B63C5]">
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {message}
          </p>
        ) : (
          <p className="mt-2.5 text-[10.5px] leading-relaxed text-[#8A9099]">
            Free · No ads · Opens full screen like an app
          </p>
        )}

        <Link to="/app" className="mt-3 block text-[12px] font-semibold text-[#0071E3]">
          Continue in the browser
        </Link>
      </div>
    </div>
  );
}