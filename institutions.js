/**
 * PayMongo receiving institutions: brand metadata for the payout directory.
 * BICs are the provider codes returned by GET /v1/wallets/receiving_institutions
 * (instapay + pesonet). `domain` lets the directory show the brand's real logo;
 * institutions with no published site fall back to a monogram tile.
 */

import { EXTRA_DOMAINS } from "@/lib/institution-domains-extra";

const META = {
  /* e-wallets, EMIs and cash-in networks */
  GXCHPHM2XXX: { domain: "gcash.com", kind: "ewallet" },
  PAPHPHM1XXX: { domain: "maya.ph", kind: "ewallet" },
  MYDBPHM2XXX: { domain: "maya.ph", kind: "bank" },
  MYYAPHM2XXX: { domain: "maya.ph", kind: "bank" },
  GPNEPHM2XXX: { domain: "grab.com", kind: "ewallet" },
  SHPHPHM2XXX: { domain: "shopeepay.ph", kind: "ewallet" },
  DCPHPHM1XXX: { domain: "coins.ph", kind: "ewallet" },
  AUBALIPHXXX: { domain: "alipay.com", kind: "ewallet" },
  CIYCPHM2XXX: { domain: "bayad.com", kind: "ewallet" },
  PDAXPHM2XXX: { domain: "pdax.ph", kind: "ewallet" },
  SRCPPHM2XXX: { domain: "starpay.com.ph", kind: "ewallet" },
  TRXPPHM2XXX: { domain: "traxionpay.com", kind: "ewallet" },
  TAYOPHM2XXX: { domain: "tayocash.com", kind: "ewallet" },
  IREMPHM2XXX: { domain: "iremit.com", kind: "ewallet" },
  LFSHPHM2XXX: { domain: "luluexchange.com", kind: "ewallet" },
  TRWIPHM2XXX: { domain: "wise.com", kind: "ewallet" },
  PAEYPHM2XXX: { domain: "paymongo.com", kind: "ewallet" },
  BFSRPHM2XXX: { kind: "ewallet" },
  EAGMPHM2XXX: { kind: "ewallet" },
  MAYCPHM2XXX: { kind: "ewallet" },
  OMNPPHM2XXX: { kind: "ewallet" },
  PPBIPHM2XXX: { kind: "ewallet" },
  PEBZPHM2XXX: { kind: "ewallet" },
  PPSFPHM2XXX: { kind: "ewallet" },
  SPEYPHM2XXX: { kind: "ewallet" },
  TOKTPHM2XXX: { kind: "ewallet" },
  TOPJPHM2XXX: { kind: "ewallet" },
  TFSHPHM1XXX: { kind: "ewallet" },
  USMEPHM2XXX: { kind: "ewallet" },
  ZBTEPHM2XXX: { kind: "ewallet" },

  /* digital banks */
  GOTYPHM2XXX: { domain: "gotyme.com.ph", kind: "bank" },
  LAUIPHM2XXX: { domain: "maribank.ph", kind: "bank" },
  TDBIPHM2XXX: { domain: "tonikbank.com", kind: "bank" },
  TODGPHM2XXX: { domain: "tonikbank.com", kind: "bank" },
  UNODPHM2XXX: { domain: "uniondigitalbank.io", kind: "bank" },
  OWNBPHM2XXX: { domain: "ownbank.com.ph", kind: "bank" },
  OWNOPHM2XXX: { domain: "ownbank.com.ph", kind: "bank" },
  SLRNPHM2XXX: { domain: "salmon.ph", kind: "bank" },
  CIPHPHMMXXX: { domain: "cimb.com.ph", kind: "bank" },

  /* universal, commercial and thrift banks */
  BNORPHMMXXX: { domain: "bdo.com.ph", kind: "bank" },
  ONNRPHM1XXX: { domain: "bdonetworkbank.com", kind: "bank" },
  BOPIPHMMXXX: { domain: "bpi.com.ph", kind: "bank" },
  BPDIPHM1XXX: { domain: "bpi.com.ph", kind: "bank" },
  MBTCPHMMXXX: { domain: "metrobank.com.ph", kind: "bank" },
  TLBPPHMMXXX: { domain: "landbank.com", kind: "bank" },
  DBPBPHMMXXX: { domain: "dbp.ph", kind: "bank" },
  PNBMPHMMTOD: { domain: "pnb.com.ph", kind: "bank" },
  PNBMPHMMXXX: { domain: "pnb.com.ph", kind: "bank" },
  SETCPHMMXXX: { domain: "securitybank.com", kind: "bank" },
  SETCPHMM000: { domain: "securitybank.com", kind: "bank" },
  UBPHPHMMXXX: { domain: "unionbankph.com", kind: "bank" },
  RCBCPHMMXXX: { domain: "rcbc.com", kind: "bank" },
  CHBKPHMMXXX: { domain: "chinabank.ph", kind: "bank" },
  CHSVPHM1XXX: { domain: "chinabank.ph", kind: "bank" },
  EWBCPHMMXXX: { domain: "eastwestbanker.com", kind: "bank" },
  EAWRPHM2XXX: { domain: "eastwestbanker.com", kind: "bank" },
  PHSBPHMMXXX: { domain: "psbank.com.ph", kind: "bank" },
  PPBUPHMMXXX: { domain: "pbb.com.ph", kind: "bank" },
  PABIPHMMXXX: { domain: "bankcom.com.ph", kind: "bank" },
  CPHIPHMMXXX: { domain: "pbcom.com.ph", kind: "bank" },
  AUBKPHMMXXX: { domain: "aub.com.ph", kind: "bank" },
  MKRUPHM1XXX: { domain: "bankofmakati.com.ph", kind: "bank" },
  ALKBPHM2XXX: { domain: "allbank.ph", kind: "bank" },
  OPDVPHM1XXX: { domain: "allbank.ph", kind: "bank" },
  PHVBPHMMXXX: { domain: "pvbank.com.ph", kind: "bank" },
  PHTBPHMMXXX: { domain: "philtrust.com", kind: "bank" },
  CIVAPHM1XXX: { domain: "citysavingsbank.com", kind: "bank" },
  CELRPHM1XXX: { domain: "cebuanalhuillier.com", kind: "bank" },
  CBMFPHM1XXX: { domain: "cardmri.com", kind: "bank" },
  CAMZPHM2XXX: { domain: "cardmri.com", kind: "bank" },
  CRMHPHM1XXX: { domain: "cardmri.com", kind: "bank" },
  EQSNPHM1XXX: { domain: "equicomsavingsbank.com", kind: "bank" },
  MAARPHM1XXX: { domain: "malayanbank.com", kind: "bank" },
  STLAPH22XXX: { domain: "sterlingbankasia.com", kind: "bank" },
  ROBPPHMQXXX: { domain: "robinsonsbank.com.ph", kind: "bank" },
  UCSVPHM1XXX: { domain: "ucpb.com.ph", kind: "bank" },
  UCPBPHMMXXX: { domain: "ucpb.com.ph", kind: "bank" },
  MBBEPHMMXXX: { domain: "maybank.com.ph", kind: "bank" },
  AIIPPHM1XXX: { domain: "alamanahbank.gov.ph", kind: "bank" },
  KARUPHM1XXX: { domain: "bangkokabayan.com", kind: "bank" },
  CNRLPHM1XXX: { domain: "cantilanbank.com", kind: "bank" },
  RUCAPHM1XXX: { domain: "camaligbank.com", kind: "bank" },
  RARLPHM1XXX: { domain: "rangaybank.com", kind: "bank" },

  /* foreign banks on PESOnet */
  ANZBPHMXXXX: { domain: "anz.com", kind: "bank" },
  BKKBPHMMXXX: { domain: "bangkokbank.com", kind: "bank" },
  BOFAPH2XXXX: { domain: "bankofamerica.com", kind: "bank" },
  BKCHPHMMXXX: { domain: "bankofchina.com", kind: "bank" },
  UWCBPHMMXXX: { domain: "cathaybk.com.tw", kind: "bank" },
  CITIPHMXXXX: { domain: "citibank.com", kind: "bank" },
  CTCBPHMMXXX: { domain: "ctbcbank.com.ph", kind: "bank" },
  DEUTPHMMXXX: { domain: "db.com", kind: "bank" },
  HSBCPHMMXXX: { domain: "hsbc.com.ph", kind: "bank" },
  ICBKPHMMXXX: { domain: "icbc.com.cn", kind: "bank" },
  IBKOPHMMXXX: { domain: "ibk.co.kr", kind: "bank" },
  INGBPHMMRTL: { domain: "ing.com", kind: "bank" },
  CHASPHMMXXX: { domain: "jpmorgan.com", kind: "bank" },
  KOEXPHMMXXX: { domain: "kebhana.com", kind: "bank" },
  ICBCPHMMXXX: { domain: "megabank.com.tw", kind: "bank" },
  MHCBPHMMXXX: { domain: "mizuhogroup.com", kind: "bank" },
  BOTKPHMMXXX: { domain: "mufg.jp", kind: "bank" },
  SCBLPHMMXXX: { domain: "sc.com", kind: "bank" },
  SHBKPHMMXXX: { domain: "shinhan.com", kind: "bank" },
  SMBCPHMMXXX: { domain: "smbc.co.jp", kind: "bank" },
  UOVBPHMMXXX: { domain: "uob.com.sg", kind: "bank" },
};

/* Domains confirmed against the live PayMongo directory in a second pass. */
Object.assign(META, {
  TOKTPHM2XXX: { domain: "toktok.ph", kind: "ewallet" },
  MAYCPHM2XXX: { domain: "marcopay.com", kind: "ewallet" },
  ZBTEPHM2XXX: { domain: "juancash.com", kind: "ewallet" },
  TFSHPHM1XXX: { domain: "toyotafinancial.ph", kind: "ewallet" },
  PPSFPHM2XXX: { domain: "palawanpay.com", kind: "ewallet" },
  CIPHPHMMXXX: { domain: "cimb.com", kind: "bank" },
  BKCHPHMMXXX: { domain: "boc.cn", kind: "bank" },
  LOLPPHM2XXX: { domain: "lolcbank.com.ph", kind: "bank" },
  PASVPHM1XXX: { domain: "pacificace.com.ph", kind: "bank" },
  COUKPHM1XXX: { domain: "topbank.com.ph", kind: "bank" },
  MVRSPHM2XXX: { domain: "mvsmbank.com", kind: "bank" },
  FIOOPHM1XXX: { domain: "fcb.com.ph", kind: "bank" },
  MRTCPHM1XXX: { domain: "bangkomabuhay.com", kind: "bank" },
  TYBKPHMMXXX: { domain: "yuanta.com.ph", kind: "bank" },
  LUDVPHM1XXX: { domain: "luzonbank.com", kind: "bank" },
  DUMTPHM1XXX: { domain: "dungganonbank.com", kind: "bank" },
  RUATPHM1XXX: { domain: "bayanihanbank.com", kind: "bank" },
  BORRPHM1XXX: { domain: "bankofflorida.ph", kind: "bank" },
  WEDVPHM1XXX: { domain: "wealthbank.ph", kind: "bank" },
  UNOBPHM2XXX: { domain: "unobank.com.ph", kind: "bank" },
  PSCOPHM1XXX: { domain: "producersbank.com.ph", kind: "bank" },
});

/* Domains found on the web for the institutions that had none; never override a known one. */
for (const [code, meta] of Object.entries(EXTRA_DOMAINS)) {
  if (!META[code]) META[code] = meta;
}

/* Brand logos uploaded by the operator, used instead of a favicon lookup. */
const BRAND_LOGOS = {
  ALKBPHM2XXX: "https://media.base44.com/images/public/6b14d0da0fbc5678fdb8771c/19df92331f0b8657d4ebacb240cfc7c1_allbank-logo.jpg",
  OPDVPHM1XXX: "https://media.base44.com/images/public/6b14d0da0fbc5678fdb8771c/19df92331f0b8657d4ebacb240cfc7c1_allbank-logo.jpg",
  CIVAPHM1XXX: "https://media.base44.com/images/public/6b14d0da0fbc5678fdb8771c/5b46bb062a55d46dc01257a62f7d4687_citysavings-logo.png",
  AIIPPHM1XXX: "https://media.base44.com/images/public/6b14d0da0fbc5678fdb8771c/fdc8af10ce1f33575dabf7478ed01ae8_amanah-logo.png",
  LESIPHM1XXX: "https://media.base44.com/images/public/6b14d0da0fbc5678fdb8771c/8a02198a91831be194950d7bf0374f79_legazpi-logo.jpg",
  RUBTPHM2XXX: "https://media.base44.com/images/public/6b14d0da0fbc5678fdb8771c/89c59d04cfba150dce5c475b67ede53a_summit-logo.png",
};

/* Institutions without a published brand mark, kept out of the directory. */
const EXCLUDED_CODES = new Set([
  "BIURPHM2XXX", // Binan Rural Bank
  "GARKPHM1XXX", // Gateway Rural Bank
  "GRBUPHM1XXX", // Guagua Rural Bank
  "IORUPHM1XXX", // Innovative Bank
  "LPCRPHM2XXX", // Laguna Prestige
  "MOMLPHM2XXX", // Money Mall Rural Bank
  "RUBUPHM2XXX", // North Star Bank
  "VGBCPHM1XXX", // VBANK Rural Banking
  "ZARUPHM1XXX", // Zambales Rural Bank
  "CUOBPHM2XXX", // Community Rural Bank of Romblon
  "MIOCPHM1XXX", // Mindanao Consolidated Cooperative Bank
  "PRTOPHM1XXX", // Partner Rural Bank
  "SECBPHM2XXX", // Southeast Country Bank
  "SCUAPHM2XXX", // Southeast Country Bank
  "VBRIPHM2XXX", // Vigan Banco Rural
  "NSPRPHM1XXX", // Bangko Nuestra Senora del Pilar
  "RUANPH22XXX", // Rural Bank of Angeles
  "RUBCPHM2XXX", // Rural Bank of Bacolod City
  "RUPZPHM2XXX", // Rural Bank of La Paz
  "RLSKPHM1XXX", // Rural Bank of Lebak
  "RUMNPHM1XXX", // Rural Bank of Mangaldan
  "RUMTPHM2XXX", // Rural Bank of Montalban
  "RUPPPHM2XXX", // Rural Bank of Porac
  "RURUPHM2XXX", // Rural Bank of Rosario
  "RUSYPHM2XXX", // Rural Bank of Sagay
  "RSNAPHM2XXX", // Rural Bank of San Narciso
  "RUSTPHM2XXX", // Rural Bank of Silay City
  "RUSGPHM1XXX", // Rural Bank of Sta. Ignacia
  "BFSRPHM2XXX", // Bananapay
  "EAGMPHM2XXX", // Easy Pay Global
  "OMNPPHM2XXX", // Omnipay
  "SPEYPHM2XXX", // SpeedyPay
  "TOPJPHM2XXX", // Topjuan Tech
  "TAYOPHM2XXX", // TayoCash
  "TRXPPHM2XXX", // Traxion Pay
  "USMEPHM2XXX", // USSC Money Services
]);

/** True for institutions kept out of the directory. */
export function isHiddenInstitution(code) {
  return EXCLUDED_CODES.has(String(code ?? "").toUpperCase());
}

/** Two logo sources per brand: a favicon first, a brand-logo service second. */
function brandUrls(domain) {
  if (!domain) return { logo: null, logoAlt: null };
  return {
    logo: `https://www.google.com/s2/favicons?domain=${domain}&sz=256`,
    logoAlt: `https://logo.uplead.com/${domain}`,
  };
}

/** Logo metadata for one provider code, used by the public API. */
export function logoFor(code) {
  const key = String(code ?? "").toUpperCase();
  const meta = META[key];
  const brand = BRAND_LOGOS[key];
  return {
    ...(brand ? { logo: brand, logoAlt: null } : brandUrls(meta?.domain)),
    kind: meta?.kind ?? "bank",
  };
}

const ACRONYMS = new Set([
  "BDO", "BPI", "PNB", "RCBC", "HSBC", "CTBC", "UCPB", "ING", "MUFG", "ANZ",
  "UOB", "CIMB", "ICBC", "LOLC", "MVSM", "RBT", "USSC", "PPS", "EMI", "II",
  "III", "ATM", "BPI", "PDIC",
]);

const STOP_WORDS = new Set(["of", "the", "a", "an", "inc", "corp", "co", "ltd"]);

function titleCase(name) {
  if (name !== name.toUpperCase()) return name;
  return name
    .toLowerCase()
    .split(/([^a-z0-9]+)/i)
    .map((part) => {
      if (!part || !/[a-z0-9]/i.test(part)) return part;
      return ACRONYMS.has(part.toUpperCase()) ? part.toUpperCase() : part.charAt(0).toUpperCase() + part.slice(1);
    })
    .join("");
}

function keyOf(name) {
  return String(name)
    .replace(/\([^)]*\)/g, " ")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+(inc|ltd|corp)$/, "");
}

export function monogram(name) {
  const words = String(name)
    .replace(/[^A-Za-z0-9 ]+/g, " ")
    .split(/\s+/)
    .filter((word) => word && !STOP_WORDS.has(word.toLowerCase()));
  const letters = words.slice(0, 2).map((word) => word.charAt(0).toUpperCase()).join("");
  return letters || "?";
}

/** Merge PayMongo's per-rail rows into one entry per institution. */
export function buildCatalog(rows = []) {
  const map = new Map();

  for (const row of rows) {
    const code = String(row?.provider_code ?? "").trim().toUpperCase();
    const name = String(row?.name ?? "").trim();
    if (!code || !name) continue;
    if (EXCLUDED_CODES.has(code)) continue;
    const rail = row?.provider === "pesonet" ? "pesonet" : "instapay";
    const meta = META[code];
    const key = keyOf(name);

    const entry = map.get(key) ?? {
      key,
      names: [],
      codes: {},
      rails: [],
      kind: "bank",
      domain: null,
      brandLogo: null,
    };
    entry.names.push(name);
    entry.codes[rail] = code;
    if (!entry.rails.includes(rail)) entry.rails.push(rail);
    if (!entry.domain && meta?.domain) entry.domain = meta.domain;
    if (meta?.kind === "ewallet") entry.kind = "ewallet";
    if (BRAND_LOGOS[code]) entry.brandLogo = BRAND_LOGOS[code];
    map.set(key, entry);
  }

  /* Rows that share a BIC under different names are one institution. */
  const byCode = new Map();
  const entries = [];
  for (const entry of map.values()) {
    const shared = Object.values(entry.codes)
      .map((code) => byCode.get(code))
      .find(Boolean);
    const target = shared ?? entry;
    if (shared) {
      target.names.push(...entry.names);
      for (const [rail, code] of Object.entries(entry.codes)) {
        if (!target.codes[rail]) target.codes[rail] = code;
      }
      for (const rail of entry.rails) {
        if (!target.rails.includes(rail)) target.rails.push(rail);
      }
      if (!target.domain && entry.domain) target.domain = entry.domain;
      if (!target.brandLogo && entry.brandLogo) target.brandLogo = entry.brandLogo;
      if (entry.kind === "ewallet") target.kind = "ewallet";
    } else {
      entries.push(entry);
    }
    for (const code of Object.values(target.codes)) byCode.set(code, target);
  }

  return entries
    .map((entry) => {
      const display = entry.names.find((name) => name !== name.toUpperCase()) ?? titleCase(entry.names[0]);
      const bics = [...new Set(Object.values(entry.codes))];
      const primaryRail = entry.codes.instapay ? "instapay" : "pesonet";
      return {
        key: entry.key,
        name: display,
        kind: entry.kind,
        ...(entry.brandLogo ? { logo: entry.brandLogo, logoAlt: null } : brandUrls(entry.domain)),
        codes: entry.codes,
        bics,
        rails: entry.rails.sort(),
        primaryRail,
        primaryBic: entry.codes[primaryRail] ?? "",
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}