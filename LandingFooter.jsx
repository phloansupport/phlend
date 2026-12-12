import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import Logo from "@/components/zf/Logo";
import { returnToSearch, safeReturnTo } from "@/lib/authReturnTo";

const COLUMNS = [
  {
    title: "Product",
    links: [
      { href: "#how", label: "How it works" },
      { href: "#limit", label: "Limit check" },
      { href: "#features", label: "Features" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "#security", label: "Security" },
      { href: "#faq", label: "FAQ" },
      { href: "#security", label: "Licences" },
    ],
  },
];

export default function LandingFooter() {
  const returnTo = safeReturnTo();

  return (
    <footer className="bg-[#04162E] text-white">
      <div className="mx-auto w-full max-w-[1180px] px-5 sm:px-8">
        <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#0A87FF] via-[#007DFE] to-[#0046A2] px-6 py-10 sm:px-10 sm:py-12">
          <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-white/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-10 h-56 w-56 rounded-full bg-[#8FD0FF]/25 blur-3xl" />
          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="font-display text-[10px] uppercase tracking-[0.2em] text-white/70">
                Ready when you are
              </p>
              <h2 className="mt-3 max-w-[520px] font-display text-[26px] font-bold leading-[1.08] tracking-[-0.03em] sm:text-[34px]">
                Open your PHLEND account in about three minutes
              </h2>
            </div>
            <Link
              to="/register"
              search={returnToSearch(returnTo)}
              className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-white px-7 font-display text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#05213F] transition-colors hover:bg-[#05213F] hover:text-white"
            >
              Apply now <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="grid gap-10 py-12 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <div>
            <Logo tone="dark" className="h-9 w-9" />
            <p className="mt-4 max-w-[320px] text-[12.5px] leading-relaxed text-white/55">
              PHLEND is a digital lending service for everyday Filipinos: a credit line you can draw in
              minutes and repay from your phone.
            </p>
            <p className="mt-4 max-w-[340px] text-[10.5px] leading-relaxed text-white/35">
              PHLEND is a registered lending company. Loan approval, limits and rates depend on your
              declared details and are confirmed after verification. Borrow responsibly.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6">
            {COLUMNS.map((column) => (
              <div key={column.title}>
                <p className="font-display text-[10px] uppercase tracking-[0.16em] text-white/40">
                  {column.title}
                </p>
                <ul className="mt-3 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        className="text-[12.5px] text-white/70 transition-colors hover:text-white"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                  <li>
                    <Link
                      to="/login/email"
                      search={returnToSearch(returnTo)}
                      className="text-[12.5px] text-white/70 transition-colors hover:text-white"
                    >
                      Log in
                    </Link>
                  </li>
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-white/10 py-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-display text-[10px] uppercase tracking-[0.14em] text-white/35">
            © 2026 PHLEND · Manila, Philippines
          </p>
          <p className="font-display text-[10px] uppercase tracking-[0.14em] text-white/35">
            Terms · Privacy · Responsible lending
          </p>
        </div>
      </div>
    </footer>
  );
}