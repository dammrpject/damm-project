export const MAX_GAME_HISTORY = 50

export function gameHistoryKey(gameId) {
  if (!Number.isInteger(gameId) || gameId < 1) throw new RangeError('gameId must be a positive integer')
  return `damm_game_history_${gameId}`
}

export function gameResultCountsKey(gameId) {
  if (!Number.isInteger(gameId) || gameId < 1) throw new RangeError('gameId must be a positive integer')
  return `damm_game_result_counts_${gameId}`
}

function historyTimestamp(entry) {
  const idPrefix = entry.id.split('-', 1)[0]
  if (/^[a-z0-9]{8,}$/i.test(idPrefix)) {
    const timestamp = Number.parseInt(idPrefix, 36)
    if (Number.isFinite(timestamp)) return timestamp
  }
  const parsedTime = Date.parse(entry.time)
  return Number.isFinite(parsedTime) ? parsedTime : 0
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

export function readRecentGameHistory(games, storage, limit = 8) {
  const recent = []
  for (const game of games) {
    try {
      const stored = storage.getItem(gameHistoryKey(game.id))
      const entries = normalizeGameHistory(stored ? JSON.parse(stored) : [])
      for (const entry of entries) {
        recent.push({ ...entry, gameId: game.id, gameName: game.name, sortTime: historyTimestamp(entry) })
      }
    } catch (error) {
      console.error(`Unable to load home history for game ${game.id}.`, error)
    }
  }
  const maxEntries = Number.isInteger(limit) && limit >= 0 ? limit : 8
  return recent
    .sort((left, right) => right.sortTime - left.sortTime)
    .slice(0, maxEntries)
    .map(({ sortTime, ...entry }) => entry)
}

export function readRecentlyPlayedGames(games, storage, limit = 6) {
  const entries = readRecentGameHistory(games, storage, games.length * MAX_GAME_HISTORY)
  const seen = new Set()
  const recentGames = []
  for (const entry of entries) {
    if (seen.has(entry.gameId)) continue
    seen.add(entry.gameId)
    recentGames.push({
      gameId: entry.gameId,
      gameName: entry.gameName,
      lastPlayed: entry.time,
      lastOutcome: entry.outcome,
    })
  }
  const maxGames = Number.isInteger(limit) && limit >= 0 ? limit : 6
  return recentGames.slice(0, maxGames)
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
  const arcadeGame = (gameId >= 23 && gameId <= 26) || gameId === 67
  const result = normalizeGameResultCounts(counts)
  return !arcadeGame && result.wins > 0 && result.losses < result.wins * 3
}

export function prependGameHistory(history, entry) {
  return [entry, ...normalizeGameHistory(history)].slice(0, MAX_GAME_HISTORY)
}
