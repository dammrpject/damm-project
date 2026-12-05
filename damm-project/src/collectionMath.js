import { MAX_PLAYER_PAYOUT_MULTIPLIER } from './gameEconomy.js'

export function randomIndex(randomValue, size) {
  if (!Number.isInteger(size) || size < 1) throw new RangeError('size must be a positive integer')
  const bounded = Math.max(0, Math.min(0.999999999999, Number(randomValue) || 0))
  return Math.floor(bounded * size)
}

export function collectionPayout(bet, won, baseMultiplier, targetRtp, defaultRtp, maxMultiplier = 100) {
  if (!won) return 0
  const safeBet = Math.max(0, Number(bet) || 0)
  const safeBase = Math.max(0, Number(baseMultiplier) || 0)
  const rtpScale = Math.max(50, Math.min(100, Number(targetRtp) || defaultRtp)) / Math.max(1, defaultRtp)
  return Math.round(safeBet * Math.min(MAX_PLAYER_PAYOUT_MULTIPLIER, maxMultiplier, safeBase * rtpScale))
}

export function isCollectionGameId(gameId) {
  return Number.isInteger(gameId) && gameId >= 27 && gameId <= 66
}
