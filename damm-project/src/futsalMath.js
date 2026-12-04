const SCORE_MULTIPLIERS = [0, 0, 0, 0.75, 1.3, 2]
const EXPECTED_BASE_RETURN = 228 / 243

export function isGoal(shotDirection, keeperDirection) {
  return shotDirection !== keeperDirection
}

export function keeperDirectionForShot(shotDirection, randomValue, forceMode, isAdmin) {
  if (!isAdmin && forceMode === 'Force Win (QA)') return (shotDirection + 1) % 3
  if (!isAdmin && forceMode === 'Force Lose (QA)') return shotDirection
  return Math.min(2, Math.max(0, Math.floor(randomValue * 3)))
}

export function futsalPayout(bet, goals, simulatedRtp, qaMultiplier = 1) {
  const scoreMultiplier = SCORE_MULTIPLIERS[Math.min(5, Math.max(0, Math.floor(goals)))] ?? 0
  const rtpScale = Math.max(0, Math.min(100, simulatedRtp)) / (EXPECTED_BASE_RETURN * 100)
  return Math.round(Math.max(0, bet) * scoreMultiplier * rtpScale * Math.max(1, qaMultiplier))
}
