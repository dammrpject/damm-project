export type GameHistoryOutcome = 'win' | 'loss' | 'push'
export type GameResultCounts = { wins: number; losses: number; pushes: number }
export type GameHistoryEntry = {
  id: string
  time: string
  bet: number
  payout: number
  summary: string
  outcome: GameHistoryOutcome
}
export type RecentGameHistoryEntry = GameHistoryEntry & { gameId: number; gameName: string }
export type RecentlyPlayedGame = { gameId: number; gameName: string; lastPlayed: string; lastOutcome: GameHistoryOutcome }

export const MAX_GAME_HISTORY: number
export function gameHistoryKey(gameId: number): string
export function gameResultCountsKey(gameId: number): string
export function readRecentGameHistory(games: { id: number; name: string }[], storage: Pick<Storage, 'getItem'>, limit?: number): RecentGameHistoryEntry[]
export function readRecentlyPlayedGames(games: { id: number; name: string }[], storage: Pick<Storage, 'getItem'>, limit?: number): RecentlyPlayedGame[]
export function normalizeGameHistory(value: unknown): GameHistoryEntry[]
export function summarizeGameResults(history: unknown): GameResultCounts
export function normalizeGameResultCounts(value: unknown): GameResultCounts
export function incrementGameResultCounts(counts: unknown, outcome: GameHistoryOutcome): GameResultCounts
export function shouldForceLossForGame(gameId: number, counts: unknown): boolean
export function prependGameHistory(history: unknown, entry: GameHistoryEntry): GameHistoryEntry[]
