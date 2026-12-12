import { useEffect, useMemo, useRef, useState } from "react";
import { CalendarDays } from "lucide-react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Field } from "@/components/borrower/apply/wizard/Field";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const ITEM = 36;
const PAD = 72;

const pad2 = (value) => String(value).padStart(2, "0");
const daysIn = (year, month) => new Date(year, month, 0).getDate();

const parse = (value) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value ?? ""));
  if (!match) return null;
  return { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
};

const toValue = ({ year, month, day }) => `${year}-${pad2(month)}-${pad2(day)}`;

const pretty = (value) => {
  const date = parse(value);
  return date ? `${date.day} ${MONTHS[date.month - 1].slice(0, 3)} ${date.year}` : "";
};

function Wheel({ items, index, onIndex, wide = false }) {
  const ref = useRef(null);
  const timer = useRef(null);

  useEffect(() => {
    const node = ref.current;
    if (node) node.scrollTop = index * ITEM;
    // position once when the sheet opens
  }, []);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (Math.abs(node.scrollTop - index * ITEM) > 2) node.scrollTop = index * ITEM;
  }, [index]);

  const handleScroll = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const node = ref.current;
      if (!node) return;
      const next = Math.round(node.scrollTop / ITEM);
      onIndex(Math.max(0, Math.min(items.length - 1, next)));
    }, 80);
  };

  return (
    <div
      ref={ref}
      onScroll={handleScroll}
      className={`h-[180px] snap-y snap-mandatory overflow-y-auto overscroll-contain [&::-webkit-scrollbar]:hidden ${
        wide ? "flex-[1.6]" : "flex-1"
      }`}
      style={{ scrollbarWidth: "none" }}
    >
      <div style={{ height: PAD }} />
      {items.map((item, position) => (
        <div
          key={item}
          className={`flex h-9 snap-center items-center justify-center text-[13px] transition-all ${
            position === index ? "font-semibold text-[#007DFE]" : "text-[#8A9099]"
          }`}
        >
          {item}
        </div>
      ))}
      <div style={{ height: PAD }} />
    </div>
  );
}

/** GCash-style date selection: three scroll wheels with a highlighted centre band. */
export default function DateField({
  label,
  hint,
  value,
  onChange,
  placeholder = "Select date",
  maxDate,
  minYear = 1920,
  defaultYear,
}) {
  const [open, setOpen] = useState(false);

  const max = useMemo(() => {
    const parsed = parse(maxDate);
    if (parsed) return parsed;
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
  }, [maxDate]);

  const fallback = useMemo(
    () => ({ year: defaultYear ?? Math.min(max.year - 25, max.year), month: 1, day: 1 }),
    [defaultYear, max.year],
  );

  const [draft, setDraft] = useState(() => parse(value) || fallback);

  useEffect(() => {
    if (open) setDraft(parse(value) || fallback);
    // reset the wheels each time the sheet opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const years = useMemo(() => {
    const rows = [];
    for (let year = max.year; year >= minYear; year -= 1) rows.push(year);
    return rows;
  }, [max.year, minYear]);

  const yearIndex = Math.max(0, years.indexOf(draft.year));
  const monthIndex = draft.month - 1;
  const dayTotal = daysIn(draft.year, draft.month);
  const days = Array.from({ length: dayTotal }, (_, index) => index + 1);
  const dayIndex = Math.min(draft.day, dayTotal) - 1;

  const chooseYear = (position) => {
    const year = years[position];
    setDraft((current) => ({ ...current, year, day: Math.min(current.day, daysIn(year, current.month)) }));
  };

  const chooseMonth = (position) => {
    const month = position + 1;
    setDraft((current) => ({ ...current, month, day: Math.min(current.day, daysIn(current.year, month)) }));
  };

  const chooseDay = (position) => {
    setDraft((current) => ({ ...current, day: position + 1 }));
  };

  const confirm = () => {
    const picked = toValue(draft);
    const capped =
      draft.year > max.year ||
      (draft.year === max.year && (draft.month > max.month || (draft.month === max.month && draft.day > max.day)))
        ? toValue(max)
        : picked;
    onChange(capped);
    setOpen(false);
  };

  return (
    <Field label={label} hint={hint}>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`flex h-11 w-full items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-white px-3 text-left text-[13.5px] font-medium transition-all active:scale-[0.99] active:border-[#007DFE] ${
          value ? "text-[#0F172A]" : "text-[#B3BAC3]"
        }`}
      >
        <span className="truncate">{value ? pretty(value) : placeholder}</span>
        <CalendarDays className="h-4 w-4 shrink-0 text-[#8A9099]" />
      </button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="bottom" className="mx-auto w-full max-w-[460px] rounded-t-[28px] border-0 p-0">
          <div className="px-5 pb-6 pt-4">
            <div className="flex items-center justify-between">
              <SheetTitle className="text-[14px] font-semibold text-[#0F172A]">{label || "Select date"}</SheetTitle>
              <span className="mr-7 h-1 w-9 rounded-full bg-[#E2E8F0]" />
            </div>

            <div className="relative mt-4 overflow-hidden rounded-2xl bg-white">
              <div className="pointer-events-none absolute inset-x-0 top-[72px] h-9 rounded-xl border-y border-[#EAF2FF] bg-[#F0F7FF]" />
              <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-white to-transparent" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white to-transparent" />

              <div className="relative flex gap-1">
                <Wheel items={MONTHS} index={monthIndex} onIndex={chooseMonth} wide />
                <Wheel items={days} index={dayIndex} onIndex={chooseDay} />
                <Wheel items={years} index={yearIndex} onIndex={chooseYear} />
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex-1 rounded-full border border-[#E2E8F0] bg-white py-3 text-[13px] font-semibold text-[#5B6472]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirm}
                className="flex-1 rounded-full bg-[#007DFE] py-3 text-[13px] font-semibold text-white shadow-[0_8px_18px_rgba(0,125,254,0.28)]"
              >
                Done
              </button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </Field>
  );
}