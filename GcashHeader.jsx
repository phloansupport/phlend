/** The blue gradient page header the lending console shares with the GCash-style app. */
export default function GcashHeader({ eyebrow, title, subtitle, action, children }) {
  return (
    <div className="relative overflow-hidden rounded-[28px] bg-[linear-gradient(135deg,#0A87FF_0%,#0A6BE0_58%,#0A4FB4_100%)] px-5 py-5 text-white shadow-[0_18px_38px_rgba(10,110,224,0.28)]">
      <span className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full bg-white/15 blur-2xl" />
      <span className="pointer-events-none absolute -bottom-20 -left-10 h-40 w-40 rounded-full bg-[#63C2FF]/25 blur-2xl" />

      <div className="relative flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          {eyebrow ? (
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-white/60">{eyebrow}</p>
          ) : null}
          <h1 className="mt-1 text-[22px] font-semibold leading-tight tracking-tight">{title}</h1>
          {subtitle ? <p className="mt-1 text-[12px] text-white/75">{subtitle}</p> : null}
        </div>
        {action}
      </div>

      {children ? <div className="relative mt-4">{children}</div> : null}
    </div>
  );
}