import { ArrowUpRight } from "lucide-react";
import { Image } from "@/components/ui/image";
import { peso } from "@/lib/format";

const initials = (name) =>
  String(name || "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

export default function PartnerCard({ partner }) {
  const link = partner.apply_url || partner.website_url || "";

  return (
    <div className="rounded-2xl bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.05)]">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#EAF2FF] text-[13px] font-bold text-[#007DFE]">
          {partner.logo_url ? (
            <Image src={partner.logo_url} alt={partner.name} className="h-full w-full" fittingType="fit" />
          ) : (
            initials(partner.name)
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="truncate text-[14px] font-semibold text-[#0F172A]">{partner.name}</p>
            {partner.interest_rate ? (
              <span className="shrink-0 rounded-full bg-[#EAF2FF] px-2 py-0.5 text-[10px] font-semibold text-[#007DFE]">
                {partner.interest_rate}% / mo
              </span>
            ) : null}
          </div>
          <p className="mt-0.5 truncate text-[11px] text-[#8A9099]">{partner.tagline}</p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5 text-[10px] font-medium text-[#5B6472]">
        {partner.max_amount ? (
          <span className="rounded-full bg-[#F5F9FF] px-2 py-1">
            {peso(partner.min_amount)} – {peso(partner.max_amount)}
          </span>
        ) : null}
        {partner.max_term_months ? (
          <span className="rounded-full bg-[#F5F9FF] px-2 py-1">up to {partner.max_term_months} months</span>
        ) : null}
        {partner.sec_permit ? (
          <span className="rounded-full bg-[#EAF7EF] px-2 py-1 text-[#0F7A45]">{partner.sec_permit}</span>
        ) : null}
      </div>

      {link ? (
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 flex items-center justify-center gap-1 rounded-full border border-[#007DFE] py-2 text-[12px] font-semibold text-[#007DFE]"
        >
          Apply with {String(partner.name).split(" ")[0]}
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      ) : null}
    </div>
  );
}