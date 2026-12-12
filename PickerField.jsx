import { useEffect, useMemo, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Field } from "@/components/borrower/apply/wizard/Field";

const normalize = (options) =>
  options.map((option) => (typeof option === "string" ? { value: option, label: option } : option));

/** GCash-style selection: a tap opens a bottom sheet with the choices. */
export default function PickerField({
  label,
  hint,
  value,
  onChange,
  options,
  placeholder = "Select",
  searchable = false,
  allowCustom = false,
  sheetTitle,
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const rows = useMemo(() => normalize(options), [options]);
  const selected = rows.find((row) => row.value === value);

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const filtered = useMemo(() => {
    const text = query.trim().toLowerCase();
    if (!text) return rows;
    return rows.filter((row) => row.label.toLowerCase().includes(text));
  }, [rows, query]);

  const custom = allowCustom ? query.trim() : "";
  const showCustom = Boolean(custom) && !rows.some((row) => row.label.toLowerCase() === custom.toLowerCase());

  const pick = (next) => {
    onChange(next);
    setOpen(false);
  };

  return (
    <Field label={label} hint={hint}>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`flex h-11 w-full items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-white px-3 text-left text-[13.5px] font-medium transition-all active:scale-[0.99] active:border-[#007DFE] ${
          selected ? "text-[#0F172A]" : "text-[#B3BAC3]"
        }`}
      >
        <span className="truncate">{selected?.label || placeholder}</span>
        <ChevronDown className="h-4 w-4 shrink-0 text-[#8A9099]" />
      </button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="bottom" className="mx-auto w-full max-w-[460px] rounded-t-[28px] border-0 p-0">
          <div className="flex flex-col">
            <div className="flex items-center justify-between px-5 pb-1 pt-4">
              <SheetTitle className="text-[14px] font-semibold text-[#0F172A]">{sheetTitle || label}</SheetTitle>
              <span className="mr-7 h-1 w-9 rounded-full bg-[#E2E8F0]" />
            </div>

            {searchable || allowCustom ? (
              <div className="mx-5 mb-2 mt-2 flex items-center gap-2 rounded-xl bg-[#F4F7FB] px-3">
                <Search className="h-4 w-4 shrink-0 text-[#8A9099]" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={allowCustom ? "Search or type your own" : "Search"}
                  className="h-10 w-full bg-transparent text-[13px] text-[#0F172A] outline-none placeholder:text-[#B3BAC3]"
                />
              </div>
            ) : null}

            <div className="max-h-[52vh] overflow-y-auto px-2 pb-6">
              {showCustom ? (
                <button
                  type="button"
                  onClick={() => pick(custom)}
                  className="mb-1 flex w-full items-center gap-2 rounded-xl bg-[#EAF2FF] px-3 py-3 text-left"
                >
                  <span className="text-[13px] font-semibold text-[#007DFE]">Use “{custom}”</span>
                </button>
              ) : null}

              {filtered.map((row) => {
                const active = row.value === value;
                return (
                  <button
                    key={row.value}
                    type="button"
                    onClick={() => pick(row.value)}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-3 text-left transition-colors ${
                      active ? "bg-[#F0F7FF]" : "active:bg-[#F4F7FB]"
                    }`}
                  >
                    <span className={`text-[13px] ${active ? "font-semibold text-[#007DFE]" : "font-medium text-[#0F172A]"}`}>
                      {row.label}
                    </span>
                    {active ? <Check className="h-4 w-4 shrink-0 text-[#007DFE]" /> : null}
                  </button>
                );
              })}

              {!filtered.length && !showCustom ? (
                <p className="px-3 py-8 text-center text-[12px] text-[#8A9099]">Nothing to show</p>
              ) : null}
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </Field>
  );
}