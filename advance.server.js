/**
 * PHLEND cash advance: the borrower draws from an approved credit limit.
 *
 * The schedule is a single payment on the next 15th or 30th (whichever comes
 * first). Interest is charged for the days between release and that date, and
 * the two charges are taken out of the amount before it is sent, so the money
 * the borrower actually receives is smaller than the amount they draw.
 *
 * Everything here stays on the server: the borrower only ever sees the peso
 * amounts, never the rates behind them.
 */

const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

/** 0.390% of the drawn amount for each day until the due date. */
const DAILY_INTEREST = 0.0039;
const PROCESSING_RATE = 0.02;
const GOVERNMENT_RATE = 0.03;

const DAY_MS = 86400000;
const PH_OFFSET_MS = 8 * 60 * 60 * 1000;

/** A calendar date, with the day pulled back to the month's last day (Feb 30 → Feb 28). */
const onDay = (year, month, day) => {
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return Date.UTC(year, month, Math.min(day, lastDay));
};

/** The next 15th or 30th on the Philippine calendar, and the days until it. */
export function nextDueDate(now = new Date()) {
  const shifted = new Date(now.getTime() + PH_OFFSET_MS);
  const year = shifted.getUTCFullYear();
  const month = shifted.getUTCMonth();
  const day = shifted.getUTCDate();
  const today = Date.UTC(year, month, day);

  const due =
    [onDay(year, month, 15), onDay(year, month, 30), onDay(year, month + 1, 15)].find(
      (candidate) => candidate > today,
    ) ?? onDay(year, month + 1, 30);

  return {
    // Stored as midnight in Manila on the due date.
    iso: new Date(due - PH_OFFSET_MS).toISOString(),
    days: Math.max(1, Math.round((due - today) / DAY_MS)),
  };
}

export function quoteAdvance(amount, now = new Date()) {
  const drawn = round2(amount);
  const processing_fee = round2(drawn * PROCESSING_RATE);
  const government_fee = round2(drawn * GOVERNMENT_RATE);
  const fees_total = round2(processing_fee + government_fee);
  const net_proceeds = round2(drawn - fees_total);
  const { iso, days } = nextDueDate(now);
  const service_charge = round2(drawn * DAILY_INTEREST * days);
  const total_payable = round2(drawn + service_charge);

  return {
    amount: drawn,
    processing_fee,
    government_fee,
    fees_total,
    net_proceeds,
    service_charge,
    total_payable,
    due_date: iso,
    days,
  };
}