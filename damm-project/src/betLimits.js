export const MAX_GAME_BET = 1_200_000

export function maxArcadeSlotBet(otherActiveStake) {
  return Math.max(0, MAX_GAME_BET - Math.max(0, Number(otherActiveStake) || 0))
}

export function clampGameBet(amount, minimum = 500, maximum = MAX_GAME_BET) {
  return Math.max(minimum, Math.min(maximum, Math.floor(Number(amount) || minimum)))
}
