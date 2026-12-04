export type DepositQuota = { date: string; freeUsed: number; adCredits: number }
export const FREE_DAILY_DEPOSITS: number
export function normalizeDepositQuota(value: Partial<DepositQuota> | null, today: string): DepositQuota
export function canMakeDeposit(quota: DepositQuota): boolean
export function grantAdDepositCredit(quota: DepositQuota): DepositQuota
export function consumeDepositCredit(quota: DepositQuota): DepositQuota
