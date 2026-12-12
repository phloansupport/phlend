const STYLES = {
  active: { label: "Active", className: "bg-[#E7F8EE] text-[#0B8A45]" },
  overdue: { label: "Overdue", className: "bg-[#FFF6E5] text-[#B26B00]" },
  closed: { label: "Closed", className: "bg-[#EEF2F7] text-[#5B6472]" },
  cancelled: { label: "Cancelled", className: "bg-[#FDECEA] text-[#C43B33]" },
};

export function isOverdue(loan) {
  if (loan?.status !== "active" || !loan?.due_date) return false;
  return new Date(loan.due_date).getTime() < Date.now();
}

export default function LoanStatus({ loan }) {
  const key = isOverdue(loan) ? "overdue" : loan?.status || "active";
  const style = STYLES[key] ?? STYLES.active;
  return (
    <span className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${style.className}`}>
      {style.label}
    </span>
  );
}