export const MAX_PLAYER_RTP: number
export const MAX_PLAYER_PAYOUT_MULTIPLIER: number
export const MAX_SCATTER_BONUS_MULTIPLIER: number
export const LOSSES_REQUIRED_PER_WIN: number
export function playerRtp(target: number): number
export function capPayoutToBet(payout: number, bet: number, multiplier?: number): number
