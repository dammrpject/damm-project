export function crashMultiplier(randomValue, rtpPercent) {
  const roll = Math.max(0, Math.min(1 - Number.EPSILON, randomValue))
  const rtp = Math.max(0, Math.min(100, rtpPercent)) / 100
  return Math.max(1.01, Math.floor((rtp / (1 - roll)) * 100) / 100)
}

export function isCashoutAvailable(multiplier) {
  return multiplier > 1.05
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
