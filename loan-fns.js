import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import * as loans from "@/lib/loans.server";
import { APPROVAL_CAP, creditLimit, EMPLOYMENT, TENURE } from "@/lib/credit";
import { quoteAdvance } from "@/lib/advance.server";
import { buildCatalog } from "@/lib/institutions";
import { ID_TYPE_VALUES } from "@/lib/kyc";
import * as zf from "@/lib/zfunds.server";
import { DEMO_KYC } from "@/lib/demo";

const accountNumber = () => `PHL-${zf.randomHex(4).toUpperCase()}`;

const adminOnly = (context) => {
  if (context.user?.role !== "admin") {
    throw Object.assign(new Error("Admin access is required to manage PHLEND."), { status: 403 });
  }
};

export const phCreateBorrower = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      full_name: z.string().min(2).max(120),
      phone: z.string().max(30).optional(),
      email: z.string().max(120).optional(),
      address: z.string().max(300).optional(),
      id_number: z.string().max(60).optional(),
      notes: z.string().max(400).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    adminOnly(context);
    return context.getBase44().asServiceRole.entities.Borrower.create({
      full_name: data.full_name.trim(),
      phone: data.phone ?? "",
      email: data.email ?? "",
      address: data.address ?? "",
      id_number: data.id_number ?? "",
      notes: data.notes ?? "",
      status: "active",
    });
  });

export const phCreateLoan = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      borrower_id: z.string().min(1),
      principal: z.number().positive().max(10000000),
      interest_rate: z.number().min(0).max(100),
      term_months: z.number().int().min(1).max(60),
      start_date: z.string().optional(),
      purpose: z.string().max(200).optional(),
      notes: z.string().max(400).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    adminOnly(context);
    return loans.createLoan({ base44: context.getBase44(), data });
  });

/** The signed-in borrower's own account, matched by email. Never another borrower's data. */
export const phMyAccount = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const svc = context.getBase44().asServiceRole.entities;
    const email = String(context.user?.email || "").trim().toLowerCase();
    const empty = { borrower: null, loans: [], repayments: [], applications: [] };
    if (!email) return empty;

    const borrowerPage = await svc.Borrower.filter({}, { limit: 200 });
    const borrower = (borrowerPage?.items ?? []).find(
      (row) => String(row.email || "").trim().toLowerCase() === email,
    );
    if (!borrower) return empty;

    // A demo account is always ready: approved for the demo limit on first open.
    if (borrower.is_demo) await demoApproval(svc, borrower, borrower.email);

    const loanPage = await svc.Loan.filter({ borrower_id: borrower.id }, { sort: "-created_date", limit: 50 });
    const loans = loanPage?.items ?? [];
    const ids = loans.map((loan) => loan.id);
    const repayments = ids.length
      ? ((await svc.Repayment.filter({ loan_id: { $in: ids } }, { sort: "-paid_at", limit: 200 }))?.items ?? [])
      : [];

    const applicationPage = await svc.LoanApplication.filter(
      { borrower_id: borrower.id },
      { sort: "-created_date", limit: 20 },
    );

    return { borrower, loans, repayments, applications: applicationPage?.items ?? [] };
  });

const APPLICATION_RATE = 5;

const text = (max = 160) => z.string().max(max).optional();
const money = (max = 1000000) => z.number().min(0).max(max).optional();
const count = (max = 99) => z.number().int().min(0).max(max).optional();

const PROFILE_FIELDS = {
  first_name: text(60),
  middle_name: text(60),
  last_name: text(60),
  suffix: text(10),
  mother_maiden_name: text(120),
  birth_date: text(30),
  birth_place: text(120),
  gender: text(20),
  nationality: text(40),
  civil_status: text(20),
  dependents: count(20),
  education: text(40),
  mobile: text(20),
  alt_mobile: text(20),
  landline: text(20),
  contact_email: text(120),
  tin: text(30),
  sss: text(30),
  gsis: text(30),
  psn: text(30),
  region: text(80),
  province: text(80),
  city: text(120),
  barangay: text(120),
  street: text(200),
  permanent_address: text(200),
  stay_years: count(99),
  stay_months: count(11),
  home_ownership: text(40),
  monthly_rent: money(),
  landmark: text(120),
  source_of_funds: text(40),
  employer_address: text(200),
  employer_landline: text(20),
  job_title: text(80),
  rank: text(60),
  department: text(80),
  employment_status: text(40),
  date_hired: text(30),
  previous_employer: text(120),
  gross_income: money(),
  net_income: money(),
  allowances: money(),
  other_income: money(),
  monthly_expenses: money(),
  comaker_name: text(120),
  comaker_birth_date: text(30),
  comaker_mobile: text(20),
  comaker_tin: text(30),
  comaker_employer: text(120),
  comaker_address: text(200),
  comaker_job_title: text(80),
  comaker_income: money(),
  references: z
    .array(
      z.object({
        name: z.string().max(120),
        relationship: z.string().max(60),
        address: z.string().max(200),
        mobile: z.string().max(20),
      }),
    )
    .max(3)
    .optional(),
};

/** A borrower files their own credit application; the lending team reviews it. */
export const phApplyLoan = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      term_months: z.number().int().min(3).max(24),
      purpose: z.string().max(120).optional(),
      employment: z.enum(EMPLOYMENT),
      employer: z.string().max(120).optional(),
      tenure: z.enum(TENURE),
      monthly_income: z.number().min(1).max(1000000),
      other_obligations: z.number().min(0).max(1000000).optional(),
      age: z.number().int().min(18).max(65),
      id_type: z.enum(ID_TYPE_VALUES),
      id_number: z.string().min(3).max(40),
      id_front_uri: z.string().min(3).max(400),
      id_back_uri: z.string().min(3).max(400),
      selfie_uri: z.string().min(3).max(400),
      face_match_score: z.number().min(0).max(100),
      liveness_passed: z.literal(true),
      ...PROFILE_FIELDS,
    }),
  )
  .handler(async ({ data, context }) => {
    const svc = context.getBase44().asServiceRole.entities;
    const email = String(context.user?.email || "").trim().toLowerCase();
    const borrowerPage = await svc.Borrower.filter({}, { limit: 200 });
    const borrower = (borrowerPage?.items ?? []).find(
      (row) => String(row.email || "").trim().toLowerCase() === email,
    );
    if (!borrower) {
      throw Object.assign(new Error("No borrower account is linked to this login."), { status: 404 });
    }

    const pending = await svc.LoanApplication.filter(
      { borrower_id: borrower.id, status: "pending" },
      { limit: 1 },
    );
    if ((pending?.items ?? []).length) {
      throw Object.assign(new Error("You already have an application under review."), { status: 409 });
    }

    // The amount is never chosen by the borrower: the app sets the limit.
    const decision = creditLimit({
      monthly_income: data.monthly_income,
      other_obligations: data.other_obligations ?? 0,
      employment: data.employment,
      tenure: data.tenure,
      age: data.age,
      term_months: data.term_months,
      ids: [data.tin, data.sss, data.gsis, data.psn].filter((value) => String(value ?? "").trim()).length,
    });
    // A borrower who does not pass the automatic check is still filed, so a
    // credit officer can review it by hand within 1 to 3 days.
    const math = loans.computeLoan({
      principal: decision.eligible ? decision.limit : 0,
      interest_rate: APPLICATION_RATE,
      term_months: data.term_months,
    });

    const NUMERIC_PROFILE = [
      "dependents",
      "stay_years",
      "stay_months",
      "monthly_rent",
      "gross_income",
      "net_income",
      "allowances",
      "other_income",
      "monthly_expenses",
      "comaker_income",
    ];
    const profile = Object.fromEntries(
      Object.keys(PROFILE_FIELDS).map((key) => {
        if (key === "references") return [key, data.references ?? []];
        if (NUMERIC_PROFILE.includes(key)) return [key, data[key] ?? 0];
        return [key, String(data[key] ?? "").trim()];
      }),
    );

    const application = await svc.LoanApplication.create({
      ...profile,
      reference: loans.loanReference(),
      borrower_id: borrower.id,
      borrower_name: borrower.full_name,
      borrower_email: data.contact_email || borrower.email || "",
      amount: math.principal,
      credit_limit: decision.eligible ? decision.limit : 0,
      interest_rate: math.interest_rate,
      term_months: math.term_months,
      monthly_payment: math.monthly_payment,
      total_payable: math.total_payable,
      purpose: data.purpose ?? "",
      employment: data.employment,
      employer: data.employer ?? "",
      tenure: data.tenure,
      age: data.age,
      monthly_income: data.monthly_income,
      other_obligations: data.other_obligations ?? 0,
      id_type: data.id_type,
      id_number: data.id_number,
      id_front_uri: data.id_front_uri,
      id_back_uri: data.id_back_uri,
      selfie_uri: data.selfie_uri,
      face_match_score: data.face_match_score,
      liveness_passed: data.liveness_passed,
      status: "pending",
      submitted_at: loans.nowIso(),
      notes: decision.eligible ? "" : `Automatic check: ${decision.reason}`,
    });

    // The liveness selfie doubles as the borrower's profile photo.
    await svc.Borrower.update(borrower.id, { selfie_uri: data.selfie_uri });

    return application;
  });

/**
 * Runs after the on-screen review. Eligible applicants are approved on the spot
 * up to the approval cap; everyone else is queued for a credit officer.
 */
export const phEvaluateApplication = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ application_id: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    const svc = context.getBase44().asServiceRole.entities;
    const application = await svc.LoanApplication.get(data.application_id);
    const email = String(context.user?.email || "").trim().toLowerCase();
    const borrowerPage = await svc.Borrower.filter({}, { limit: 200 });
    const borrower = (borrowerPage?.items ?? []).find(
      (row) => String(row.email || "").trim().toLowerCase() === email,
    );
    if (!borrower || application.borrower_id !== borrower.id) {
      throw Object.assign(new Error("This application is not on your account."), { status: 403 });
    }
    if (application.status !== "pending") {
      return {
        status: application.status,
        limit: Number(application.credit_limit || 0),
        monthly_payment: Number(application.monthly_payment || 0),
        term_months: application.term_months,
        reason: "",
      };
    }

    if (Number(application.face_match_score) < 70) {
      await svc.LoanApplication.update(application.id, {
        notes: "Selfie match needs a credit officer. Please wait 1 to 3 days for approval.",
      });
      return {
        status: "pending",
        limit: 0,
        monthly_payment: 0,
        term_months: application.term_months,
        reason: "Your selfie match is below the automatic threshold, so a person will check it.",
      };
    }

    const decision = creditLimit({
      monthly_income: application.monthly_income,
      other_obligations: application.other_obligations,
      employment: application.employment,
      tenure: application.tenure,
      age: application.age,
      term_months: application.term_months,
      ids: [application.tin, application.sss, application.gsis, application.psn].filter((value) =>
        String(value ?? "").trim(),
      ).length,
    });

    if (!decision.eligible) {
      await svc.LoanApplication.update(application.id, {
        notes: `Needs a credit officer: ${decision.reason} Please wait 1 to 3 days for approval.`,
      });
      return {
        status: "pending",
        limit: 0,
        monthly_payment: 0,
        term_months: application.term_months,
        reason: decision.reason,
      };
    }

    const limit = Math.min(APPROVAL_CAP, decision.limit);
    const math = loans.computeLoan({
      principal: limit,
      interest_rate: APPLICATION_RATE,
      term_months: application.term_months || 6,
    });
    await svc.LoanApplication.update(application.id, {
      status: "approved",
      amount: math.principal,
      credit_limit: limit,
      monthly_payment: math.monthly_payment,
      total_payable: math.total_payable,
      notes: "Approved automatically by PHLEND scoring.",
    });
    return {
      status: "approved",
      limit,
      monthly_payment: math.monthly_payment,
      total_payable: math.total_payable,
      term_months: math.term_months,
      reason: "",
    };
  });

/** A credit officer approves (with a limit) or declines an application by hand. */
export const phReviewApplication = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      application_id: z.string().min(1),
      decision: z.enum(["approved", "declined"]),
      limit: z.number().min(500).max(APPROVAL_CAP).optional(),
      notes: z.string().max(300).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    adminOnly(context);
    const svc = context.getBase44().asServiceRole.entities;
    const application = await svc.LoanApplication.get(data.application_id);

    if (data.decision === "declined") {
      return svc.LoanApplication.update(application.id, {
        status: "declined",
        amount: 0,
        credit_limit: 0,
        monthly_payment: 0,
        total_payable: 0,
        notes: data.notes || "Declined after manual review.",
      });
    }

    const limit = Math.min(APPROVAL_CAP, data.limit || APPROVAL_CAP);
    const math = loans.computeLoan({
      principal: limit,
      interest_rate: APPLICATION_RATE,
      term_months: application.term_months || 6,
    });
    return svc.LoanApplication.update(application.id, {
      status: "approved",
      amount: math.principal,
      credit_limit: limit,
      monthly_payment: math.monthly_payment,
      total_payable: math.total_payable,
      notes: data.notes || "Approved after manual review.",
    });
  });

export const phRecordRepayment = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      loan_id: z.string().min(1),
      amount: z.number().positive().max(10000000),
      method: z.enum(["cash", "gcash", "bank_transfer"]),
      reference: z.string().max(80).optional(),
      paid_at: z.string().optional(),
      notes: z.string().max(300).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    adminOnly(context);
    return loans.recordRepayment({ base44: context.getBase44(), data });
  });

/** A newly verified applicant gets their own borrower account and PHLEND account number. */
export const phRegisterBorrower = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      full_name: z.string().min(2).max(120),
      phone: z.string().max(20).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const svc = context.getBase44().asServiceRole.entities;
    const email = String(context.user?.email || "").trim().toLowerCase();
    const existing = await svc.Borrower.filter({ email }, { limit: 1 });
    const found = (existing?.items ?? [])[0];
    if (found) {
      const patch = {};
      if (!found.phone && data.phone) patch.phone = data.phone;
      if (!found.account_number) patch.account_number = accountNumber();
      return Object.keys(patch).length ? svc.Borrower.update(found.id, patch) : found;
    }
    return svc.Borrower.create({
      full_name: data.full_name,
      phone: data.phone ?? "",
      email,
      account_number: accountNumber(),
      status: "active",
    });
  });

/** Links the PadalaPay account number the borrower signed in with to their PHLEND record. */
export const phLinkPadalaPay = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ account_number: z.string().min(4).max(40) }))
  .handler(async ({ data, context }) => {
    const svc = context.getBase44().asServiceRole.entities;
    const email = String(context.user?.email || "").trim().toLowerCase();
    const page = await svc.Borrower.filter({}, { limit: 200 });
    const borrower = (page?.items ?? []).find(
      (row) => String(row.email || "").trim().toLowerCase() === email,
    );
    if (!borrower) {
      throw Object.assign(new Error("No PHLEND account is linked to this email yet. Apply first."), { status: 404 });
    }
    if (borrower.status === "blocked") {
      throw Object.assign(new Error("This account is on hold. Contact PHLEND support."), { status: 403 });
    }
    return svc.Borrower.update(borrower.id, { account_number: data.account_number.trim() });
  });

/** A borrower pays a scanned QR Ph / bank code through PayMongo. */
export const phPayQr = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      qr_string: z.string().min(10).max(1500),
      amount: z.number().positive().max(50000),
      description: z.string().max(120).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const email = String(context.user?.email || "").trim().toLowerCase();
    const borrowerPage = await base44.asServiceRole.entities.Borrower.filter({}, { limit: 200 });
    const borrower = (borrowerPage?.items ?? []).find(
      (row) => String(row.email || "").trim().toLowerCase() === email,
    );
    if (!borrower) {
      throw Object.assign(new Error("No borrower account is linked to this login."), { status: 404 });
    }
    if (borrower.status === "blocked") {
      throw Object.assign(new Error("Your account is on hold. Payments are disabled."), { status: 403 });
    }

    const service = await zf.first(base44, "Service", { status: "active" }, 1);
    if (!service) {
      throw Object.assign(new Error("Payments are not set up yet. Please try again later."), { status: 503 });
    }

    const txn = await zf.payQr({
      base44,
      service,
      qrString: data.qr_string,
      amount: data.amount,
      description: data.description || `QR payment by ${borrower.full_name}`,
    });

    return {
      id: txn.id,
      reference: txn.reference,
      status: txn.status,
      amount: txn.amount,
      fee: txn.fee,
      destination_name: txn.destination_name,
      destination_account: txn.destination_account,
      provider_message: txn.provider_message || "",
      created_date: txn.created_date,
    };
  });

/* ------------------------------------------------ cash advance disbursement */

const MIN_DISBURSE = 300;

/** Used when PayMongo's institution directory cannot be reached. */
const FALLBACK_INSTITUTIONS = [
  { name: "GCash", provider: "instapay", provider_code: "GXCHPHM2XXX" },
  { name: "Maya", provider: "instapay", provider_code: "PAPHPHM1XXX" },
  { name: "GrabPay", provider: "instapay", provider_code: "GPNEPHM2XXX" },
  { name: "ShopeePay", provider: "instapay", provider_code: "SHPHPHM2XXX" },
  { name: "Coins.ph", provider: "instapay", provider_code: "DCPHPHM1XXX" },
  { name: "BDO", provider: "pesonet", provider_code: "BNORPHMMXXX" },
  { name: "BPI", provider: "pesonet", provider_code: "BOPIPHMMXXX" },
  { name: "Metrobank", provider: "pesonet", provider_code: "MBTCPHMMXXX" },
  { name: "Landbank", provider: "pesonet", provider_code: "TLBPPHMMXXX" },
  { name: "UnionBank", provider: "pesonet", provider_code: "UBPHPHMMXXX" },
  { name: "RCBC", provider: "pesonet", provider_code: "RCBCPHMMXXX" },
  { name: "Security Bank", provider: "pesonet", provider_code: "SETCPHMMXXX" },
];

/** The signed-in borrower, their approved limit, and what is left of it. */
async function borrowerSnapshot(svc, email) {
  const borrowerPage = await svc.Borrower.filter({}, { limit: 200 });
  const borrower = (borrowerPage?.items ?? []).find(
    (row) => String(row.email || "").trim().toLowerCase() === email,
  );
  if (!borrower) {
    throw Object.assign(new Error("No borrower account is linked to this login."), { status: 404 });
  }

  const apps = await svc.LoanApplication.filter(
    { borrower_id: borrower.id, status: "approved" },
    { sort: "-created_date", limit: 5 },
  );
  const approved = (apps?.items ?? []).find((row) => Number(row.credit_limit) > 0);
  const limit = Number(approved?.credit_limit || 0);

  const loanPage = await svc.Loan.filter({ borrower_id: borrower.id, status: "active" }, { limit: 50 });
  const outstanding = (loanPage?.items ?? []).reduce((sum, row) => sum + Number(row.balance || 0), 0);
  const available = Math.max(0, zf.round2(limit - outstanding));

  return { borrower, limit, available };
}

/** The peso amounts of a draw, worked out on the server so no rate reaches the app. */
export const phDisburseQuote = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ amount: z.number().positive().max(100000) }))
  .handler(async ({ data, context }) => {
    const svc = context.getBase44().asServiceRole.entities;
    const email = String(context.user?.email || "").trim().toLowerCase();
    const { limit, available } = await borrowerSnapshot(svc, email);

    if (!limit) {
      throw Object.assign(new Error("You do not have an approved credit limit yet."), { status: 403 });
    }
    if (data.amount < MIN_DISBURSE) {
      throw Object.assign(new Error(`The smallest amount you can draw is ₱${MIN_DISBURSE}.`), { status: 400 });
    }
    if (data.amount > available) {
      throw Object.assign(new Error(`You can draw up to ₱${available.toFixed(2)} right now.`), { status: 400 });
    }

    return { ...quoteAdvance(data.amount), limit, available };
  });

/** E-wallets and banks a borrower can be paid out to, with their brand marks. */
export const phDisburseOptions = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async () => {
    const connected = zf.paymongoConnected();
    let rows = [];
    if (connected) {
      try {
        const [instapay, pesonet] = await Promise.all([
          zf.listInstitutions("instapay"),
          zf.listInstitutions("pesonet"),
        ]);
        rows = [...instapay, ...pesonet];
      } catch {
        rows = [];
      }
    }

    const catalog = buildCatalog(rows.length ? rows : FALLBACK_INSTITUTIONS).map((row) => ({
      key: row.key,
      name: row.name,
      kind: row.kind,
      code: row.primaryBic,
      rail: row.primaryRail,
      logo: row.logo ?? null,
      logoAlt: row.logoAlt ?? null,
    }));

    return {
      connected,
      ewallet: catalog.filter((row) => row.kind === "ewallet"),
      bank: catalog.filter((row) => row.kind === "bank"),
    };
  });

/** Draws from the approved limit and pays the money out to the chosen account. */
export const phDisburse = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      amount: z.number().positive().max(100000),
      institution_name: z.string().min(2).max(80),
      institution_code: z.string().max(20).optional(),
      rail: z.enum(["instapay", "pesonet"]).optional(),
      account_number: z.string().min(6).max(34),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const svc = base44.asServiceRole.entities;
    const email = String(context.user?.email || "").trim().toLowerCase();
    const { borrower, limit, available } = await borrowerSnapshot(svc, email);

    if (borrower.status === "blocked") {
      throw Object.assign(new Error("Your account is on hold. Please contact PHLEND support."), { status: 403 });
    }
    if (!limit) {
      throw Object.assign(new Error("You do not have an approved credit limit yet."), { status: 403 });
    }
    if (data.amount < MIN_DISBURSE) {
      throw Object.assign(new Error(`The smallest amount you can draw is ₱${MIN_DISBURSE}.`), { status: 400 });
    }
    if (data.amount > available) {
      throw Object.assign(new Error(`You can draw up to ₱${available.toFixed(2)} right now.`), { status: 400 });
    }
    if (!zf.paymongoConnected()) {
      throw Object.assign(
        new Error("We can't process your disbursement right now. Please try again."),
        { status: 503 },
      );
    }

    const quote = quoteAdvance(data.amount);

    // Pay out from whichever funded wallet can cover this transfer.
    const config = await zf.getConfig(base44);
    const needed = zf.round2(quote.net_proceeds + Number(config.payout_fee || 0));
    const funded = (await svc.Service.filter({ status: "active" }, { limit: 20 }))?.items ?? [];
    const service = funded
      .filter((row) => Number(row.balance || 0) >= needed)
      .sort((a, b) => Number(b.balance || 0) - Number(a.balance || 0))[0];
    if (!service) {
      throw Object.assign(
        new Error("We can't process your disbursement right now. Please try again."),
        { status: 503 },
      );
    }

    const accountNumber = data.account_number.replace(/\s+/g, "");
    const last4 = accountNumber.slice(-4);

    const loan = await svc.Loan.create({
      reference: loans.loanReference(),
      borrower_id: borrower.id,
      borrower_name: borrower.full_name,
      principal: quote.amount,
      interest_rate: 0,
      term_months: 1,
      monthly_payment: quote.total_payable,
      total_payable: quote.total_payable,
      amount_paid: 0,
      balance: quote.total_payable,
      start_date: loans.nowIso(),
      due_date: quote.due_date,
      status: "active",
      purpose: "Cash advance",
      kind: "advance",
      fees_total: quote.fees_total,
      net_proceeds: quote.net_proceeds,
      service_charge: quote.service_charge,
      payout_status: "queued",
      payout_destination: `${data.institution_name} ••••${last4}`,
      notes: `Drawn from approved limit of ₱${limit.toFixed(2)}`,
    });

    const cancel = (message) =>
      svc.Loan.update(loan.id, { status: "cancelled", payout_status: "failed", notes: message });

    let txn;
    try {
      const result = await zf.createPayout({
        base44,
        service,
        amount: quote.net_proceeds,
        // The amount is already bounded by the credit limit, so the operator's
        // payout minimum does not apply to a disbursement.
        enforceMinimum: false,
        destination: {
          account_name: borrower.full_name,
          account_number: accountNumber,
          institution: data.institution_name,
          bic: data.institution_code || "",
        },
        description: `PHLEND cash advance ${loan.reference}`,
        externalReference: loan.reference,
        provider: data.rail,
      });
      txn = result.transaction;
    } catch (error) {
      await cancel(error?.message || "The payout could not be created.");
      throw Object.assign(
        new Error("We can't process your disbursement right now. Please try again."),
        { status: 502 },
      );
    }

    if (txn.status === "failed") {
      await cancel(txn.provider_message || "The payout provider rejected the transfer.");
      throw Object.assign(
        new Error("We can't process your disbursement right now. Please try again."),
        { status: 502 },
      );
    }

    const updated = await svc.Loan.update(loan.id, {
      payout_reference: txn.reference,
      payout_status: txn.status === "succeeded" ? "sent" : "processing",
    });

    return {
      loan: updated,
      payout: {
        reference: txn.reference,
        status: txn.status,
        institution: data.institution_name,
        account_last4: last4,
      },
    };
  });

/* ------------------------------------------------------------ demo account */

export const DEMO_LIMIT = 5000;

/** The demo borrower's standing ₱5,000 approval, created once and reused. */
async function demoApproval(svc, borrower, email) {
  const approvedPage = await svc.LoanApplication.filter(
    { borrower_id: borrower.id, status: "approved" },
    { sort: "-created_date", limit: 1 },
  );
  const existing = (approvedPage?.items ?? [])[0];
  if (existing) {
    // Demo records filed before the sample KYC existed get it once, on open.
    if (!existing.selfie_uri) await svc.LoanApplication.update(existing.id, DEMO_KYC);
    return existing;
  }

  // The sample selfie doubles as the demo borrower's profile photo.
  if (!borrower.selfie_uri) await svc.Borrower.update(borrower.id, { selfie_uri: DEMO_KYC.selfie_uri });

  const math = loans.computeLoan({ principal: DEMO_LIMIT, interest_rate: APPLICATION_RATE, term_months: 6 });
  return svc.LoanApplication.create({
    reference: loans.loanReference(),
    borrower_id: borrower.id,
    borrower_name: borrower.full_name,
    borrower_email: borrower.email || email,
    amount: math.principal,
    credit_limit: DEMO_LIMIT,
    interest_rate: math.interest_rate,
    term_months: math.term_months,
    monthly_payment: math.monthly_payment,
    total_payable: math.total_payable,
    status: "approved",
    submitted_at: loans.nowIso(),
    ...DEMO_KYC,
    notes: "Demo account: approved for the demo limit. Sample KYC filed for review.",
  });
}

/** Admin: opens a sample account already approved, so the first sign-in lands on the dashboard. */
export const phCreateDemoAccount = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      full_name: z.string().min(2).max(120),
      email: z.string().min(5).max(120),
    }),
  )
  .handler(async ({ data, context }) => {
    adminOnly(context);
    const base44 = context.getBase44();
    const svc = base44.asServiceRole.entities;
    const email = data.email.trim().toLowerCase();

    let invited = false;
    let invite_error = "";
    try {
      await base44.users.inviteUser(email, "user");
      invited = true;
    } catch (error) {
      invite_error = String(error?.message || "The sign-in invite could not be sent.");
    }

    // Without a login on this email nobody can sign in, so report the truth.
    let has_login = invited;
    if (!has_login) {
      try {
        const userPage = await svc.User.filter({ email }, { limit: 1 });
        has_login = Boolean((userPage?.items ?? [])[0]);
      } catch {
        has_login = false;
      }
    }

    const page = await svc.Borrower.filter({ email }, { limit: 1 });
    const existing = (page?.items ?? [])[0];
    const borrower = existing
      ? await svc.Borrower.update(existing.id, { is_demo: true, full_name: data.full_name.trim() })
      : await svc.Borrower.create({
          full_name: data.full_name.trim(),
          email,
          account_number: accountNumber(),
          is_demo: true,
          status: "active",
        });

    // Approved on the spot, so the demo opens straight into the dashboard.
    await demoApproval(svc, borrower, email);

    return { borrower, invited, has_login, invite_error };
  });

/** A demo borrower skips the steps and is approved for the demo limit straight away. */
export const phDemoApply = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const svc = context.getBase44().asServiceRole.entities;
    const email = String(context.user?.email || "").trim().toLowerCase();
    const page = await svc.Borrower.filter({}, { limit: 200 });
    const borrower = (page?.items ?? []).find(
      (row) => String(row.email || "").trim().toLowerCase() === email,
    );
    if (!borrower || !borrower.is_demo) {
      throw Object.assign(new Error("This account is not a demo account."), { status: 403 });
    }

    const application = await demoApproval(svc, borrower, email);

    return {
      limit: Number(application.credit_limit || 0),
      monthly_payment: Number(application.monthly_payment || 0),
      term_months: application.term_months,
      application,
    };
  });

/** Admin: removes a demo account and everything filed under it. */
export const phRemoveDemoAccount = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ borrower_id: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    adminOnly(context);
    const svc = context.getBase44().asServiceRole.entities;
    const borrower = await svc.Borrower.get(data.borrower_id);
    if (!borrower.is_demo) {
      throw Object.assign(new Error("Only demo accounts can be removed here."), { status: 403 });
    }

    const loans = (await svc.Loan.filter({ borrower_id: borrower.id }, { limit: 500 }))?.items ?? [];
    const loanIds = loans.map((row) => row.id);
    if (loanIds.length) await svc.Repayment.deleteMany({ loan_id: { $in: loanIds } });
    await svc.Loan.deleteMany({ borrower_id: borrower.id });
    await svc.LoanApplication.deleteMany({ borrower_id: borrower.id });
    await svc.Borrower.delete(borrower.id);

    // Free the email so the same address can be used for a fresh demo account.
    let login_removed = false;
    const email = String(borrower.email || "").trim().toLowerCase();
    if (email) {
      try {
        const page = await svc.User.filter({ email }, { limit: 1 });
        const user = (page?.items ?? [])[0];
        if (user) {
          await svc.User.delete(user.id);
          login_removed = true;
        }
      } catch {
        login_removed = false;
      }
    }

    return { removed: true, login_removed };
  });

/* ------------------------------------------------------- loan management */

/** Admin: edits a loan's terms, due date, outstanding balance or status. */
export const phUpdateLoan = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      loan_id: z.string().min(1),
      principal: z.number().positive().max(10000000).optional(),
      interest_rate: z.number().min(0).max(100).optional(),
      term_months: z.number().int().min(1).max(60).optional(),
      due_date: z.string().max(40).optional(),
      balance: z.number().min(0).max(20000000).optional(),
      status: z.enum(["active", "closed", "cancelled"]).optional(),
      notes: z.string().max(400).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    adminOnly(context);
    const svc = context.getBase44().asServiceRole.entities;
    const loan = await svc.Loan.get(data.loan_id);

    const principal = data.principal ?? Number(loan.principal || 0);
    const rate = data.interest_rate ?? Number(loan.interest_rate || 0);
    const term = data.term_months ?? Number(loan.term_months || 1);
    const termsChanged =
      principal !== Number(loan.principal || 0) ||
      rate !== Number(loan.interest_rate || 0) ||
      term !== Number(loan.term_months || 1);

    const patch = {};
    if (termsChanged) {
      const math = loans.computeLoan({ principal, interest_rate: rate, term_months: term });
      patch.principal = math.principal;
      patch.interest_rate = math.interest_rate;
      patch.term_months = math.term_months;
      patch.total_payable = math.total_payable;
      patch.monthly_payment = math.monthly_payment;
      patch.balance = Math.max(0, zf.round2(math.total_payable - Number(loan.amount_paid || 0)));
      if (!data.due_date) {
        patch.due_date = loans.addMonths(loan.start_date || loans.nowIso(), math.term_months);
      }
    }
    if (data.due_date) patch.due_date = data.due_date;
    if (data.balance !== undefined) patch.balance = zf.round2(data.balance);
    if (data.status === "closed" && patch.balance === undefined) patch.balance = 0;
    if (data.status) patch.status = data.status;
    if (data.notes !== undefined) patch.notes = data.notes;

    return svc.Loan.update(loan.id, patch);
  });

/** Admin: sets a borrower's approved credit limit, creating the approval if needed. */
export const phSetCreditLimit = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      borrower_id: z.string().min(1),
      credit_limit: z.number().min(0).max(100000),
    }),
  )
  .handler(async ({ data, context }) => {
    adminOnly(context);
    const svc = context.getBase44().asServiceRole.entities;
    const borrower = await svc.Borrower.get(data.borrower_id);
    const page = await svc.LoanApplication.filter(
      { borrower_id: borrower.id, status: "approved" },
      { sort: "-created_date", limit: 1 },
    );
    const existing = (page?.items ?? [])[0];
    const limit = zf.round2(data.credit_limit);
    const math = loans.computeLoan({
      principal: limit,
      interest_rate: APPLICATION_RATE,
      term_months: Number(existing?.term_months || 6),
    });
    const patch = {
      amount: math.principal,
      credit_limit: limit,
      interest_rate: math.interest_rate,
      term_months: math.term_months,
      monthly_payment: math.monthly_payment,
      total_payable: math.total_payable,
      notes: `Credit limit set to ₱${limit.toFixed(2)} by the operator.`,
    };
    if (existing) return svc.LoanApplication.update(existing.id, patch);
    return svc.LoanApplication.create({
      ...patch,
      reference: loans.loanReference(),
      borrower_id: borrower.id,
      borrower_name: borrower.full_name,
      borrower_email: borrower.email || "",
      status: "approved",
      submitted_at: loans.nowIso(),
    });
  });