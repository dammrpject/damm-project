export const MAX_PLAYER_RTP = 60
export const MAX_PLAYER_PAYOUT_MULTIPLIER = 5
export const MAX_SCATTER_BONUS_MULTIPLIER = 10
export const LOSSES_REQUIRED_PER_WIN = 3

export function playerRtp(target) {
  const value = Number(target)
  return Number.isFinite(value) ? Math.min(MAX_PLAYER_RTP, Math.max(0, value)) : MAX_PLAYER_RTP
}

export function capPayoutToBet(payout, bet, multiplier = MAX_PLAYER_PAYOUT_MULTIPLIER) {
  const amount = Math.max(0, Number(payout) || 0)
  const wager = Math.max(0, Number(bet) || 0)
  const maximum = Math.max(0, Number(multiplier) || 0)
  return Math.min(Math.round(amount), Math.round(wager * maximum))
}
