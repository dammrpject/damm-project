export const FREE_DAILY_DEPOSITS = 5

export function normalizeDepositQuota(value, today) {
  if (!value || value.date !== today) return { date: today, freeUsed: 0, adCredits: 0 }
  return {
    date: today,
    freeUsed: Math.max(0, Math.min(FREE_DAILY_DEPOSITS, Math.floor(Number(value.freeUsed) || 0))),
    adCredits: Math.max(0, Math.floor(Number(value.adCredits) || 0)),
  }
}

export function canMakeDeposit(quota) {
  return quota.freeUsed < FREE_DAILY_DEPOSITS || quota.adCredits > 0
}

export function grantAdDepositCredit(quota) {
  return { ...quota, adCredits: quota.adCredits + 1 }
}

export function consumeDepositCredit(quota) {
  if (quota.freeUsed < FREE_DAILY_DEPOSITS) return { ...quota, freeUsed: quota.freeUsed + 1 }
  if (quota.adCredits > 0) return { ...quota, adCredits: quota.adCredits - 1 }
  throw new Error('Deposit quota is exhausted; a rewarded ad is required.')
}
