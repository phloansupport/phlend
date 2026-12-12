import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search, ShieldCheck } from "lucide-react";
import { base44 } from "@/api/base44Client";
import PartnerCard from "@/components/borrower/PartnerCard";

export const Route = createFileRoute("/app/partners")({
  head: () => ({ meta: [{ title: "Partner lenders · PHLEND" }] }),
  component: PartnersPage,
});

function PartnersPage() {
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [term, setTerm] = useState("");

  useEffect(() => {
    let active = true;
    base44.entities.Partner.filter({ status: "active" }, { sort: "sort_order", limit: 50 })
      .then((page) => {
        if (active) setPartners(page?.items ?? []);
      })
      .catch(() => {
        if (active) setPartners([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const needle = term.trim().toLowerCase();
  const shown = needle
    ? partners.filter((row) =>
        `${row.name} ${row.tagline} ${row.description}`.toLowerCase().includes(needle),
      )
    : partners;

  return (
    <div className="pb-6">
      <header className="rounded-b-[28px] bg-gradient-to-b from-[#1E90FF] to-[#0067D6] px-5 pb-8 pt-6 text-white">
        <p className="text-[11px] uppercase tracking-[0.16em] text-white/70">PHLEND partners</p>
        <h1 className="mt-1 text-[20px] font-semibold">Other lenders to try</h1>
        <p className="mt-1 text-[12px] leading-relaxed text-white/80">
          Not approved with PHLEND? Apply directly with an SEC-registered partner lender.
        </p>
      </header>

      <div className="px-4 pt-4">
        <div className="flex items-center gap-2 rounded-full border border-[#E2E8F0] bg-white px-3.5 py-2.5">
          <Search className="h-4 w-4 text-[#8A9099]" />
          <input
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Search partner lenders"
            className="w-full bg-transparent text-[13px] text-[#0F172A] outline-none placeholder:text-[#98A0A9]"
          />
        </div>
      </div>

      <div className="space-y-2.5 px-4 pt-3">
        {loading ? (
          <p className="rounded-2xl bg-white px-4 py-8 text-center text-[12px] text-[#8A9099]">
            Loading partner lenders…
          </p>
        ) : shown.length === 0 ? (
          <p className="rounded-2xl bg-white px-4 py-8 text-center text-[12px] text-[#8A9099]">
            No partner matches “{term.trim()}”.
          </p>
        ) : (
          shown.map((partner) => <PartnerCard key={partner.id} partner={partner} />)
        )}
      </div>

      <p className="mx-4 mt-4 flex items-start gap-1.5 rounded-xl bg-[#F5F9FF] px-3 py-2.5 text-[10px] leading-relaxed text-[#5B6472]">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#007DFE]" />
        PHLEND only lists lending companies registered with the SEC. Approval, rates and terms are set by each
        partner, not by PHLEND.
      </p>
    </div>
  );
}