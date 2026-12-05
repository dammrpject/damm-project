export function crashMultiplier(randomValue, rtpPercent) {
  const roll = Math.max(0, Math.min(1 - Number.EPSILON, randomValue))
  const rtp = Math.max(0, Math.min(100, rtpPercent)) / 100
  return Math.max(1.01, Math.floor((rtp / (1 - roll)) * 100) / 100)
}

export function isCashoutAvailable(multiplier) {
  return multiplier > 1.05
}

export function risingMultiplier(elapsedSeconds) {
  const elapsed = Math.max(0, Number(elapsedSeconds) || 0)
  return Number((Math.floor(Math.exp(elapsed * 0.32) * 10) / 10).toFixed(1))
}

export function qaMultiplierOptions(isArcadeGame) {
  return isArcadeGame ? [1, 2, 3, 4, 1000] : [1, 2, 3, 4]
}

export function normalizeQaMultiplier(value, isArcadeGame) {
  const multiplier = Number(value)
  const maximum = isArcadeGame ? 1000 : 4
  return Number.isFinite(multiplier) ? Math.max(1, Math.min(maximum, multiplier)) : 1
}

export function effectiveQaMultiplier(value, isAdmin) {
  return normalizeQaMultiplier(value, isAdmin)
}

export function raceOutcome(randomValue, odds, rtpPercent) {
  const roll = Math.max(0, Math.min(1 - Number.EPSILON, randomValue))
  const rtp = Math.max(0, Math.min(100, rtpPercent)) / 100
  let cumulativeChance = 0

  for (let index = 0; index < odds.length; index += 1) {
    cumulativeChance += rtp / odds[index]
    if (roll < cumulativeChance) return index
  }

  return -1
}
