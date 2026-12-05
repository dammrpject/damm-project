export type PlayerRank = { id: string; title: string; level: number; reward: number }
export type PlayerProfile = {
  username: string
  balance: number
  xp: number
  level: number
  rankId: string
  rank: string
  roundsPlayed: number
  dailyDate: string
  dailyRounds: number
}
export type PlayerProfiles = Record<string, PlayerProfile>
export const PLAYER_PROFILES_KEY: string
export const INITIAL_PLAYER_BALANCE: number
export const XP_PER_PAID_ROUND: number
export const XP_PER_LEVEL: number
export const PLAYER_RANKS: PlayerRank[]
export function playerProfileKey(username: string): string
export function levelForXp(xp: number): number
export function rankForLevel(level: number): PlayerRank
export function createPlayerProfile(username: string, balance?: number): PlayerProfile
export function normalizePlayerProfiles(value: unknown): PlayerProfiles
export function awardRoundProgress(profile: PlayerProfile, bet: number, today?: string): {
  profile: PlayerProfile
  xpGained: number
  reward: number
  rankUps: Array<{ id: string; title: string; reward: number }>
}
export function sortPlayerLeaderboard(profiles: unknown, limit?: number): PlayerProfile[]
