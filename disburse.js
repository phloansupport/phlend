/** Smallest amount a borrower can draw from their credit limit. */
export const MIN_DISBURSE = 300;

/**
 * What is left of an approved limit. Read straight from the borrower's own
 * records: the approved application sets the ceiling, active loans use it up.
 */
export function creditSnapshot(applications = [], loans = []) {
  const approved = applications.find((row) => row.status === "approved" && Number(row.credit_limit) > 0);
  const limit = Number(approved?.credit_limit || 0);
  const outstanding = loans
    .filter((row) => row.status === "active")
    .reduce((sum, row) => sum + Number(row.balance || 0), 0);
  const available = Math.max(0, Math.round((limit - outstanding) * 100) / 100);
  return { limit, outstanding, available };
}

export const dueLabel = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "Asia/Manila",
  });
};