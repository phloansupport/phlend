import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import { Loader2 } from "lucide-react";

/** One private KYC capture, resolved to a short-lived signed URL for review. */
export default function KycShot({ label, fileUri, onOpen }) {
  const [url, setUrl] = useState("");

  useEffect(() => {
    let active = true;
    // Sample captures are already public URLs; private uploads need signing.
    if (/^https?:\/\//i.test(fileUri)) {
      setUrl(fileUri);
      return undefined;
    }
    setUrl("");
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
    <button type="button" onClick={() => (url ? onOpen({ label, url }) : null)} className="text-left">
      <span className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-lg bg-[#F1F5F9]">
        {url ? (
          <Image src={url} alt={label} className="h-full w-full" fittingType="fill" />
        ) : (
          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#94A3B8]" />
        )}
      </span>
      <span className="mt-1 block truncate text-[10px] font-medium text-[#64748B]">{label}</span>
    </button>
  );
}