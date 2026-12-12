import { useState } from "react";
import { monogram } from "@/lib/institutions";

export default function QrAvatar({ name = "", logo = null, logoAlt = null, size = "h-16 w-16", text = "text-[20px]" }) {
  const [step, setStep] = useState(0);
  const sources = [logo, logoAlt].filter(Boolean);
  const src = sources[step];

  return (
    <span
      className={`${size} ${text} flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E4E8ED] font-display font-semibold text-[#4A4A4A]`}
    >
      {src ? (
        <img
          key={src}
          src={src}
          alt=""
          onError={() => setStep((current) => current + 1)}
          className="h-full w-full object-contain p-2.5"
        />
      ) : (
        monogram(name)
      )}
    </span>
  );
}