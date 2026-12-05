import test from 'node:test'
import assert from 'node:assert/strict'
import { capPayoutToBet, MAX_PLAYER_PAYOUT_MULTIPLIER, MAX_PLAYER_RTP, playerRtp } from '../src/gameEconomy.js'
import { awardRoundProgress, createPlayerProfile, levelForXp, normalizePlayerProfiles, sortPlayerLeaderboard } from '../src/playerProgression.js'

test('player RTP and payout limits keep awards tied to the wager', () => {
  assert.equal(MAX_PLAYER_RTP, 60)
  assert.equal(MAX_PLAYER_PAYOUT_MULTIPLIER, 5)
  assert.equal(playerRtp(95), 60)
  assert.equal(playerRtp(45), 45)
  assert.equal(playerRtp(Number.NaN), 60)
  assert.equal(capPayoutToBet(9_000, 1_000), 5_000)
  assert.equal(capPayoutToBet(9_000, 10_000), 9_000)
})

test('paid rounds earn steady XP and rank-up rewards are awarded once at each threshold', () => {
  let profile = { ...createPlayerProfile('Naya', 20_000), xp: 390, level: 4, rankId: 'rookie', rank: 'Pemula', roundsPlayed: 39 }
  const promotion = awardRoundProgress(profile, 1_000)
  assert.equal(promotion.xpGained, 10)
  assert.equal(promotion.profile.level, 5)
  assert.equal(promotion.profile.rank, 'Perunggu')
  assert.equal(promotion.reward, 500)
  assert.equal(promotion.profile.balance, 20_500)
  profile = promotion.profile
  const nextRound = awardRoundProgress(profile, 1_000)
  assert.equal(nextRound.reward, 0)
  assert.equal(nextRound.profile.roundsPlayed, 41)
})

test('free rounds grant no XP, and profile normalization protects leaderboard data', () => {
  const freeRound = awardRoundProgress(createPlayerProfile('Guest', 5_000), 0)
  assert.equal(freeRound.xpGained, 0)
  assert.equal(freeRound.profile.roundsPlayed, 0)
  const profiles = normalizePlayerProfiles({
    b: { username: 'Bima', balance: 8_000, xp: 500, roundsPlayed: 50 },
    a: { username: 'Ayu', balance: 12_000, xp: 100, roundsPlayed: 10 },
    bad: { username: 'Owner', balance: 1_000_000_000, role: 'owner' },
  })
  assert.deepEqual(sortPlayerLeaderboard(profiles).map(profile => profile.username), ['Ayu', 'Bima'])
  assert.equal(levelForXp(500), 6)
})

test('daily challenge progress counts paid rounds only and resets on the next local day', () => {
  const firstDay = '2025-05-01'
  let profile = createPlayerProfile('Naya')
  for (let round = 0; round < 10; round++) {
    profile = awardRoundProgress(profile, 1_000, firstDay).profile
  }
  assert.equal(profile.dailyRounds, 10)
  profile = awardRoundProgress(profile, 0, '2025-05-02').profile
  assert.equal(profile.dailyDate, '2025-05-02')
  assert.equal(profile.dailyRounds, 0)
})
