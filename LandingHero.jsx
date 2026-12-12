import { Link } from "@tanstack/react-router";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { returnToSearch, safeReturnTo } from "@/lib/authReturnTo";

const HERO_IMAGE =
  "https://media.base44.com/images/public/6b1caf609440ad6780bd1d7c/d11f8dd4e17d0c3c827559460a4d13c1_generated_image.png";

const css = `
.plh {
  position: relative;
  isolation: isolate;
  container-type: inline-size;
  width: 100%;
  min-height: 100vh;
  min-height: 100svh;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
  padding: 120px clamp(20px, 4vw, 32px) clamp(56px, 8vw, 104px);
  background: #05213F;
  overflow: hidden;
}
.plh *, .plh *::before, .plh *::after { box-sizing: border-box; }
.plh-bg {
  position: absolute; inset: 0; width: 100%; height: 100%;
  object-fit: cover; object-position: center;
  z-index: -2; display: block;
  transform: scale(1.07); transform-origin: center;
  animation: plh-drift 28s ease-in-out infinite;
}
.plh-veil {
  position: absolute; inset: 0; z-index: -1;
  background:
    radial-gradient(120% 80% at 50% 108%, rgba(0, 125, 254, 0.42) 0%, rgba(3, 18, 38, 0) 62%),
    linear-gradient(180deg, rgba(4, 20, 42, 0.82) 0%, rgba(4, 20, 42, 0.30) 34%, rgba(3, 16, 34, 0.62) 76%, rgba(3, 15, 32, 0.95) 100%);
}
@keyframes plh-drift {
  0%   { transform: scale(1.07) translate(0, 0); }
  33%  { transform: scale(1.1) translate(-1.4%, -0.9%); }
  66%  { transform: scale(1.08) translate(1.1%, 0.8%); }
  100% { transform: scale(1.07) translate(0, 0); }
}
.plh-inner {
  position: relative;
  width: 100%;
  max-width: 1180px;
  margin-inline: auto;
  text-align: center;
}
.plh-eyebrow {
  display: inline-flex; align-items: center; gap: 8px;
  margin: 0 0 clamp(18px, 2.4vw, 26px);
  padding: 7px 14px 7px 11px;
  border: 1px solid rgba(255, 255, 255, 0.22);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(10px);
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 10.5px; font-weight: 500;
  letter-spacing: 0.16em; text-transform: uppercase;
  color: #CFE5FF;
}
.plh-dot {
  width: 6px; height: 6px; border-radius: 999px;
  background: #58E0A8; box-shadow: 0 0 0 4px rgba(88, 224, 168, 0.16);
}
.plh-title {
  margin: 0 auto;
  max-width: 900px;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-weight: 500;
  color: #FFFFFF;
  font-size: clamp(2.15rem, min(8.1cqi, 12svh), 6.1rem);
  line-height: 0.94;
  letter-spacing: -0.06em;
  text-transform: uppercase;
}
.plh-line { display: block; }
.plh-word { display: inline-block; }
.plh-ltr {
  display: inline-block;
  transition: color 0.25s ease, text-shadow 0.25s ease;
}
.plh-ltr:hover {
  color: #BFE2FF;
  text-shadow: 0 0 24px rgba(160, 212, 255, 0.55);
}
.plh-body {
  margin: clamp(16px, 2vw, 22px) auto 0;
  max-width: 34rem;
  font-family: 'Inter', system-ui, sans-serif;
  font-size: clamp(0.95rem, 1.15cqi, 1.0625rem);
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.8);
}
.plh-ctas {
  margin-top: clamp(26px, 3.4vw, 38px);
  display: flex; flex-wrap: wrap; gap: 12px; justify-content: center;
}
.plh-cta {
  display: inline-flex; align-items: center; justify-content: center; gap: 9px;
  min-height: 50px; padding: 0 26px;
  border-radius: 999px;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 12px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase;
  text-decoration: none;
  transition: transform 0.22s ease, background-color 0.22s ease, color 0.22s ease, border-color 0.22s ease;
}
.plh-cta-solid { background: #FFFFFF; color: #05213F; border: 1px solid #FFFFFF; }
.plh-cta-solid:hover { background: #007DFE; border-color: #007DFE; color: #FFFFFF; transform: translateY(-2px); }
.plh-cta-ghost { background: transparent; color: #F1F7FF; border: 1px solid rgba(255, 255, 255, 0.42); }
.plh-cta-ghost:hover { background: rgba(255, 255, 255, 0.12); border-color: #FFFFFF; transform: translateY(-2px); }
.plh-trust {
  margin-top: clamp(22px, 2.8vw, 32px);
  display: flex; flex-wrap: wrap; align-items: center; justify-content: center;
  gap: 8px 18px;
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase;
  color: rgba(255, 255, 255, 0.58);
}
.plh-trust span { display: inline-flex; align-items: center; gap: 6px; }
@keyframes plh-rise {
  from { opacity: 0; transform: translateY(22px); }
  to { opacity: 1; transform: translateY(0); }
}
.plh-eyebrow, .plh-title, .plh-body, .plh-ctas, .plh-trust {
  animation: plh-rise 0.85s cubic-bezier(0.2, 0.7, 0.2, 1) both;
}
.plh-eyebrow { animation-delay: 0.05s; }
.plh-title { animation-delay: 0.16s; }
.plh-body { animation-delay: 0.3s; }
.plh-ctas { animation-delay: 0.42s; }
.plh-trust { animation-delay: 0.54s; }
@media (prefers-reduced-motion: reduce) {
  .plh-bg { animation: none; transform: scale(1.03); }
  .plh-eyebrow, .plh-title, .plh-body, .plh-ctas, .plh-trust { animation: none; }
}
`;

function Letters({ text }) {
  const words = text.split(" ");
  return words.map((word, wi) => (
    <span key={`${word}-${wi}`}>
      <span className="plh-word">
        {Array.from(word).map((char, ci) => (
          <span key={ci} className="plh-ltr">
            {char}
          </span>
        ))}
      </span>
      {wi < words.length - 1 ? " " : null}
    </span>
  ));
}

export default function LandingHero() {
  const returnTo = safeReturnTo();

  return (
    <section className="plh" aria-label="PHLEND">
      <style>{css}</style>
      <img className="plh-bg" src={HERO_IMAGE} alt="" aria-hidden="true" fetchPriority="high" />
      <div className="plh-veil" aria-hidden="true" />

      <div className="plh-inner">
        <p className="plh-eyebrow">
          <span className="plh-dot" aria-hidden="true" />
          SEC-registered digital lending
        </p>

        <h1 className="plh-title">
          <span className="plh-line">
            <Letters text="CREDIT THAT" />
          </span>
          <span className="plh-line">
            <Letters text="MOVES WITH YOU" />
          </span>
        </h1>

        <p className="plh-body">
          PHLEND gives everyday Filipinos a credit line they can draw in minutes and repay from their
          phone. No payslips, no branch visits, no hidden fees.
        </p>

        <div className="plh-ctas">
          <Link to="/register" search={returnToSearch(returnTo)} className="plh-cta plh-cta-solid">
            Apply in 3 minutes <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link to="/login/email" search={returnToSearch(returnTo)} className="plh-cta plh-cta-ghost">
            Log in
          </Link>
        </div>

        <div className="plh-trust">
          <span>
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> Regulated rates
          </span>
          <span>No collateral</span>
          <span>Data privacy compliant</span>
        </div>
      </div>
    </section>
  );
}