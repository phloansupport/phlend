const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

export const loanError = (status, message) => Object.assign(new Error(message), { status });

export const nowIso = () => new Date().toISOString();

export function loanReference() {
  const d = new Date();
  const stamp = String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, "0");
  const rand = [...crypto.getRandomValues(new Uint8Array(3))]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
  return `PHL-${stamp}-${rand}`;
}

export function addMonths(iso, months) {
  const d = new Date(iso);
  d.setMonth(d.getMonth() + Number(months || 0));
  return d.toISOString();
}

/** Flat monthly interest: total interest = principal × rate% × months. */
export function computeLoan({ principal, interest_rate, term_months }) {
  const p = round2(principal);
  const rate = Number(interest_rate) || 0;
  const term = Math.max(1, Math.round(Number(term_months) || 1));
  const interest = round2((p * rate * term) / 100);
  const total = round2(p + interest);
  return {
    principal: p,
    interest_rate: rate,
    term_months: term,
    total_interest: interest,
    total_payable: total,
    monthly_payment: round2(total / term),
  };
}

export async function createLoan({ base44, data }) {
  const borrower = await base44.asServiceRole.entities.Borrower.get(data.borrower_id);
  const math = computeLoan(data);
  const start = data.start_date || nowIso();

  return base44.asServiceRole.entities.Loan.create({
    reference: loanReference(),
    borrower_id: borrower.id,
    borrower_name: borrower.full_name,
    principal: math.principal,
    interest_rate: math.interest_rate,
    term_months: math.term_months,
    monthly_payment: math.monthly_payment,
    total_payable: math.total_payable,
    amount_paid: 0,
    balance: math.total_payable,
    start_date: start,
    due_date: addMonths(start, math.term_months),
    status: "active",
    purpose: data.purpose || "",
    notes: data.notes || "",
  });
}

export async function recordRepayment({ base44, data }) {
  const loan = await base44.asServiceRole.entities.Loan.get(data.loan_id);
  if (loan.status !== "active") throw loanError(409, "This loan is already closed.");

  const amount = round2(data.amount);
  if (!(amount > 0)) throw loanError(400, "Enter an amount greater than zero.");
  const balanceBefore = round2(loan.balance);
  if (amount > balanceBefore) {
    throw loanError(400, `The remaining balance is only ₱${balanceBefore.toFixed(2)}.`);
  }

  const repayment = await base44.asServiceRole.entities.Repayment.create({
    loan_id: loan.id,
    loan_reference: loan.reference,
    borrower_name: loan.borrower_name,
    amount,
    method: data.method || "cash",
    reference: data.reference || "",
    paid_at: data.paid_at || nowIso(),
    notes: data.notes || "",
  });

  const balance = round2(balanceBefore - amount);
  const updated = await base44.asServiceRole.entities.Loan.update(loan.id, {
    amount_paid: round2(Number(loan.amount_paid || 0) + amount),
    balance,
    status: balance <= 0 ? "closed" : loan.status,
  });

  return { loan: updated, repayment };
}