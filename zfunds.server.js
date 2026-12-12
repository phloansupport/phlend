import { secrets } from "base44:runtime";

const PM_BASE = "https://api.paymongo.com";

const readSecret = (name) => {
  try {
    return secrets.get(name) || null;
  } catch {
    return null;
  }
};

export const paymongoSecret = () => readSecret("PAYMONGO_SECRET_KEY");
export const paymongoWebhookSecret = () => readSecret("PAYMONGO_WEBHOOK_SECRET");
export const paymongoConnected = () => Boolean(paymongoSecret());

export const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;
export const centavos = (n) => Math.round(round2(n) * 100);

export function apiError(status, message, extra = {}) {
  return Object.assign(new Error(message), { status, ...extra });
}

export const nowIso = () => new Date().toISOString();

export function randomHex(bytes = 12) {
  const buf = crypto.getRandomValues(new Uint8Array(bytes));
  return [...buf].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function nextReference() {
  const d = new Date();
  const stamp = String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, "0");
  return `ZF-${stamp}-${randomHex(3).toUpperCase()}`;
}

export function maskAccount(value) {
  const v = String(value || "");
  if (v.length <= 4) return v;
  return v.slice(0, 4) + "•••" + v.slice(-4);
}

export async function sha256(value) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(value)));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function hmacHex(secret, message) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function generateApiKey(mode = "live") {
  return `zf_${mode === "live" ? "live" : "test"}_${randomHex(24)}`;
}

/* ---------------------------------------------------------------- config */

const DEFAULTS = {
  mode: "sandbox",
  auto_sync: true,
  payout_fee: 10,
  transfer_fee: 0,
  provider_payout_fee: 10,
  provider_deposit_rate: 1.5,
  min_payout: 50,
  max_payout: 50000,
  default_provider: "instapay",
  notify_callbacks: true,
  webhook_registered: false,
};

export async function first(base44, entity, query = {}, limit = 1) {
  const page = await base44.asServiceRole.entities[entity].filter(query, { limit });
  return page?.items?.[0] ?? (Array.isArray(page) ? page[0] : null);
}

export async function getConfig(base44) {
  const existing = await first(base44, "FundsConfig", {}, 1);
  if (existing) return existing;
  return await base44.asServiceRole.entities.FundsConfig.create({ ...DEFAULTS });
}

/* ------------------------------------------------------------- paymongo */

async function pmFetch(path, { method = "GET", body, headers = {} } = {}) {
  const key = paymongoSecret();
  if (!key) throw apiError(503, "PayMongo is not connected. Add your PayMongo secret key first.");
  const res = await fetch(`${PM_BASE}${path}`, {
    method,
    headers: {
      accept: "application/json",
      "accept-language": "en-US,en;q=0.9",
      "content-type": "application/json",
      // PayMongo sits behind a WAF that rejects API clients with no user agent.
      "user-agent": "PHLEND-Gateway/1.0",
      Authorization: `Basic ${btoa(`${key}:`)}`,
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }
  if (!res.ok) {
    const raw = (text || "").trim();
    const edgeBlocked = raw.startsWith("<");
    const detail =
      json?.errors?.[0]?.detail ||
      json?.errors?.[0]?.code ||
      (edgeBlocked
        ? `request rejected at the PayMongo edge (HTTP ${res.status}). Check the secret key and that the account can use the Wallet API.`
        : raw.slice(0, 240)) ||
      `PayMongo returned ${res.status}`;
    throw apiError(res.status === 401 ? 502 : 400, `PayMongo: ${detail}`, { paymongo: json });
  }
  return json;
}

const num = (...values) => {
  for (const v of values) {
    if (v !== undefined && v !== null && !Number.isNaN(Number(v))) return Number(v);
  }
  return 0;
};

function parseWallet(wallet) {
  const attrs = wallet?.attributes ?? wallet ?? {};
  const account = attrs.account ?? attrs.source_account ?? {};
  const balance = attrs.balance ?? {};
  return {
    wallet_id: String(wallet?.id ?? attrs.id ?? randomHex(6)),
    // PayMongo returns the funding account as { account_name, account_number, provider }.
    account_number: String(account.account_number ?? account.number ?? attrs.account_number ?? ""),
    account_name: String(account.account_name ?? account.name ?? attrs.account_name ?? ""),
    bic: String(account.bic ?? attrs.bic ?? "PAEYPHM2XXX"),
    available_balance: round2(
      num(balance.available, balance.available_balance, balance.amount, balance.total, attrs.available_balance) / 100,
    ),
    pending_balance: round2(num(balance.pending, balance.pending_balance, balance.hold) / 100),
    currency: String(attrs.currency ?? "PHP"),
    raw_json: JSON.stringify(wallet).slice(0, 4000),
  };
}

export async function syncWallet(base44, { force = false } = {}) {
  const config = await getConfig(base44);
  const stamp = nowIso();

  // The console syncs every minute; reuse a sync younger than 30 seconds so
  // overlapping webhook + heartbeat calls never double-hit PayMongo.
  const recent = await first(base44, "PayMongoWallet", {}, 1);
  if (!force && recent?.last_synced_at && Date.now() - new Date(recent.last_synced_at).getTime() < 30000) {
    return { ok: recent.sync_status !== "error", wallet: recent, cached: true };
  }

  if (!paymongoConnected()) {
    const existing = await first(base44, "PayMongoWallet", {}, 1);
    const message = "PayMongo secret key is not set yet.";
    if (existing) {
      await base44.asServiceRole.entities.PayMongoWallet.update(existing.id, {
        sync_status: "error",
        sync_message: message,
        last_synced_at: stamp,
      });
    }
    return { ok: false, message, wallet: existing ?? null };
  }

  let json;
  try {
    json = await pmFetch("/v2/wallets?fields=balance&fields=account");
  } catch (error) {
    const existing = await first(base44, "PayMongoWallet", {}, 1);
    if (existing) {
      await base44.asServiceRole.entities.PayMongoWallet.update(existing.id, {
        sync_status: "error",
        sync_message: error.message,
        last_synced_at: stamp,
      });
    }
    return { ok: false, message: error.message, wallet: existing ?? null };
  }

  const wallets = (json?.data ?? []).map(parseWallet);
  if (!wallets.length) {
    return { ok: false, message: "No PayMongo wallet found on this account.", wallet: null };
  }

  let saved = null;
  for (const w of wallets) {
    const existing = await first(base44, "PayMongoWallet", { wallet_id: w.wallet_id }, 1);
    const payload = { ...w, last_synced_at: stamp, sync_status: "ok", sync_message: "Synced from PayMongo" };
    saved = existing
      ? await base44.asServiceRole.entities.PayMongoWallet.update(existing.id, payload)
      : await base44.asServiceRole.entities.PayMongoWallet.create(payload);
  }

  const primary = saved ?? null;
  if (primary) {
    // One snapshot per balance change, and at most one every 15 minutes, so a
    // one-minute heartbeat does not fill the snapshot table.
    const snapPage = await base44.asServiceRole.entities.BalanceSnapshot.list({ sort: "-created_date", limit: 1 });
    const lastSnap = snapPage?.items?.[0] ?? null;
    const changed = !lastSnap || Number(lastSnap.available) !== Number(primary.available_balance);
    const stale = !lastSnap || Date.now() - new Date(lastSnap.created_date).getTime() > 15 * 60 * 1000;
    if (changed || stale) {
      await base44.asServiceRole.entities.BalanceSnapshot.create({
        available: primary.available_balance,
        pending: primary.pending_balance,
        currency: primary.currency,
        captured_at: stamp,
        mode: config.mode,
      });
    }
  }
  return { ok: true, wallet: primary, wallets };
}

/* Where PayMongo pushes every event for this app. */
export const PAYMONGO_WEBHOOK_URL = "https://zfunds-core-hub.base44.app/api/v1/webhooks/paymongo";

const WEBHOOK_EVENTS = [
  "payment.paid",
  "payment.failed",
  "payment.refunded",
  "qr.paid",
  "qr.expired",
  "qrph.expired",
  "transfer.outward.successful",
  "transfer.outward.failed",
  "payout.deposited",
  "payout.returned",
  "checkout_session.payment.paid",
  "link.payment.paid",
  "source.chargeable",
];

/** Makes sure PayMongo pushes events to this app's live webhook. Idempotent. */
export async function ensureWebhook(base44) {
  if (!paymongoConnected()) return { ok: false, message: "PayMongo is not connected." };

  const config = await getConfig(base44);
  let hooks = [];
  try {
    const json = await pmFetch("/v1/webhooks");
    hooks = Array.isArray(json?.data) ? json.data : [];
  } catch (error) {
    return { ok: false, message: error.message };
  }

  const live = hooks.find(
    (hook) => hook?.attributes?.url === PAYMONGO_WEBHOOK_URL && hook?.attributes?.status !== "disabled",
  );
  if (!live) {
    try {
      await pmFetch("/v1/webhooks", {
        method: "POST",
        body: { data: { attributes: { url: PAYMONGO_WEBHOOK_URL, events: WEBHOOK_EVENTS } } },
      });
    } catch (error) {
      return { ok: false, message: error.message };
    }
  }

  if (!config.webhook_registered) {
    await base44.asServiceRole.entities.FundsConfig.update(config.id, { webhook_registered: true });
  }
  return { ok: true, url: PAYMONGO_WEBHOOK_URL };
}

export async function listInstitutions(provider = "instapay") {
  const json = await pmFetch(`/v1/wallets/receiving_institutions?provider=${encodeURIComponent(provider)}`);
  return (json?.data ?? []).map((row) => {
    const attrs = row?.attributes ?? row ?? {};
    return {
      name: String(attrs.name ?? ""),
      provider: String(attrs.provider ?? provider),
      provider_code: String(attrs.provider_code ?? ""),
      type: Array.isArray(attrs.type) ? attrs.type : [],
    };
  });
}

export async function ensureWallet(base44) {
  const wallet = await first(base44, "PayMongoWallet", {}, 1);
  if (wallet?.account_number) return wallet;
  const result = await syncWallet(base44);
  return result.wallet ?? null;
}

/* ------------------------------------------------------------------ auth */

export async function authenticateService(request, base44) {
  const raw =
    request.headers.get("x-api-key") ||
    (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim();
  if (!raw) throw apiError(401, "Missing API key. Send it in the x-api-key header.");
  const hash = await sha256(raw.trim());
  const service = await first(base44, "Service", { api_key_hash: hash }, 1);
  if (!service) throw apiError(401, "Invalid API key.");
  if (service.status !== "active") throw apiError(403, `Service ${service.name} is paused.`);
  await base44.asServiceRole.entities.Service.update(service.id, { last_request_at: nowIso() });
  return service;
}

/* ------------------------------------------------------------ settlement */

export async function dispatchCallback({ base44, service, txn, event }) {
  const url = txn.callback_url || service?.callback_url;
  const eventName = event || `payout.${txn.status}`;
  const body = JSON.stringify({
    event: eventName,
    data: {
      reference: txn.reference,
      external_reference: txn.external_reference || null,
      service: txn.service_code,
      status: txn.status,
      amount: txn.amount,
      fee: txn.fee,
      currency: txn.currency,
      provider: txn.provider,
      provider_transfer_id: txn.provider_transfer_id || null,
      message: txn.provider_message || null,
      settled_at: nowIso(),
    },
  });

  if (!url) {
    return base44.asServiceRole.entities.Transaction.update(txn.id, {
      callback_status: "skipped",
      callback_response: "No callback URL configured for this service.",
    });
  }

  try {
    const headers = { "Content-Type": "application/json", "x-zfunds-event": eventName };
    if (service?.webhook_secret) {
      headers["x-zfunds-signature"] = await hmacHex(service.webhook_secret, body);
    }
    const res = await fetch(url, { method: "POST", headers, body });
    const text = (await res.text().catch(() => "")).slice(0, 400);
    return base44.asServiceRole.entities.Transaction.update(txn.id, {
      callback_status: String(res.status),
      callback_response: text || `HTTP ${res.status}`,
    });
  } catch (error) {
    return base44.asServiceRole.entities.Transaction.update(txn.id, {
      callback_status: "error",
      callback_response: String(error?.message ?? error).slice(0, 400),
    });
  }
}

export async function settleTransaction({ base44, txn, outcome, message, source = "manual" }) {
  if (["succeeded", "failed", "cancelled"].includes(txn.status)) return txn;
  const config = await getConfig(base44);
  let service = null;
  try {
    service = await base44.asServiceRole.entities.Service.get(txn.service_id);
  } catch {
    service = null;
  }

  const total = round2(Number(txn.amount || 0) + Number(txn.fee || 0));
  if (service) {
    const held = Math.max(0, round2(Number(service.held_balance || 0) - total));
    const balance =
      outcome === "succeeded"
        ? Math.max(0, round2(Number(service.balance || 0) - total))
        : Number(service.balance || 0);
    const routed = round2(Number(service.total_routed || 0) + (outcome === "succeeded" ? Number(txn.amount || 0) : 0));
    await base44.asServiceRole.entities.Service.update(service.id, {
      held_balance: held,
      balance: round2(balance),
      total_routed: routed,
    });
  }

  const events = [
    ...(txn.events ?? []),
    `${nowIso()} · ${outcome === "succeeded" ? "Settled" : "Failed"} via ${source}${message ? `: ${message}` : ""}`,
  ];
  const updated = await base44.asServiceRole.entities.Transaction.update(txn.id, {
    status: outcome,
    provider_message: message || txn.provider_message || "",
    events,
  });

  if (config.notify_callbacks === false) return updated;
  return dispatchCallback({ base44, service, txn: updated });
}

export async function refreshTransferStatus({ base44, txn }) {
  if (!txn.provider_transfer_id || txn.provider_transfer_id.startsWith("tr_sbx_")) return txn;
  const json = await pmFetch(`/v2/transfers/${txn.provider_transfer_id}`);
  const attrs = json?.data?.attributes ?? json?.data ?? {};
  const status = String(attrs.status ?? "").toLowerCase();
  if (status === "succeeded") {
    return settleTransaction({ base44, txn, outcome: "succeeded", message: "Confirmed by PayMongo", source: "PayMongo poll" });
  }
  if (status === "failed") {
    const reason = attrs.failure_reason || attrs.failure_code || attrs.message || "Transfer failed at the rail";
    return settleTransaction({ base44, txn, outcome: "failed", message: String(reason), source: "PayMongo poll" });
  }
  return txn;
}

/* ------------------------------------------------------- internal transfer */

/**
 * Moves money between two ZFCT services (ZPAY ↔ ZBANK). It never touches
 * PayMongo: both wallets are PHLEND ledger balances, so the debit and the
 * credit settle in the same request and no rail fee applies.
 */
export async function internalTransfer({
  base44,
  fromService,
  toService,
  amount,
  description,
  externalReference,
  callbackUrl,
}) {
  const config = await getConfig(base44);
  const amt = round2(amount);
  if (!Number.isFinite(amt) || amt <= 0) throw apiError(400, "amount must be a number greater than zero.");
  if (!toService) throw apiError(404, "Receiving service not found.");
  if (toService.id === fromService.id) throw apiError(400, "A service cannot transfer to itself.");
  if (toService.status !== "active") throw apiError(409, `${toService.name} is paused and cannot receive funds.`);

  if (externalReference) {
    const dup = await first(
      base44,
      "Transaction",
      { service_id: fromService.id, external_reference: externalReference },
      1,
    );
    if (dup) return { transaction: dup, duplicated: true };
  }

  const fee = round2(config.transfer_fee ?? 0);
  const total = round2(amt + fee);
  const available = round2(fromService.balance || 0);
  if (available < total) {
    throw apiError(402, `Insufficient balance in ${fromService.name}. Available ₱${available.toFixed(2)}, required ₱${total.toFixed(2)}.`);
  }

  const reference = nextReference();
  const txn = await base44.asServiceRole.entities.Transaction.create({
    reference,
    external_reference: externalReference || "",
    service_id: fromService.id,
    service_code: fromService.code,
    service_name: fromService.name,
    to_service_id: toService.id,
    to_service_code: toService.code,
    to_service_name: toService.name,
    type: "transfer",
    direction: "internal",
    amount: amt,
    fee,
    provider_fee: 0,
    net_amount: total,
    currency: "PHP",
    status: "succeeded",
    destination_label: `To ${toService.name}`,
    destination_name: toService.name,
    description: description || `Internal transfer ${fromService.name} to ${toService.name}`,
    callback_url: callbackUrl || fromService.callback_url || "",
    events: [
      `${nowIso()} · Transfer requested from ${fromService.name}`,
      `${nowIso()} · ₱${amt.toFixed(2)} debited from ${fromService.name}, credited to ${toService.name} (internal, no rail)`,
      ...(fee > 0 ? [`${nowIso()} · PHLEND transfer fee ₱${fee.toFixed(2)}`] : []),
    ],
    mode: config.mode,
  });

  await base44.asServiceRole.entities.Service.update(fromService.id, {
    balance: round2(available - total),
  });
  await base44.asServiceRole.entities.Service.update(toService.id, {
    balance: round2(Number(toService.balance || 0) + amt),
  });

  if (config.notify_callbacks === false) return { transaction: txn, duplicated: false };
  const settled = await dispatchCallback({ base44, service: fromService, txn, event: "transfer.succeeded" });
  return { transaction: settled ?? txn, duplicated: false };
}

/* ---------------------------------------------------------------- payout */

export async function createPayout({
  base44,
  service,
  amount,
  destination = {},
  description,
  externalReference,
  callbackUrl,
  provider,
  origin,
  enforceMinimum = true,
}) {
  const config = await getConfig(base44);
  const amt = round2(amount);
  if (!Number.isFinite(amt) || amt <= 0) throw apiError(400, "amount must be a number greater than zero.");
  // QR payments carry the amount the receiver asks for, so they are not held to
  // the operator's minimum payout size.
  if (enforceMinimum && config.min_payout && amt < Number(config.min_payout)) {
    throw apiError(400, `amount is below the minimum payout of ₱${config.min_payout}.`);
  }
  if (config.max_payout && amt > Number(config.max_payout)) {
    throw apiError(400, `amount exceeds the maximum payout of ₱${config.max_payout}.`);
  }
  if (!destination.account_number || !destination.account_name) {
    throw apiError(400, "destination.account_number and destination.account_name are required.");
  }

  if (externalReference) {
    const dup = await first(base44, "Transaction", { service_id: service.id, external_reference: externalReference }, 1);
    if (dup) return { transaction: dup, duplicated: true };
  }

  const fee = round2(config.payout_fee ?? 0);
  const total = round2(amt + fee);
  if (round2(service.balance || 0) < total) {
    throw apiError(402, `Insufficient service balance. Available ₱${round2(service.balance || 0).toFixed(2)}, required ₱${total.toFixed(2)}.`);
  }

  const rail = provider || (amt > 50000 ? "pesonet" : config.default_provider || "instapay");
  const reference = nextReference();
  const label = destination.label ||
    [destination.institution || destination.bank, maskAccount(destination.account_number)].filter(Boolean).join(" · ");

  const txn = await base44.asServiceRole.entities.Transaction.create({
    reference,
    external_reference: externalReference || "",
    service_id: service.id,
    service_code: service.code,
    service_name: service.name,
    type: "payout",
    direction: "outbound",
    amount: amt,
    fee,
    provider_fee: round2(config.provider_payout_fee ?? 0),
    net_amount: total,
    currency: "PHP",
    status: "queued",
    provider: rail,
    destination_label: label || maskAccount(destination.account_number),
    destination_name: destination.account_name || "",
    destination_account: destination.account_number || "",
    destination_bic: destination.bic || "",
    description: description || "",
    callback_url: callbackUrl || service.callback_url || "",
    events: [`${nowIso()} · Request received from ${service.name}`],
    mode: config.mode,
  });

  await base44.asServiceRole.entities.Service.update(service.id, {
    held_balance: round2(Number(service.held_balance || 0) + total),
  });

  const sandbox = config.mode === "sandbox";
  if (sandbox) {
    const updated = await base44.asServiceRole.entities.Transaction.update(txn.id, {
      status: "processing",
      provider_transfer_id: `tr_sbx_${randomHex(8)}`,
      latency_ms: 120 + Math.floor(Math.random() * 240),
      events: [...(txn.events ?? []), `${nowIso()} · Sandbox rail accepted the transfer (no real money moved)`],
    });
    return { transaction: updated, duplicated: false };
  }

  if (!paymongoConnected()) {
    const failed = await settleTransaction({
      base44,
      txn,
      outcome: "failed",
      message: "PayMongo is not connected. Add your secret key in Settings.",
      source: "PHLEND gateway",
    });
    return { transaction: failed, duplicated: false };
  }

  const wallet = await ensureWallet(base44);
  if (!wallet?.account_number) {
    const failed = await settleTransaction({
      base44,
      txn,
      outcome: "failed",
      message: "No PayMongo wallet source account available.",
      source: "PHLEND gateway",
    });
    return { transaction: failed, duplicated: false };
  }

  const started = Date.now();
  try {
    const response = await pmFetch("/v2/batch_transfers", {
      method: "POST",
      body: {
        transfers: [
          {
            provider: rail,
            amount: centavos(amt),
            currency: "PHP",
            purpose: "Disbursement",
            description: description || `${service.name} payout ${reference}`,
            reference_number: reference,
            source_account: {
              number: wallet.account_number,
              name: wallet.account_name || "PHLEND",
              bic: wallet.bic || "PAEYPHM2XXX",
            },
            destination_account: {
              number: destination.account_number,
              name: destination.account_name,
              bic: destination.bic || "",
            },
            ...(origin ? { callback_url: `${origin}/api/v1/webhooks/paymongo` } : {}),
            metadata: { zfunds_reference: reference, service: service.code },
          },
        ],
      },
    });
    const transfer = response?.data?.transfers?.[0] ?? {};
    const updated = await base44.asServiceRole.entities.Transaction.update(txn.id, {
      status: "processing",
      provider_transfer_id: String(transfer.id ?? ""),
      provider_batch_id: String(response?.data?.id ?? ""),
      latency_ms: Date.now() - started,
      events: [
        ...(txn.events ?? []),
        `${nowIso()} · PayMongo accepted transfer ${transfer.id ?? "(no id)"} on ${rail}`,
      ],
    });
    return { transaction: updated, duplicated: false };
  } catch (error) {
    const failed = await settleTransaction({
      base44,
      txn,
      outcome: "failed",
      message: error.message,
      source: "PayMongo",
    });
    return { transaction: failed, duplicated: false };
  }
}

/* ------------------------------------------------------------ QR payment */

/**
 * Hands the scanned QR string to PayMongo's QR execution endpoint. PayMongo
 * reads the code itself, finds the receiving institution named inside it and
 * moves the money over InstaPay; PHLEND only holds the funds and records the
 * transfer that comes back.
 */
export async function payQr({ base44, service, qrString, amount, description, origin }) {
  const config = await getConfig(base44);
  const code = String(qrString ?? "").trim();
  const amt = round2(amount);
  if (!code) throw apiError(400, "No QR code was scanned.");
  if (!Number.isFinite(amt) || amt <= 0) throw apiError(400, "amount must be a number greater than zero.");
  if (!paymongoConnected()) throw apiError(503, "PayMongo is not connected. Add your secret key in Settings.");

  const fee = round2(config.payout_fee ?? 0);
  const total = round2(amt + fee);
  const available = round2(service.balance || 0);
  if (available < total) {
    throw apiError(402, `Insufficient balance in ${service.name}. Available ₱${available.toFixed(2)}, required ₱${total.toFixed(2)}.`);
  }

  const reference = nextReference();
  const txn = await base44.asServiceRole.entities.Transaction.create({
    reference,
    service_id: service.id,
    service_code: service.code,
    service_name: service.name,
    type: "payout",
    direction: "outbound",
    amount: amt,
    fee,
    provider_fee: round2(config.provider_payout_fee ?? 0),
    net_amount: total,
    currency: "PHP",
    status: "queued",
    provider: "instapay",
    destination_label: "QR payment",
    description: description || `QR payment ${reference}`,
    callback_url: service.callback_url || "",
    events: [`${nowIso()} · QR scanned and sent to PayMongo for processing`],
    mode: config.mode,
  });

  await base44.asServiceRole.entities.Service.update(service.id, {
    held_balance: round2(Number(service.held_balance || 0) + total),
  });

  const started = Date.now();
  try {
    const json = await pmFetch("/v3/qr/mpm/execute", {
      method: "POST",
      headers: { "Idempotency-Key": `${reference}-${randomHex(4)}` },
      body: {
        qr_string: code,
        amount: centavos(amt),
        reference_number: reference,
        metadata: { zfunds_reference: reference, service: service.code, ...(origin ? { origin } : {}) },
      },
    });
    const data = json?.data ?? {};
    const destination = data.destination_account ?? {};
    const bank = String(data?.metadata?.destination_bank_name ?? "");
    return base44.asServiceRole.entities.Transaction.update(txn.id, {
      status: "processing",
      provider_transfer_id: String(data.transfer_id ?? ""),
      destination_name: String(destination.name ?? ""),
      destination_account: String(destination.number ?? ""),
      destination_bic: String(destination.bic ?? ""),
      destination_label: [bank, maskAccount(destination.number)].filter(Boolean).join(" · ") || "QR payment",
      latency_ms: Date.now() - started,
      events: [
        ...(txn.events ?? []),
        `${nowIso()} · PayMongo accepted QR transfer ${data.transfer_id ?? "(no id)"}${bank ? ` to ${bank}` : ""}`,
      ],
    });
  } catch (error) {
    return settleTransaction({
      base44,
      txn,
      outcome: "failed",
      message: error.message,
      source: "PayMongo QR",
    });
  }
}

/* ------------------------------------------------------------ collection */

export async function createCollection({ base44, service, amount, description, externalReference }) {
  const config = await getConfig(base44);
  const amt = round2(amount);
  if (!Number.isFinite(amt) || amt <= 0) throw apiError(400, "amount must be a number greater than zero.");

  const reference = nextReference();
  let checkoutUrl = "";

  if (config.mode === "live") {
    if (!paymongoConnected()) throw apiError(503, "PayMongo is not connected. Add your secret key first.");
    const response = await pmFetch("/v1/links", {
      method: "POST",
      body: {
        data: {
          attributes: {
            amount: centavos(amt),
            description: description || `${service.name} collection ${reference}`,
            remarks: reference,
          },
        },
      },
    });
    checkoutUrl = response?.data?.attributes?.checkout_url ?? "";
  }

  const txn = await base44.asServiceRole.entities.Transaction.create({
    reference,
    external_reference: externalReference || "",
    service_id: service.id,
    service_code: service.code,
    service_name: service.name,
    type: "collection",
    direction: "inbound",
    amount: amt,
    fee: 0,
    provider_fee: round2((amt * Number(config.provider_deposit_rate ?? 0)) / 100),
    net_amount: amt,
    currency: "PHP",
    status: "processing",
    provider: "paymongo_link",
    destination_label: checkoutUrl ? "PayMongo checkout link" : "Sandbox collection",
    description: description || "",
    checkout_url: checkoutUrl,
    events: [
      `${nowIso()} · Collection requested by ${service.name}`,
      `${nowIso()} · ${checkoutUrl ? "PayMongo checkout link created" : "Sandbox: no checkout link created"}`,
    ],
    mode: config.mode,
  });

  return txn;
}

/* --------------------------------------------------------------- deposit */

export const DEPOSIT_WINDOW_SECONDS = 600;

/**
 * Opens a 10-minute deposit window against the receiving account the service
 * itself supplies. PayMongo reports the cash-in as an inward InstaPay transfer.
 */
export async function createDeposit({ base44, service, amount }) {
  const config = await getConfig(base44);
  const amt = round2(amount);
  if (!Number.isFinite(amt) || amt < 1) throw apiError(400, "The minimum deposit is ₱1.00.");
  if (!service.deposit_account_number || !service.deposit_account_name) {
    throw apiError(400, `${service.name} has no deposit account yet. Add its receiving account in Services.`);
  }
  if (!paymongoConnected()) throw apiError(503, "PayMongo is not connected. Add your secret key in Settings.");

  const qrImage = service.deposit_qr_url || "";
  const label = [service.deposit_institution, maskAccount(service.deposit_account_number)]
    .filter(Boolean)
    .join(" · ");
  const expiresAt = new Date(Date.now() + DEPOSIT_WINDOW_SECONDS * 1000).toISOString();
  const txn = await base44.asServiceRole.entities.Transaction.create({
    reference: nextReference(),
    service_id: service.id,
    service_code: service.code,
    service_name: service.name,
    type: "collection",
    direction: "inbound",
    amount: amt,
    fee: 0,
    provider_fee: round2((amt * Number(config.provider_deposit_rate ?? 0)) / 100),
    net_amount: amt,
    currency: "PHP",
    status: "processing",
    provider: "instapay",
    destination_label: label || service.name,
    destination_name: service.deposit_account_name,
    destination_account: service.deposit_account_number,
    description: `InstaPay QR deposit · ${service.name}`,
    qr_image_url: qrImage,
    expires_at: expiresAt,
    events: [
      `${nowIso()} · Deposit opened for ${service.name}`,
      `${nowIso()} · Waiting for a ₱${amt.toFixed(2)} InstaPay payment to ${label || service.name}, 10 minutes`,
    ],
    mode: config.mode,
  });

  return { transaction: txn, qr_image: qrImage };
}

/** Credits the receiving service and closes the deposit as succeeded. */
async function creditDeposit(base44, txn, message, extra = {}) {
  let service = null;
  try {
    service = await base44.asServiceRole.entities.Service.get(txn.service_id);
  } catch {
    service = null;
  }
  if (service) {
    await base44.asServiceRole.entities.Service.update(service.id, {
      balance: round2(Number(service.balance || 0) + Number(txn.amount || 0)),
    });
  }
  return finishDeposit(base44, txn, "succeeded", `${message}${service ? ` · ${service.name} credited` : ""}`, extra);
}

async function finishDeposit(base44, txn, status, message, extra = {}) {
  return base44.asServiceRole.entities.Transaction.update(txn.id, {
    status,
    provider_message: message,
    events: [...(txn.events ?? []), `${nowIso()} · ${message}`],
    ...extra,
  });
}

/**
 * Looks for a matching cash-in on PayMongo: a paid in-store QR Ph payment of the
 * exact amount, received after this deposit opened, not claimed by another deposit.
 */
export async function refreshDeposit({ base44, txn }) {
  if (!txn || !["queued", "processing"].includes(txn.status)) return txn;
  if (!paymongoConnected()) return txn;

  const openedAt = Math.floor(new Date(txn.created_date).getTime() / 1000) - 5;

  // 1. The QR Ph code issued for this deposit — the exact, unambiguous check.
  if (String(txn.provider_transfer_id ?? "").startsWith("pi_")) {
    let attrs = {};
    try {
      const json = await pmFetch(`/v1/payment_intents/${txn.provider_transfer_id}`);
      attrs = json?.data?.attributes ?? {};
    } catch {
      attrs = {};
    }
    const state = String(attrs.status ?? "").toLowerCase();
    const payments = Array.isArray(attrs.payments) ? attrs.payments : [];
    const paidPayment = payments.find((payment) => String(payment?.attributes?.status ?? "").toLowerCase() === "paid");
    if (state === "succeeded" || paidPayment) {
      return creditDeposit(base44, txn, `QR Ph payment of ₱${Number(txn.amount || 0).toFixed(2)} confirmed by PayMongo`);
    }
    if (state === "expired" || (txn.expires_at && Date.now() > new Date(txn.expires_at).getTime())) {
      return finishDeposit(base44, txn, "cancelled", "The QR expired after 10 minutes without a payment.");
    }
    return txn;
  }

  // 2. The static QR pays in as an inward InstaPay transfer of the exact amount.
  let transfers = [];
  try {
    const json = await pmFetch("/v2/transfers?limit=25");
    transfers = Array.isArray(json?.data) ? json.data : [];
  } catch {
    transfers = [];
  }

  const transfer = transfers.find((row) => {
    const createdAt = Math.floor(new Date(row?.created_at ?? 0).getTime() / 1000);
    return (
      String(row?.transfer_kind ?? "").toLowerCase() === "inward" &&
      String(row?.status ?? "").toLowerCase() === "succeeded" &&
      Number(row?.amount) === centavos(txn.amount) &&
      createdAt >= openedAt
    );
  });

  if (transfer) {
    const claimed = await first(base44, "Transaction", { provider_transfer_id: transfer.id }, 1);
    if (!claimed || claimed.id === txn.id) {
      return creditDeposit(
        base44,
        txn,
        `InstaPay transfer ${transfer.id} of ₱${Number(txn.amount || 0).toFixed(2)} received`,
        { provider_transfer_id: transfer.id },
      );
    }
  }

  // 3. Fallback: a paid in-store QR Ph payment of the exact amount since this deposit opened.
  let payments = [];
  try {
    const json = await pmFetch("/v1/payments?limit=50");
    payments = Array.isArray(json?.data) ? json.data : [];
  } catch {
    payments = [];
  }

  const candidates = payments.filter((payment) => {
    const attrs = payment?.attributes ?? {};
    const paidAt = Number(attrs.paid_at ?? attrs.created_at ?? 0);
    return (
      String(attrs.status ?? "").toLowerCase() === "paid" &&
      String(attrs.origin ?? "") === "instore_qrph" &&
      Number(attrs.amount) === centavos(txn.amount) &&
      paidAt >= openedAt
    );
  });

  for (const payment of candidates) {
    const claimed = await first(base44, "Transaction", { provider_transfer_id: payment.id }, 1);
    if (claimed && claimed.id !== txn.id) continue;
    return creditDeposit(
      base44,
      txn,
      `InstaPay payment ${payment.id} of ₱${Number(txn.amount || 0).toFixed(2)} received`,
      { provider_transfer_id: payment.id },
    );
  }

  const expired = txn.expires_at ? Date.now() > new Date(txn.expires_at).getTime() : false;
  if (expired) {
    return finishDeposit(base44, txn, "cancelled", "No InstaPay payment arrived within 10 minutes.");
  }

  return txn;
}

/* -------------------------------------------------------------- webhooks */

export async function verifyPaymongoSignature(rawBody, header, secret) {
  if (!header || !secret) return false;
  const parts = Object.fromEntries(
    header
      .split(",")
      .map((chunk) => chunk.split("="))
      .filter((pair) => pair.length === 2)
      .map(([k, v]) => [k.trim(), v.trim()]),
  );
  if (!parts.t) return false;
  const expected = await hmacHex(secret, `${parts.t}.${rawBody}`);
  return [parts.te, parts.li].filter(Boolean).includes(expected);
}

export async function logPaymongoEvent(base44, payload) {
  return base44.asServiceRole.entities.PayMongoEvent.create({
    event_type: payload.event_type || "transfer.updated",
    transfer_id: payload.transfer_id || "",
    status: payload.status || "",
    signature_valid: Boolean(payload.signature_valid),
    note: payload.note || "",
    payload: String(payload.payload || "").slice(0, 4000),
    received_at: nowIso(),
  });
}

export function publicTxn(txn) {
  if (!txn) return null;
  return {
    id: txn.id,
    reference: txn.reference,
    external_reference: txn.external_reference || null,
    service: txn.service_code,
    type: txn.type,
    status: txn.status,
    amount: txn.amount,
    fee: txn.fee,
    net_amount: txn.net_amount,
    currency: txn.currency || "PHP",
    provider: txn.provider,
    provider_transfer_id: txn.provider_transfer_id || null,
    destination: txn.destination_label,
    to_service: txn.to_service_code || null,
    description: txn.description || null,
    checkout_url: txn.checkout_url || null,
    message: txn.provider_message || null,
    created_at: txn.created_date,
    updated_at: txn.updated_date,
  };
}