export const FREE_DAILY_DEPOSITS = 5
export const MAX_TOPUP_CREDIT = 50_000
export const FREE_DAILY_CREDIT_LIMIT = FREE_DAILY_DEPOSITS * MAX_TOPUP_CREDIT

export function normalizeDepositQuota(value, today) {
  if (!value || value.date !== today) return { date: today, freeUsed: 0, adCredits: 0, creditUsed: 0 }
  return {
    date: today,
    freeUsed: Math.max(0, Math.min(FREE_DAILY_DEPOSITS, Math.floor(Number(value.freeUsed) || 0))),
    adCredits: Math.max(0, Math.floor(Number(value.adCredits) || 0)),
    creditUsed: Math.max(0, Math.min(FREE_DAILY_CREDIT_LIMIT, Math.floor(Number(value.creditUsed) || 0))),
  }
}

export function canMakeDeposit(quota) {
  return quota.creditUsed < FREE_DAILY_CREDIT_LIMIT && (quota.freeUsed < FREE_DAILY_DEPOSITS || quota.adCredits > 0)
}

export function grantAdDepositCredit(quota) {
  return { ...quota, adCredits: quota.adCredits + 1 }
}

export function consumeDepositCredit(quota, amount = 10_000) {
  const current = normalizeDepositQuota(quota, quota.date)
  const credit = Math.min(MAX_TOPUP_CREDIT, FREE_DAILY_CREDIT_LIMIT - current.creditUsed, Math.max(0, Math.floor(Number(amount) || 0)))
  if (credit === 0) throw new Error('Daily game-credit top-up limit is exhausted.')
  if (current.freeUsed < FREE_DAILY_DEPOSITS) return { ...current, freeUsed: current.freeUsed + 1, creditUsed: current.creditUsed + credit }
  if (current.adCredits > 0) return { ...current, adCredits: current.adCredits - 1, creditUsed: current.creditUsed + credit }
  throw new Error('Deposit quota is exhausted; a rewarded ad is required.')
}
