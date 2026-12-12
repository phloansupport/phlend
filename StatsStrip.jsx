const STATS = [
  { value: "₱1,500", label: "Starting credit line" },
  { value: "3 min", label: "Average application" },
  { value: "5%", label: "Flat monthly rate" },
  { value: "3–12", label: "Months to repay" },
];

export default function StatsStrip() {
  return (
    <section className="relative z-10 -mt-px border-b border-[#E6EDF6] bg-white">
      <div className="mx-auto grid w-full max-w-[1180px] grid-cols-2 gap-y-8 px-5 py-10 sm:px-8 lg:grid-cols-4 lg:py-12">
        {STATS.map((stat) => (
          <div key={stat.label} className="border-[#E6EDF6] px-1 lg:border-l lg:pl-8 lg:first:border-l-0 lg:first:pl-0">
            <p className="font-display text-[26px] font-bold leading-none tracking-tight text-[#0B1B33] sm:text-[30px]">
              {stat.value}
            </p>
            <p className="mt-2 font-display text-[10px] uppercase tracking-[0.16em] text-[#8A94A6]">
              {stat.label}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}