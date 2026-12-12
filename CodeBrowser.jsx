import { useMemo, useState } from "react";
import { FileCode2, Search } from "lucide-react";
import CodeViewer from "./CodeViewer";

export default function CodeBrowser({ files, totalLines }) {
  const defaultFile =
    files.find((file) => file.path === "src/routes/__root.jsx")?.path ?? files[0]?.path ?? null;
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(defaultFile);

  const groups = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const map = new Map();

    for (const file of files) {
      if (needle && !file.path.toLowerCase().includes(needle)) continue;
      const folder = file.path.split("/").slice(0, -1).join("/") || "/";
      if (!map.has(folder)) map.set(folder, []);
      map.get(folder).push(file);
    }

    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [files, query]);

  const active = files.find((file) => file.path === selected) ?? null;
  const shown = groups.reduce((sum, [, group]) => sum + group.length, 0);

  return (
    <div className="grid gap-4 lg:grid-cols-[300px_minmax(0,1fr)]">
      <div className="rounded-xl border border-[#E2E8F0] bg-white">
        <div className="border-b border-[#E2E8F0] p-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Find a file"
              className="w-full rounded-md border border-[#D9E4F2] bg-white py-1.5 pl-8 pr-2 text-[12.5px] text-[#0F172A] outline-none focus:border-[#007DFE]"
            />
          </div>
          <p className="mt-2 text-[11px] text-[#7C8BA1]">
            {shown} of {files.length} files · {totalLines.toLocaleString("en-US")} lines
          </p>
        </div>

        <div className="max-h-[70vh] overflow-y-auto px-2 py-2">
          {groups.length === 0 ? (
            <p className="px-2 py-6 text-center text-[12.5px] text-[#7C8BA1]">No file matches that name.</p>
          ) : (
            groups.map(([folder, group]) => (
              <div key={folder} className="mb-2">
                <p className="truncate px-2 py-1 font-mono text-[10.5px] font-semibold uppercase tracking-wide text-[#94A3B8]">
                  {folder}
                </p>
                {group.map((file) => {
                  const isActive = file.path === selected;
                  return (
                    <button
                      key={file.path}
                      type="button"
                      onClick={() => setSelected(file.path)}
                      className={`flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-left font-mono text-[11.5px] transition-colors ${
                        isActive ? "bg-[#EAF4FF] text-[#0070E0]" : "text-[#334155] hover:bg-[#F2F8FF]"
                      }`}
                    >
                      <FileCode2 className="h-3.5 w-3.5 shrink-0 opacity-60" />
                      <span className="truncate">{file.path.split("/").pop()}</span>
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>
      </div>

      <CodeViewer file={active} />
    </div>
  );
}