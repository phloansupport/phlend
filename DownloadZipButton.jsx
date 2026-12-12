import { useState } from "react";
import { Archive } from "lucide-react";
import { createZip } from "@/lib/zip";

export default function DownloadZipButton({ files }) {
  const [busy, setBusy] = useState(false);

  const download = () => {
    if (!files?.length) return;
    setBusy(true);
    try {
      const url = URL.createObjectURL(createZip(files));
      const link = document.createElement("a");
      link.href = url;
      link.download = "phlend-source.zip";
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 2000);
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={download}
      disabled={busy || !files?.length}
      className="inline-flex items-center gap-1.5 rounded-md bg-[#007DFE] px-3 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#0068D6] disabled:opacity-60"
    >
      <Archive className="h-4 w-4" />
      {busy ? "Packing…" : "Download all (.zip)"}
    </button>
  );
}