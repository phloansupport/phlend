import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Menu, X } from "lucide-react";
import Logo from "@/components/zf/Logo";
import { returnToSearch, safeReturnTo } from "@/lib/authReturnTo";

const LINKS = [
  { href: "#how", label: "How it works" },
  { href: "#limit", label: "Limit check" },
  { href: "#security", label: "Security" },
  { href: "#faq", label: "FAQ" },
];

export default function LandingNav() {
  const returnTo = safeReturnTo();
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        solid || open
          ? "border-b border-white/10 bg-[#04162E]/92 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-[68px] w-full max-w-[1180px] items-center justify-between gap-4 px-5 sm:px-8">
        <Link to="/login" aria-label="PHLEND home">
          <Logo tone="dark" className="h-9 w-9" />
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="font-display text-[11px] font-medium uppercase tracking-[0.14em] text-white/70 transition-colors hover:text-white"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/login/email"
            search={returnToSearch(returnTo)}
            className="hidden rounded-full px-4 py-2.5 font-display text-[11px] font-medium uppercase tracking-[0.14em] text-white/80 transition-colors hover:text-white sm:inline-flex"
          >
            Log in
          </Link>
          <Link
            to="/register"
            search={returnToSearch(returnTo)}
            className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 font-display text-[11px] font-semibold uppercase tracking-[0.12em] text-[#05213F] transition-colors hover:bg-[#007DFE] hover:text-white"
          >
            Apply <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white md:hidden"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open ? (
        <nav className="border-t border-white/10 px-5 pb-5 pt-2 md:hidden">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="block border-b border-white/5 py-3 font-display text-[12px] uppercase tracking-[0.14em] text-white/75"
            >
              {link.label}
            </a>
          ))}
          <Link
            to="/login/email"
            search={returnToSearch(returnTo)}
            className="mt-3 block py-2 font-display text-[12px] uppercase tracking-[0.14em] text-white/75"
          >
            Log in
          </Link>
        </nav>
      ) : null}
    </header>
  );
}