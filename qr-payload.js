/**
 * Reads the payloads a phone camera actually sees in the Philippines:
 * QR Ph / EMVCo codes printed by GCash, Maya and the banks, ZFUNDS JSON QRs,
 * and plain "GCASH:0917..." account strings.
 */

import jsQR from "jsqr";

/** A Philippine BIC such as GXCHPHM2XXX or BOPIPHMMXXX. */
const BIC_PATTERN = /[A-Z]{4}PH[A-Z0-9]{2}(?:[A-Z0-9]{3})?/;

function tlv(text) {
  const out = {};
  let index = 0;
  while (index + 4 <= text.length) {
    const tag = text.slice(index, index + 2);
    const length = Number(text.slice(index + 2, index + 4));
    if (!Number.isFinite(length)) break;
    out[tag] = text.slice(index + 4, index + 4 + length);
    index += 4 + length;
  }
  return out;
}

export function maskAccount(number) {
  const value = String(number ?? "").trim();
  if (value.length <= 4) return value;
  return `${value.slice(0, 2)}•••${value.slice(-4)}`;
}

function shape({ account_number, account_name, institution, bic, amount, note, format }) {
  const number = String(account_number ?? "").replace(/\s+/g, "");
  if (!number) return null;
  const parsedAmount = Number(amount);
  return {
    account_number: number,
    account_name: String(account_name ?? "").trim(),
    institution: String(institution ?? "").trim(),
    bic: String(bic ?? "").trim().toUpperCase(),
    amount: Number.isFinite(parsedAmount) && parsedAmount > 0 ? parsedAmount : null,
    note: String(note ?? "").trim(),
    format,
  };
}

export function parseQrPayload(raw) {
  const text = String(raw ?? "").trim();
  if (!text) return null;

  if (text.startsWith("{")) {
    try {
      const data = JSON.parse(text);
      const account = data.account_number ?? data.account ?? data.msisdn ?? data.mobile ?? data.number;
      const parsed = shape({
        account_number: account,
        account_name: data.account_name ?? data.name,
        institution: data.institution ?? data.bank ?? data.wallet,
        bic: data.bic,
        amount: data.amount,
        note: data.note ?? data.description,
        format: "ZFUNDS QR",
      });
      if (parsed) return parsed;
    } catch {
      /* fall through to the other formats */
    }
  }

  // QR Ph / EMVCo merchant-presented QR
  if (/^0002\d{2}/.test(text)) {
    const root = tlv(text);
    let account = "";
    let gui = "";
    let bic = "";
    for (let tag = 26; tag <= 51; tag += 1) {
      const value = root[String(tag)];
      if (!value) continue;
      const sub = tlv(value);
      if (!gui && sub["00"]) gui = sub["00"];
      if (!account) account = sub["01"] || sub["02"] || sub["03"] || "";
      for (const candidate of Object.values(sub)) {
        const code = String(candidate).trim().toUpperCase();
        if (!bic && BIC_PATTERN.test(code)) bic = code;
      }
    }
    // Some acquirers carry the institution code outside the merchant template.
    if (!bic) {
      const found = text.toUpperCase().match(BIC_PATTERN);
      if (found) bic = found[0];
    }
    const parsed = shape({
      account_number: account,
      account_name: root["59"] ?? "",
      institution: "",
      bic,
      amount: root["54"] ? Number(root["54"]) : null,
      note: root["59"] ?? "",
      format: gui ? `QR Ph · ${gui}` : "QR Ph",
    });
    if (parsed) return parsed;
    return null;
  }

  // "GCASH:09171234567" or "BDO | 001234567890"
  const prefixed = text.match(/^([A-Za-z][A-Za-z .&'/-]{1,30})\s*[:|]\s*([0-9][0-9 -]{5,24})$/);
  if (prefixed) {
    return shape({
      account_number: prefixed[2],
      institution: prefixed[1].trim(),
      format: "Account code",
    });
  }

  // a bare account or mobile number
  if (/^[0-9][0-9 -]{5,24}$/.test(text)) {
    return shape({ account_number: text, format: "Account number" });
  }

  return null;
}

/** Decodes a QR code from raw pixels. Works on every browser, no native detector needed. */
export function decodePixels(imageData) {
  if (!imageData) return null;
  const result = jsQR(imageData.data, imageData.width, imageData.height, {
    inversionAttempts: "attemptBoth",
  });
  return result?.data ?? null;
}

function pixelsFromCanvas(canvas, source, width, height) {
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  context.drawImage(source, 0, 0, width, height);
  return context.getImageData(0, 0, width, height);
}

/** Reads a QR code out of an uploaded image file. */
export async function decodeQrFile(file) {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");

  let bitmap = null;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return null;
  }
  try {
    const widest = Math.max(bitmap.width, bitmap.height) || 1;
    const scale = Math.min(1, 1000 / widest);
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    return decodePixels(pixelsFromCanvas(canvas, bitmap, width, height));
  } finally {
    bitmap.close?.();
  }
}