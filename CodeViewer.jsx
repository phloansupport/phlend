import { useState } from "react";
import { Check, Copy, Download } from "lucide-react";

export default function CodeViewer({ file }) {
  const [copied, setCopied] = useState(false);

  if (!file) {
    return (
      <div className="flex min-h-[320px] items-center justify-center rounded-xl border border-dashed border-[#D9E4F2] bg-white p-8 text-center text-[13px] text-[#64748B]">
        Pick a file on the left to read it.
      </div>
    );
  }

  const copy = async () => {
    await navigator.clipboard.writeText(file.content);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([file.content], { type: "text/plain" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = file.path.split("/").pop();
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
      <div className="flex items-center justify-between gap-3 border-b border-[#E2E8F0] bg-[#F8FBFF] px-4 py-2.5">
        <div className="min-w-0">
          <p className="truncate font-mono text-[12px] font-semibold text-[#0F172A]">{file.path}</p>
          <p className="text-[11px] text-[#7C8BA1]">{file.lines} lines</p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={copy}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#D9E4F2] bg-white px-2.5 py-1.5 text-[11.5px] font-medium text-[#334155] transition-colors hover:bg-[#F2F8FF]"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-[#0B8A45]" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Copy"}
          </button>
          <button
            type="button"
            onClick={download}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#D9E4F2] bg-white px-2.5 py-1.5 text-[11.5px] font-medium text-[#334155] transition-colors hover:bg-[#F2F8FF]"
          >
            <Download className="h-3.5 w-3.5" />
            File
          </button>
        </div>
      </div>

      <div className="flex max-h-[70vh] overflow-y-auto">
        <div className="select-none border-r border-[#EDF2F7] bg-[#FBFDFF] px-3 py-3 text-right font-mono text-[11.5px] leading-[1.65] text-[#A3B1C6]">
          {file.content.split("\n").map((_, index) => (
            <div key={index}>{index + 1}</div>
          ))}
        </div>
        <pre className="min-w-0 flex-1 overflow-x-auto px-4 py-3 font-mono text-[11.5px] leading-[1.65] text-[#0F172A]">
          <code>{file.content}</code>
        </pre>
      </div>
    </div>
  );
}