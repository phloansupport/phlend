import { Image } from "@/components/ui/image";

const LOGOS = [
  {
    src: "https://base44.app/api/apps/6b14d0da0fbc5678fdb8771c/files/mp/public/6b14d0da0fbc5678fdb8771c/6d97f1894d88835a8eb242507d126d32_sec-philippines.png",
    alt: "Securities and Exchange Commission Philippines",
    label: "SEC registered",
  },
  {
    src: "https://base44.app/api/apps/6b14d0da0fbc5678fdb8771c/files/mp/public/6b14d0da0fbc5678fdb8771c/ecd2ad81b6974097f89d34602bcee653_bsp-philippines.png",
    alt: "Bangko Sentral ng Pilipinas",
    label: "BSP supervised",
  },
  {
    src: "https://base44.app/api/apps/6b14d0da0fbc5678fdb8771c/files/mp/public/6b14d0da0fbc5678fdb8771c/5b31af377d9e8f85d55f3f92472c2d5b_bagong-pilipinas.jpg",
    alt: "Bagong Pilipinas",
    label: "Bagong Pilipinas",
  },
  {
    src: "https://base44.app/api/apps/6b14d0da0fbc5678fdb8771c/files/mp/public/6b14d0da0fbc5678fdb8771c/d59eb5f5a55372b6e552c6b8e37b3d2c_pdic-philippines.png",
    alt: "Philippine Deposit Insurance Corporation",
    label: "PDIC insured",
  },
];

export default function TrustBadges({
  tone = "light",
  caption = "Licensed and monitored by Philippine regulators.",
  className = "",
}) {
  const shell =
    tone === "dark"
      ? "bg-white shadow-[0_16px_36px_rgba(0,40,100,0.28)]"
      : "border border-[#E6EDF6] bg-white shadow-[0_2px_10px_rgba(15,23,42,0.05)]";

  return (
    <div className={`rounded-2xl px-3 py-3 ${shell} ${className}`}>
      <div className="grid grid-cols-4 items-start gap-2">
        {LOGOS.map((logo) => (
          <div key={logo.label} className="flex flex-col items-center gap-1">
            <div className="flex h-8 w-full items-center justify-center">
              <Image src={logo.src} alt={logo.alt} className="h-8 w-full" fittingType="fit" />
            </div>
            <p className="text-center text-[8.5px] font-semibold uppercase leading-tight tracking-[0.04em] text-[#5B6472]">
              {logo.label}
            </p>
          </div>
        ))}
      </div>
      {caption ? <p className="mt-2 text-center text-[9px] leading-relaxed text-[#8A9099]">{caption}</p> : null}
    </div>
  );
}