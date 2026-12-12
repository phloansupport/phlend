import { peso } from "@/lib/format";

function Row({ label, value, strong = false }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <dt className="text-[12px] text-[#8A9099]">{label}</dt>
      <dd
        className={`text-right text-[12px] ${
          strong ? "font-semibold text-[#1A1A1A]" : "font-medium text-[#3A3F47]"
        }`}
      >
        {value}
      </dd>
    </div>
  );
}

export default function QrReceiptDetails({ txn, serviceName }) {
  const when = txn?.created_date
    ? new Date(txn.created_date).toLocaleString("en-PH", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";
  const total = Number(txn?.amount ?? 0) + Number(txn?.fee ?? 0);

  return (
    <dl className="mt-5 divide-y divide-[#EDF0F4] rounded-xl bg-[#F7F9FC] px-4 py-1">
      <Row label="Amount" value={peso(txn?.amount)} />
      <Row label="Payment Method" value={serviceName ?? "—"} />
      <Row label="Transfer Fee" value={peso(txn?.fee)} />
      <Row label="Total Amount Sent" value={peso(total)} strong />
      <Row label="Date & Time" value={when} />
      <Row label="Reference No." value={txn?.reference ?? "—"} />
    </dl>
  );
}