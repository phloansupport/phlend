import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import * as zf from "@/lib/zfunds.server";
import { SERVER_FILES } from "@/lib/app-source.server";

const adminOnly = (context) => {
  if (context.user?.role !== "admin") {
    throw Object.assign(new Error("Admin access is required to manage PHLEND."), { status: 403 });
  }
};

/* ----------------------------------------------------------- app source */

export const appSource = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    adminOnly(context);
    return { files: SERVER_FILES };
  });

/* -------------------------------------------------------------- balance */

export const zfSyncBalance = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    adminOnly(context);
    return zf.syncWallet(context.getBase44(), { force: true });
  });

/**
 * Minute heartbeat from the open console. Talks to PayMongo over plain HTTPS,
 * so it spends no integration credits; syncWallet itself throttles repeats.
 */
export const zfAutoSync = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    if (context.user?.role !== "admin") return { ok: false, skipped: "not_admin" };
    const base44 = context.getBase44();
    const config = await zf.getConfig(base44);
    if (config.auto_sync === false) return { ok: false, skipped: "auto_sync_off" };
    return zf.syncWallet(base44);
  });

export const zfStatus = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    adminOnly(context);
    const base44 = context.getBase44();
    const wallet = await zf.first(base44, "PayMongoWallet", {}, 1);
    const webhook = await zf.ensureWebhook(base44).catch(() => ({ ok: false }));
    return {
      paymongo_connected: zf.paymongoConnected(),
      webhook_secret_set: Boolean(zf.paymongoWebhookSecret()),
      webhook_registered: Boolean(webhook?.ok),
      wallet,
    };
  });

/* --------------------------------------------------------- institutions */

export const zfInstitutions = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    adminOnly(context);
    if (!zf.paymongoConnected()) return { connected: false, rows: [] };
    const [instapay, pesonet] = await Promise.all([
      zf.listInstitutions("instapay"),
      zf.listInstitutions("pesonet"),
    ]);
    return { connected: true, rows: [...instapay, ...pesonet] };
  });

/* ------------------------------------------------------------- services */

export const zfCreateService = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      name: z.string().min(2).max(60),
      code: z.string().min(2).max(24),
      callback_url: z.string().max(300).optional(),
      description: z.string().max(200).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    adminOnly(context);
    const base44 = context.getBase44();
    const config = await zf.getConfig(base44);
    const apiKey = zf.generateApiKey(config.mode);
    const service = await base44.asServiceRole.entities.Service.create({
      name: data.name,
      code: data.code.toLowerCase().replace(/[^a-z0-9_]/g, ""),
      description: data.description ?? "",
      status: "active",
      balance: 0,
      held_balance: 0,
      api_key_hash: await zf.sha256(apiKey),
      api_key_prefix: apiKey.slice(0, 12),
      api_key_last4: apiKey.slice(-4),
      api_key_created_date: zf.nowIso(),
      callback_url: data.callback_url ?? "",
      webhook_secret: `whsec_${zf.randomHex(16)}`,
      total_routed: 0,
    });
    return { service, api_key: apiKey };
  });

export const zfRotateKey = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ service_id: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    adminOnly(context);
    const base44 = context.getBase44();
    const config = await zf.getConfig(base44);
    const apiKey = zf.generateApiKey(config.mode);
    const service = await base44.asServiceRole.entities.Service.update(data.service_id, {
      api_key_hash: await zf.sha256(apiKey),
      api_key_prefix: apiKey.slice(0, 12),
      api_key_last4: apiKey.slice(-4),
      api_key_created_date: zf.nowIso(),
    });
    return { service, api_key: apiKey };
  });

export const zfUpdateService = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      service_id: z.string().min(1),
      name: z.string().max(60).optional(),
      description: z.string().max(200).optional(),
      status: z.enum(["active", "paused"]).optional(),
      callback_url: z.string().max(300).optional(),
      deposit_institution: z.string().max(80).optional(),
      deposit_account_name: z.string().max(120).optional(),
      deposit_account_number: z.string().max(40).optional(),
      deposit_qr_url: z.string().max(400).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    adminOnly(context);
    const { service_id, ...patch } = data;
    return context.getBase44().asServiceRole.entities.Service.update(service_id, patch);
  });

export const zfFundService = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      service_id: z.string().min(1),
      amount: z.number().positive().max(10000000),
      note: z.string().max(200).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    adminOnly(context);
    const base44 = context.getBase44();
    const service = await base44.asServiceRole.entities.Service.get(data.service_id);
    const updated = await base44.asServiceRole.entities.Service.update(data.service_id, {
      balance: zf.round2(Number(service.balance || 0) + data.amount),
    });
    await base44.asServiceRole.entities.Transaction.create({
      reference: zf.nextReference(),
      service_id: service.id,
      service_code: service.code,
      service_name: service.name,
      type: "adjustment",
      direction: "inbound",
      amount: zf.round2(data.amount),
      fee: 0,
      net_amount: zf.round2(data.amount),
      currency: "PHP",
      status: "succeeded",
      destination_label: "Balance funding",
      description: data.note || "Manual balance funding",
      events: [`${zf.nowIso()} · ₱${zf.round2(data.amount).toFixed(2)} funded by operator`],
    });
    return updated;
  });

/* ---------------------------------------------------------------- config */

export const zfUpdateConfig = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      mode: z.enum(["live", "sandbox"]).optional(),
      auto_sync: z.boolean().optional(),
      payout_fee: z.number().min(0).max(1000).optional(),
      transfer_fee: z.number().min(0).max(1000).optional(),
      provider_payout_fee: z.number().min(0).max(1000).optional(),
      provider_deposit_rate: z.number().min(0).max(100).optional(),
      min_payout: z.number().min(1).max(1000000).optional(),
      max_payout: z.number().min(1).max(10000000).optional(),
      default_provider: z.enum(["instapay", "pesonet"]).optional(),
      notify_callbacks: z.boolean().optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    adminOnly(context);
    const base44 = context.getBase44();
    const config = await zf.getConfig(base44);
    return base44.asServiceRole.entities.FundsConfig.update(config.id, data);
  });

/* --------------------------------------------------------------- payouts */

export const zfCreatePayout = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      service_id: z.string().min(1),
      amount: z.number().positive().max(10000000),
      account_name: z.string().min(2).max(120),
      account_number: z.string().min(4).max(40),
      institution: z.string().max(60).optional(),
      bic: z.string().max(20).optional(),
      description: z.string().max(200).optional(),
      provider: z.enum(["instapay", "pesonet"]).optional(),
      origin: z.string().max(300).optional(),
      enforce_minimum: z.boolean().optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    adminOnly(context);
    const base44 = context.getBase44();
    const service = await base44.asServiceRole.entities.Service.get(data.service_id);
    const result = await zf.createPayout({
      base44,
      service,
      enforceMinimum: data.enforce_minimum !== false,
      amount: data.amount,
      destination: {
        account_name: data.account_name,
        account_number: data.account_number,
        institution: data.institution,
        bic: data.bic,
        label: [data.institution, zf.maskAccount(data.account_number)].filter(Boolean).join(" · "),
      },
      description: data.description,
      provider: data.provider,
      origin: data.origin,
    });
    return result.transaction;
  });

export const zfPayQr = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      service_id: z.string().min(1),
      qr_string: z.string().min(10).max(1500),
      amount: z.number().positive().max(10000000),
      description: z.string().max(200).optional(),
      origin: z.string().max(300).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    adminOnly(context);
    const base44 = context.getBase44();
    const service = await base44.asServiceRole.entities.Service.get(data.service_id);
    return zf.payQr({
      base44,
      service,
      qrString: data.qr_string,
      amount: data.amount,
      description: data.description,
      origin: data.origin,
    });
  });

export const zfSettlePayout = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      transaction_id: z.string().min(1),
      outcome: z.enum(["succeeded", "failed"]),
      message: z.string().max(300).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    adminOnly(context);
    const base44 = context.getBase44();
    const txn = await base44.asServiceRole.entities.Transaction.get(data.transaction_id);
    return zf.settleTransaction({
      base44,
      txn,
      outcome: data.outcome,
      message: data.message || (data.outcome === "succeeded" ? "Marked settled by operator" : "Marked failed by operator"),
      source: "operator",
    });
  });

export const zfRefreshPayout = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ transaction_id: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    adminOnly(context);
    const base44 = context.getBase44();
    const txn = await base44.asServiceRole.entities.Transaction.get(data.transaction_id);
    return zf.refreshTransferStatus({ base44, txn });
  });

export const zfRetryPayout = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ transaction_id: z.string().min(1), origin: z.string().max(300).optional() }))
  .handler(async ({ data, context }) => {
    adminOnly(context);
    const base44 = context.getBase44();
    const original = await base44.asServiceRole.entities.Transaction.get(data.transaction_id);
    if (original.type !== "payout") throw new Error("Only payout requests can be retried.");
    const service = await base44.asServiceRole.entities.Service.get(original.service_id);
    const result = await zf.createPayout({
      base44,
      service,
      amount: original.amount,
      destination: {
        account_name: original.destination_name,
        account_number: original.destination_account,
        bic: original.destination_bic,
        label: original.destination_label,
      },
      description: `Retry of ${original.reference}`,
      externalReference: `${original.reference}-R${zf.randomHex(2).toUpperCase()}`,
      provider: original.provider === "pesonet" ? "pesonet" : "instapay",
      origin: data.origin,
    });
    return result.transaction;
  });

export const zfInternalTransfer = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      service_id: z.string().min(1),
      to_service_code: z.string().min(1),
      amount: z.number().positive().max(10000000),
      description: z.string().max(200).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    adminOnly(context);
    const base44 = context.getBase44();
    const from = await base44.asServiceRole.entities.Service.get(data.service_id);
    const to = await zf.first(base44, "Service", { code: data.to_service_code }, 1);
    const result = await zf.internalTransfer({
      base44,
      fromService: from,
      toService: to,
      amount: data.amount,
      description: data.description,
    });
    return result.transaction;
  });

export const zfCreateCollection = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      service_id: z.string().min(1),
      amount: z.number().positive().max(10000000),
      description: z.string().max(200).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    adminOnly(context);
    const base44 = context.getBase44();
    const service = await base44.asServiceRole.entities.Service.get(data.service_id);
    return zf.createCollection({
      base44,
      service,
      amount: data.amount,
      description: data.description,
    });
  });

export const zfReplayCallback = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ transaction_id: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    adminOnly(context);
    const base44 = context.getBase44();
    const txn = await base44.asServiceRole.entities.Transaction.get(data.transaction_id);
    let service = null;
    try {
      service = await base44.asServiceRole.entities.Service.get(txn.service_id);
    } catch {
      service = null;
    }
    return zf.dispatchCallback({ base44, service, txn });
  });

/* -------------------------------------------------------------- deposits */

export const zfCreateDeposit = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      service_id: z.string().min(1),
      amount: z.number().min(1).max(1000000),
    }),
  )
  .handler(async ({ data, context }) => {
    adminOnly(context);
    const base44 = context.getBase44();
    const service = await base44.asServiceRole.entities.Service.get(data.service_id);
    return zf.createDeposit({ base44, service, amount: data.amount });
  });

export const zfDepositStatus = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ transaction_id: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    adminOnly(context);
    const base44 = context.getBase44();
    const txn = await base44.asServiceRole.entities.Transaction.get(data.transaction_id);
    return zf.refreshDeposit({ base44, txn });
  });