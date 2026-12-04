export const MAX_GAME_HISTORY = 50

export function gameHistoryKey(gameId) {
  if (!Number.isInteger(gameId) || gameId < 1) throw new RangeError('gameId must be a positive integer')
  return `damm_game_history_${gameId}`
}

export function gameResultCountsKey(gameId) {
  if (!Number.isInteger(gameId) || gameId < 1) throw new RangeError('gameId must be a positive integer')
  return `damm_game_result_counts_${gameId}`
}

export function normalizeGameHistory(value) {
  if (!Array.isArray(value)) return []
  return value
    .filter(entry =>
      entry &&
      typeof entry.id === 'string' &&
      typeof entry.time === 'string' &&
      Number.isFinite(entry.bet) &&
      Number.isFinite(entry.payout) &&
      typeof entry.summary === 'string' &&
      (entry.outcome === 'win' || entry.outcome === 'loss' || entry.outcome === 'push'),
    )
    .slice(0, MAX_GAME_HISTORY)
}

export function summarizeGameResults(history) {
  return normalizeGameHistory(history).reduce((counts, entry) => {
    counts[entry.outcome === 'win' ? 'wins' : entry.outcome === 'loss' ? 'losses' : 'pushes']++
    return counts
  }, { wins: 0, losses: 0, pushes: 0 })
}

export function normalizeGameResultCounts(value) {
  if (!value || typeof value !== 'object') return { wins: 0, losses: 0, pushes: 0 }
  const count = field => Number.isFinite(value[field]) ? Math.max(0, Math.floor(value[field])) : 0
  return { wins: count('wins'), losses: count('losses'), pushes: count('pushes') }
}

export function incrementGameResultCounts(counts, outcome) {
  const next = normalizeGameResultCounts(counts)
  next[outcome === 'win' ? 'wins' : outcome === 'loss' ? 'losses' : 'pushes']++
  return next
}

export function shouldForceLossForGame(gameId, counts) {
  const arcadeGame = gameId >= 23 && gameId <= 26
  const result = normalizeGameResultCounts(counts)
  return !arcadeGame && result.wins > result.losses
}

export function prependGameHistory(history, entry) {
  return [entry, ...normalizeGameHistory(history)].slice(0, MAX_GAME_HISTORY)
}
