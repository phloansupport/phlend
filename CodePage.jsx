import { useEffect, useState } from "react";
import { appSource } from "@/lib/server-fns";
import { FILES, TOTAL_LINES } from "./code-source";
import CodeBrowser from "./CodeBrowser";
import DownloadZipButton from "./DownloadZipButton";

export default function CodePage() {
  const [files, setFiles] = useState(FILES);
  const [totalLines, setTotalLines] = useState(TOTAL_LINES);

  // The server-only files cannot ship in the browser bundle; they are added
  // once the server function answers. A failure just leaves them out.
  useEffect(() => {
    let active = true;

    appSource()
      .then((data) => {
        const extra = Array.isArray(data?.files) ? data.files : [];
        if (!active || extra.length === 0) return;
        const merged = [...FILES, ...extra].sort((a, b) => a.path.localeCompare(b.path));
        setFiles(merged);
        setTotalLines(merged.reduce((sum, file) => sum + file.lines, 0));
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight">Code</h1>
          <p className="mt-1 text-[13px] text-[#64748B]">
            Every file of the PHLEND app, read straight from the build with its real path and
            extension. Open one to read, copy or download it, or take the whole project as a ZIP.
          </p>
        </div>
        <DownloadZipButton files={files} />
      </div>

      <CodeBrowser files={files} totalLines={totalLines} />
    </div>
  );
}