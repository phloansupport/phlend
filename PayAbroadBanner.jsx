import { Image } from "@/components/ui/image";

const BRAND_LOGO =
  "https://base44.app/api/apps/6b14d0da0fbc5678fdb8771c/files/mp/public/6b14d0da0fbc5678fdb8771c/3e03959575b1c5efcd9f0a2b53e04032_zfct-logo-trimmed.png";

const PAYMONGO_LOGO =
  "https://base44.app/api/apps/6b14d0da0fbc5678fdb8771c/files/mp/public/6b14d0da0fbc5678fdb8771c/ef08ce50dc9757432e7f69ce5265f02a_paymongo-logo.png";

function Flag({ children }) {
  return (
    <span className="h-7 w-10 overflow-hidden rounded-[4px] ring-1 ring-white/70 drop-shadow-[0_2px_5px_rgba(0,0,0,0.45)]">
      <svg viewBox="0 0 24 16" className="h-full w-full">
        {children}
      </svg>
    </span>
  );
}

export default function PayAbroadBanner() {
  return (
    <div className="px-5 pb-3 pt-7">
      <div className="flex items-center gap-3 rounded-xl border border-white/30 px-3.5 py-2.5 drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)]">
        <Image
          src={BRAND_LOGO}
          alt="ZFINANCE Corporation Technologies"
          fittingType="fit"
          className="h-7 w-auto shrink-0"
        />
        <span className="shrink-0 text-[12px] font-medium tracking-[0.01em] text-white">Pay abroad with</span>
        <span className="ml-auto flex items-center gap-1.5">
          <span className="text-[12.5px] font-semibold leading-none text-white">支</span>
          <span className="h-3.5 w-px bg-white/40" />
          <span className="text-[12.5px] font-semibold leading-none tracking-tight text-white">Alipay+</span>
        </span>
        <span className="h-3.5 w-px shrink-0 bg-white/40" />
        <Image
          src={PAYMONGO_LOGO}
          alt="PayMongo"
          fittingType="fit"
          className="h-3.5 w-auto shrink-0"
        />
      </div>

      <div className="mt-4 flex items-center justify-between px-0.5">
        <Flag>
          <rect width="24" height="16" fill="#fff" />
          <circle cx="12" cy="8" r="4" fill="#ED1C24" />
        </Flag>

        <Flag>
          <rect width="24" height="16" fill="#fff" />
          <circle cx="12" cy="8" r="4" fill="#CD2E3A" />
          <path d="M8 8a4 4 0 0 1 8 0 2 2 0 0 1-4 0 2 2 0 0 0-4 0Z" fill="#0047A0" />
          <rect x="2.6" y="2.4" width="3.4" height="0.7" fill="#000" />
          <rect x="2.6" y="3.9" width="3.4" height="0.7" fill="#000" />
          <rect x="2.6" y="5.4" width="3.4" height="0.7" fill="#000" />
          <rect x="18" y="10.2" width="3.4" height="0.7" fill="#000" />
          <rect x="18" y="11.7" width="3.4" height="0.7" fill="#000" />
          <rect x="18" y="13.2" width="3.4" height="0.7" fill="#000" />
        </Flag>

        <Flag>
          <rect width="24" height="16" fill="#fff" />
          <rect width="8" height="16" fill="#009246" />
          <rect x="16" width="8" height="16" fill="#CE2B37" />
        </Flag>

        <Flag>
          <rect width="24" height="16" fill="#fff" />
          <rect width="24" height="8" fill="#ED2939" />
          <circle cx="6" cy="4" r="2.6" fill="#fff" />
          <circle cx="7.4" cy="4" r="2.6" fill="#ED2939" />
          <circle cx="10" cy="2.6" r="0.45" fill="#fff" />
          <circle cx="11.4" cy="4" r="0.45" fill="#fff" />
          <circle cx="10" cy="5.4" r="0.45" fill="#fff" />
          <circle cx="9" cy="4" r="0.45" fill="#fff" />
          <circle cx="10" cy="4" r="0.45" fill="#fff" />
        </Flag>

        <Flag>
          <rect width="24" height="16" fill="#000" />
          <rect y="5.33" width="24" height="5.34" fill="#DD0000" />
          <rect y="10.67" width="24" height="5.33" fill="#FFCE00" />
        </Flag>
      </div>
    </div>
  );
}