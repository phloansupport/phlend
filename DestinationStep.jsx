import { useEffect, useState } from "react";
import { ArrowLeft, Search, ShieldAlert } from "lucide-react";
import { phDisburseOptions } from "@/lib/loan-fns";
import InstitutionList from "@/components/borrower/disburse/InstitutionList";
import { peso } from "@/lib/format";

const TABS = [
  { id: "ewallet", label: "E-wallet" },
  { id: "bank", label: "Bank" },
];

/** Pick an e-wallet or bank, then the account the money should land in. */
export default function DestinationStep({ quote, borrowerName, onBack, onSubmit, busy, error }) {
  const [tab, setTab] = useState("ewallet");
  const [options, setOptions] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [account, setAccount] = useState("");

  useEffect(() => {
    let alive = true;
    phDisburseOptions()
      .then((result) => alive && setOptions(result))
      .catch((err) => alive && setLoadError(err?.message || "We could not load the payout list."))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  const items = (options?.[tab] ?? []).filter((item) =>
    item.name.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const ready = selected && account.replace(/\D/g, "").length >= 6;

  const choose = (item) => {
    setSelected(item);
    setAccount("");
  };

  const changeTab = (id) => {
    setTab(id);
    setSelected(null);
    setAccount("");
    setSearch("");
  };

  return (
    <div className="space-y-3">
      <div className="rounded-3xl bg-white p-4 shadow-[0_12px_30px_rgba(0,60,140,0.10)]">
        <p className="text-[13px] font-semibold text-[#0F172A]">Where should we send it?</p>
        <p className="mt-0.5 text-[11px] text-[#8A9099]">{peso(quote.net_proceeds)} will be sent to your account.</p>

        <div className="mt-3 grid grid-cols-2 gap-1 rounded-full bg-[#F1F6FC] p-1">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => changeTab(item.id)}
              className={`rounded-full py-2 text-[12.5px] font-semibold transition ${
                tab === item.id ? "bg-white text-[#0071E3] shadow-[0_2px_8px_rgba(15,23,42,0.10)]" : "text-[#64748B]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="mt-3 flex items-center gap-2 rounded-full border border-[#E2E8F0] bg-[#F8FAFD] px-3">
          <Search className="h-4 w-4 shrink-0 text-[#8A9099]" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={tab === "ewallet" ? "Search e-wallets" : "Search banks"}
            aria-label="Search"
            className="h-10 w-full bg-transparent text-[12.5px] text-[#0F172A] outline-none placeholder:text-[#B4BAC3]"
          />
        </div>

        <div className="mt-1">
          <InstitutionList
            items={items}
            selectedKey={selected?.key}
            onSelect={choose}
            loading={loading}
            error={loadError}
            emptyText="No matches. Try another name."
          />
        </div>
      </div>

      {selected ? (
        <div className="rounded-3xl bg-white p-4 shadow-[0_12px_30px_rgba(0,60,140,0.10)]">
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-semibold text-[#0F172A]">
              {selected.kind === "ewallet" ? "E-wallet" : "Bank"} account
            </p>
            <button
              type="button"
              onClick={() => choose(null)}
              className="text-[11.5px] font-semibold text-[#0071E3]"
            >
              Change
            </button>
          </div>

          <label htmlFor="payout-account" className="mt-3 block text-[11px] font-semibold uppercase tracking-wide text-[#7C8697]">
            {selected.kind === "ewallet" ? "Mobile number or account number" : "Account number"}
          </label>
          <input
            id="payout-account"
            value={account}
            onChange={(event) => setAccount(event.target.value.replace(/[^0-9]/g, "").slice(0, 20))}
            inputMode="numeric"
            placeholder="09XXXXXXXXX"
            className="mt-1.5 h-12 w-full rounded-2xl border border-[#E2E8F0] bg-[#F8FAFD] px-3.5 font-display text-[15px] font-semibold tracking-wide text-[#0F172A] outline-none focus:border-[#007DFE] focus:bg-white"
          />
          <p className="mt-2 text-[10.5px] text-[#8A9099]">
            Account name: <span className="font-semibold text-[#475569]">{borrowerName}</span>
          </p>

          <p className="mt-2 inline-flex items-start gap-1.5 text-[10px] leading-relaxed text-[#8A9099]">
            <ShieldAlert className="mt-0.5 h-3 w-3 shrink-0 text-[#C99A2E]" />
            Check the number carefully. Money sent to a wrong account cannot be recalled.
          </p>
        </div>
      ) : null}

      {error ? (
        <p className="rounded-2xl border border-[#F6D3CF] bg-[#FDECEA] px-3.5 py-2.5 text-[11.5px] leading-relaxed text-[#C43B33]">
          {error}
        </p>
      ) : null}

      <div className="flex gap-2">
        <button
          type="button"
          onClick={onBack}
          className="flex h-12 items-center justify-center gap-1.5 rounded-full border border-[#D7E6FA] px-4 text-[13px] font-semibold text-[#0071E3]"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        <button
          type="button"
          disabled={!ready || busy}
          onClick={() =>
            onSubmit({
              institution_name: selected.name,
              institution_code: selected.code || "",
              rail: selected.rail,
              account_number: account,
            })
          }
          className="h-12 flex-1 rounded-full bg-gradient-to-r from-[#0A87FF] to-[#0062D6] text-[13.5px] font-semibold text-white shadow-[0_10px_22px_rgba(0,110,230,0.28)] transition active:scale-[0.99] disabled:opacity-50"
        >
          {busy ? "Sending your funds" : `Send ${peso(quote.net_proceeds)}`}
        </button>
      </div>
    </div>
  );
}