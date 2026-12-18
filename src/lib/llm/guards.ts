export const MAX_INPUT_CHARS = 1500;
export const MAX_REQUESTS_PER_MINUTE = 5;
export const DAILY_SPEND_CAP_USD = 4.5; // hard buffer below the $5/day limit
export const ESTIMATED_COST_PER_INTAKE_USD = 0.005; // conservative upper bound

const ipBuckets = new Map<string, number[]>();
let budgetDay = new Date().toISOString().slice(0, 10);
let dailySpendUsd = 0;

function resetBudgetIfNewDay(): void {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== budgetDay) {
    budgetDay = today;
    dailySpendUsd = 0;
  }
}

export function checkRateLimit(ip: string): {
  allowed: boolean;
  retryAfterSec: number;
} {
  const now = Date.now();
  const windowMs = 60_000;
  const recent = (ipBuckets.get(ip) ?? []).filter((ts) => now - ts < windowMs);

  if (recent.length >= MAX_REQUESTS_PER_MINUTE) {
    const retryAfterSec = Math.ceil((windowMs - (now - recent[0])) / 1000);
    return { allowed: false, retryAfterSec };
  }

  recent.push(now);
  ipBuckets.set(ip, recent);
  return { allowed: true, retryAfterSec: 0 };
}

export function canSpendDailyBudget(): boolean {
  resetBudgetIfNewDay();
  return dailySpendUsd + ESTIMATED_COST_PER_INTAKE_USD <= DAILY_SPEND_CAP_USD;
}

export function recordEstimatedSpend(
  amountUsd = ESTIMATED_COST_PER_INTAKE_USD,
): void {
  resetBudgetIfNewDay();
  dailySpendUsd += amountUsd;
}
