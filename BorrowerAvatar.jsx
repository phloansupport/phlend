import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";

const initials = (name) =>
  String(name || "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

/** Shows the selfie captured during liveness as the borrower's profile photo. */
export default function BorrowerAvatar({ fileUri, name, className = "h-16 w-16", textClass = "text-[20px]" }) {
  const [url, setUrl] = useState("");

  useEffect(() => {
    let active = true;
    if (!fileUri) {
      setUrl("");
      return undefined;
    }
    base44.integrations.Core.CreateFileSignedUrl({ file_uri: fileUri })
      .then((res) => {
        if (active) setUrl(res?.signed_url || "");
      })
      .catch(() => {
        if (active) setUrl("");
      });
    return () => {
      active = false;
    };
  }, [fileUri]);

  return (
    <span
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white/20 font-semibold text-white ring-2 ring-white/40 ${className} ${textClass}`}
    >
      {url ? (
        <Image src={url} alt={name || "Profile"} className="h-full w-full" fittingType="fill" />
      ) : (
        initials(name)
      )}
    </span>
  );
}