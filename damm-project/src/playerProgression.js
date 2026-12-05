export const PLAYER_PROFILES_KEY = 'damm_player_profiles'
export const INITIAL_PLAYER_BALANCE = 10_000
export const XP_PER_PAID_ROUND = 10
export const XP_PER_LEVEL = 100

export const PLAYER_RANKS = [
  { id: 'rookie', title: 'Pemula', level: 1, reward: 0 },
  { id: 'bronze', title: 'Perunggu', level: 5, reward: 500 },
  { id: 'silver', title: 'Perak', level: 10, reward: 1_000 },
  { id: 'gold', title: 'Emas', level: 20, reward: 2_000 },
  { id: 'platinum', title: 'Platinum', level: 35, reward: 3_500 },
  { id: 'diamond', title: 'Berlian', level: 50, reward: 5_000 },
  { id: 'legend', title: 'Legenda', level: 75, reward: 7_500 },
]

export function playerProfileKey(username) {
  const normalized = String(username || '').trim().toLowerCase()
  return normalized ? `player:${normalized}` : ''
}

export function levelForXp(xp) {
  return Math.floor(Math.max(0, Number(xp) || 0) / XP_PER_LEVEL) + 1
}

export function rankForLevel(level) {
  const safeLevel = Math.max(1, Math.floor(Number(level) || 1))
  return PLAYER_RANKS.reduce((rank, candidate) => candidate.level <= safeLevel ? candidate : rank, PLAYER_RANKS[0])
}

export function createPlayerProfile(username, balance = INITIAL_PLAYER_BALANCE) {
  const name = String(username || '').trim().slice(0, 24) || 'Pemain'
  return {
    username: name,
    balance: Math.max(0, Math.floor(Number(balance) || 0)),
    xp: 0,
    level: 1,
    rankId: PLAYER_RANKS[0].id,
    rank: PLAYER_RANKS[0].title,
    roundsPlayed: 0,
    dailyDate: '',
    dailyRounds: 0,
  }
}

export function normalizePlayerProfiles(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  return Object.values(value).reduce((profiles, candidate) => {
    if (!candidate || typeof candidate !== 'object' || typeof candidate.username !== 'string' || candidate.role === 'owner') return profiles
    const key = playerProfileKey(candidate.username)
    if (!key) return profiles
    const xp = Math.max(0, Math.floor(Number(candidate.xp) || 0))
    const level = levelForXp(xp)
    const rank = rankForLevel(level)
    profiles[key] = {
      username: candidate.username.trim().slice(0, 24) || 'Pemain',
      balance: Math.max(0, Math.floor(Number(candidate.balance) || 0)),
      xp,
      level,
      rankId: rank.id,
      rank: rank.title,
      roundsPlayed: Math.max(0, Math.floor(Number(candidate.roundsPlayed) || 0)),
      dailyDate: typeof candidate.dailyDate === 'string' ? candidate.dailyDate : '',
      dailyRounds: Math.max(0, Math.floor(Number(candidate.dailyRounds) || 0)),
    }
    return profiles
  }, {})
}

export function awardRoundProgress(profile, bet, today = localDateKey(new Date())) {
  const current = normalizePlayerProfiles({ [playerProfileKey(profile.username)]: profile })[playerProfileKey(profile.username)] ??
    createPlayerProfile(profile.username)
  const previousRank = rankForLevel(current.level)
  const paidRound = Number(bet) > 0
  const xpGained = paidRound ? XP_PER_PAID_ROUND : 0
  const xp = current.xp + xpGained
  const level = levelForXp(xp)
  const rank = rankForLevel(level)
  const dailyRounds = (current.dailyDate === today ? current.dailyRounds : 0) + (paidRound ? 1 : 0)
  const previousRankIndex = PLAYER_RANKS.findIndex(item => item.id === previousRank.id)
  const rankIndex = PLAYER_RANKS.findIndex(item => item.id === rank.id)
  const rankUps = PLAYER_RANKS.slice(previousRankIndex + 1, rankIndex + 1)
  const reward = rankUps.reduce((total, item) => total + item.reward, 0)
  return {
    profile: {
      ...current,
      balance: current.balance + reward,
      xp,
      level,
      rankId: rank.id,
      rank: rank.title,
      roundsPlayed: current.roundsPlayed + (paidRound ? 1 : 0),
      dailyDate: today,
      dailyRounds,
    },
    xpGained,
    reward,
    rankUps: rankUps.map(({ id, title, reward: rankReward }) => ({ id, title, reward: rankReward })),
  }
}

function localDateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`
}

export function sortPlayerLeaderboard(profiles, limit = 10) {
  const maximum = Number.isInteger(limit) && limit >= 0 ? limit : 10
  return Object.values(normalizePlayerProfiles(profiles))
    .sort((left, right) => right.balance - left.balance || right.level - left.level || left.username.localeCompare(right.username))
    .slice(0, maximum)
}
