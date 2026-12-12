import { peso } from "@/lib/format";

export default function ProfileStats({ loans = [], repayments = [] }) {
  const active = loans.filter((loan) => loan.status === "active");
  const outstanding = active.reduce((sum, loan) => sum + Number(loan.balance || 0), 0);
  const paid = repayments.reduce((sum, row) => sum + Number(row.amount || 0), 0);

  const items = [
    { label: "Active loans", value: String(active.length) },
    { label: "Outstanding", value: peso(outstanding) },
    { label: "Paid to date", value: peso(paid) },
  ];

  return (
    <div className="grid grid-cols-3 gap-2">
      {items.map((item) => (
        <div key={item.label} className="rounded-xl bg-[#F5F8FC] px-2 py-2.5 text-center">
          <p className="text-[9px] uppercase tracking-[0.1em] text-[#8A9099]">{item.label}</p>
          <p className="mt-1 truncate text-[13px] font-semibold text-[#0F172A]">{item.value}</p>
        </div>
      ))}
    </div>
  );
}