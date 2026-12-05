import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { canMakeDeposit, consumeDepositCredit, FREE_DAILY_CREDIT_LIMIT, FREE_DAILY_DEPOSITS, grantAdDepositCredit, MAX_TOPUP_CREDIT, normalizeDepositQuota } from '../src/depositQuota.js'
import { gameHistoryKey, gameResultCountsKey, incrementGameResultCounts, normalizeGameHistory, normalizeGameResultCounts, prependGameHistory, readRecentGameHistory, readRecentlyPlayedGames, shouldForceLossForGame, summarizeGameResults } from '../src/gameHistoryStore.js'
import { clampGameBet, MAX_GAME_BET, maxArcadeSlotBet } from '../src/betLimits.js'

test('daily deposit quota resets at the date boundary and grants exactly five free deposits', () => {
  let quota = normalizeDepositQuota(null, '2026-12-04')
  assert.equal(FREE_DAILY_DEPOSITS, 5)
  for (let count = 0; count < 5; count++) quota = consumeDepositCredit(quota)
  assert.equal(quota.freeUsed, 5)
  assert.equal(canMakeDeposit(quota), false)
  assert.deepEqual(normalizeDepositQuota(quota, '2026-12-05'), { date: '2026-12-05', freeUsed: 0, adCredits: 0, creditUsed: 0 })
})

test('daily quota allows five maximum deposits and resets at midnight', () => {
  let quota = normalizeDepositQuota(null, '2026-12-04')
  assert.equal(MAX_TOPUP_CREDIT, 50_000)
  assert.equal(FREE_DAILY_CREDIT_LIMIT, 250_000)
  quota = consumeDepositCredit(quota, 50_000)
  assert.equal(canMakeDeposit(quota), true)
  for (let count = 1; count < FREE_DAILY_DEPOSITS; count++) quota = consumeDepositCredit(quota, 50_000)
  assert.equal(quota.creditUsed, FREE_DAILY_CREDIT_LIMIT)
  assert.equal(quota.freeUsed, FREE_DAILY_DEPOSITS)
  assert.equal(canMakeDeposit(quota), false)
  assert.equal(normalizeDepositQuota(quota, '2026-12-05').freeUsed, 0)
  assert.throws(() => consumeDepositCredit(quota, 1_000), /Daily game-credit top-up limit/)
})

test('one rewarded-ad credit enables one additional deposit', () => {
  let quota = normalizeDepositQuota({ date: '2026-12-04', freeUsed: 5, adCredits: 0 }, '2026-12-04')
  quota = grantAdDepositCredit(quota)
  assert.equal(canMakeDeposit(quota), true)
  quota = consumeDepositCredit(quota)
  assert.equal(quota.adCredits, 0)
  assert.equal(canMakeDeposit(quota), false)
  assert.throws(() => consumeDepositCredit(quota), /rewarded ad is required/)
})

test('all games share the Rp1.2 million maximum and dual arcade bets stay under it', () => {
  assert.equal(MAX_GAME_BET, 1_200_000)
  assert.equal(clampGameBet(2_000_000), 1_200_000)
  assert.equal(clampGameBet(-1), 500)
  assert.equal(maxArcadeSlotBet(250_000), 950_000)
  assert.equal(maxArcadeSlotBet(1_200_000), 0)
})

test('game histories use isolated keys and retain only valid recent entries', () => {
  assert.notEqual(gameHistoryKey(1), gameHistoryKey(2))
  assert.throws(() => gameHistoryKey(0), RangeError)
  assert.notEqual(gameResultCountsKey(1), gameResultCountsKey(2))
  assert.throws(() => gameResultCountsKey(0), RangeError)
  const first = { id: 'one', time: 'now', bet: 1000, payout: 0, summary: 'round', outcome: 'loss' }
  assert.deepEqual(normalizeGameHistory([first, { id: 'bad' }]), [first])
  const history = Array.from({ length: 60 }, (_, index) => ({ ...first, id: `${index}` }))
  const next = prependGameHistory(history, { ...first, id: 'new' })
  assert.equal(next.length, 50)
  assert.equal(next[0].id, 'new')
})

test('game result counts are cumulative, normalized, and force losses only for non-exempt games', () => {
  const history = [
    { id: 'win', time: 'today', bet: 1000, payout: 2000, summary: 'win', outcome: 'win' },
    { id: 'push', time: 'today', bet: 1000, payout: 1000, summary: 'push', outcome: 'push' },
  ]
  assert.deepEqual(summarizeGameResults(history), { wins: 1, losses: 0, pushes: 1 })
  assert.deepEqual(incrementGameResultCounts({ wins: 1, losses: 0 }, 'loss'), { wins: 1, losses: 1, pushes: 0 })
  assert.deepEqual(normalizeGameResultCounts({ wins: 2.8, losses: -1, pushes: Number.NaN }), { wins: 2, losses: 0, pushes: 0 })
  assert.equal(shouldForceLossForGame(1, { wins: 3, losses: 2 }), true)
  assert.equal(shouldForceLossForGame(1, { wins: 1, losses: 2 }), true)
  assert.equal(shouldForceLossForGame(1, { wins: 1, losses: 3 }), false)
  assert.equal(shouldForceLossForGame(1, { wins: 3, losses: 9 }), false)
  for (const gameId of [23, 24, 25, 26, 67]) {
    assert.equal(shouldForceLossForGame(gameId, { wins: 3, losses: 0 }), false)
  }
})

test('home recent-play history combines game histories and sorts newest first', () => {
  const early = { id: `${Date.UTC(2026, 0, 1).toString(36)}-a`, time: '1 Jan 2026 10.00', bet: 500, payout: 0, summary: 'loss', outcome: 'loss' }
  const late = { id: `${Date.UTC(2026, 0, 3).toString(36)}-b`, time: '3 Jan 2026 10.00', bet: 1000, payout: 2000, summary: 'win', outcome: 'win' }
  const data = {
    [gameHistoryKey(1)]: JSON.stringify([early]),
    [gameHistoryKey(2)]: JSON.stringify([late]),
  }
  const recent = readRecentGameHistory([{ id: 1, name: 'Game One' }, { id: 2, name: 'Game Two' }], {
    getItem: key => data[key] ?? null,
  }, 1)
  assert.equal(recent.length, 1)
  assert.equal(recent[0].gameName, 'Game Two')
  assert.equal(recent[0].summary, 'win')
})

test('home recently played list shows one latest entry per game in play order', () => {
  const firstGameOld = { id: `${Date.UTC(2026, 0, 1).toString(36)}-old`, time: '1 Jan 2026 10.00', bet: 500, payout: 0, summary: 'old', outcome: 'loss' }
  const firstGameNew = { id: `${Date.UTC(2026, 0, 4).toString(36)}-new`, time: '4 Jan 2026 10.00', bet: 1000, payout: 1500, summary: 'new', outcome: 'win' }
  const secondGame = { id: `${Date.UTC(2026, 0, 3).toString(36)}-second`, time: '3 Jan 2026 10.00', bet: 500, payout: 0, summary: 'loss', outcome: 'loss' }
  const data = {
    [gameHistoryKey(1)]: JSON.stringify([firstGameNew, firstGameOld]),
    [gameHistoryKey(2)]: JSON.stringify([secondGame]),
  }
  const recent = readRecentlyPlayedGames([{ id: 1, name: 'Game One' }, { id: 2, name: 'Game Two' }], {
    getItem: key => data[key] ?? null,
  }, 6)
  assert.deepEqual(recent.map(game => game.gameId), [1, 2])
  assert.equal(recent[0].lastPlayed, firstGameNew.time)
  assert.equal(recent[0].lastOutcome, 'win')
})

test('home page renders recently played games and links entries back to their games', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8')
  assert.match(app, /readRecentlyPlayedGames\(games,localStorage,6\)/)
  assert.match(app, /Game terakhir dimainkan/)
  assert.match(app, /openGame\(game\)/)
})

test('game history displays lifetime result totals and stores an explicit date and time', async () => {
  const hook = await readFile(new URL('../src/useGameHistory.ts', import.meta.url), 'utf8')
  const historyView = await readFile(new URL('../src/GameHistory.tsx', import.meta.url), 'utf8')
  assert.match(hook, /dateStyle: 'medium', timeStyle: 'short'/)
  assert.match(hook, /gameResultCountsKey\(gameId\)/)
  assert.match(hook, /incrementGameResultCounts/)
  assert.match(historyView, /resultCounts\.wins/)
  assert.match(historyView, /resultCounts\.losses/)
})

test('owner gets a session-only Rp1 billion balance at login, separate from player balance', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8')
  assert.match(app, /const \[ownerBalance,setOwnerBalance\] = useState\(0\)/)
  assert.match(app, /const walletBalance=user\?\.role==='owner'\?ownerBalance:user\?\.role==='player'\?\(activePlayerProfile\?\.balance\?\?INITIAL_PLAYER_BALANCE\):guestBalance/)
  assert.match(app, /setPlayerProfiles\(current=>\(\{\.\.\.current,\[key\]:createPlayerProfile\(name,INITIAL_PLAYER_BALANCE\)\}\)\)/)
  assert.match(app, /const role=loginPass===.+\?'owner':'player'/)
  assert.match(app, /onClick=\{login\}>Masuk<\/button>/)
  assert.doesNotMatch(app, /Masuk sebagai Player Demo|Masuk Owner Demo/)
  assert.match(app, /if\(role==='owner'\)setOwnerBalance\(1_000_000_000\)/)
  assert.match(app, /const logout=\(\)=>\{if\(user\?\.role==='owner'\)setOwnerBalance\(0\)/)
  assert.match(app, /saved\?\.role==='owner'\?null:saved/)
  assert.match(app, /if\(user\?\.role==='owner'\)localStorage\.removeItem\('damm_user'\)/)
  assert.match(app, /Tambah saldo owner Rp1\.000\.000\.000/)
  assert.match(app, /Tambah Rp1\.000\.000\.000 untuk Owner/)
  assert.match(app, /Saldo owner terpisah dari saldo player/)
  assert.doesNotMatch(app, /localStorage\.(?:getItem|setItem)\([^)]*ownerBalance/)
})

test('all game engines store their own round histories and transactions are deposit or withdrawal only', async () => {
  const paths = ['App.tsx', 'ArcadeGame.tsx', 'FutsalGame.tsx', 'CollectionGame.tsx', 'UniversalGameEngine.tsx', 'TradingGame.tsx']
  const sources = await Promise.all(paths.map(file => readFile(new URL(`../src/${file}`, import.meta.url), 'utf8')))
  for (const [index, source] of sources.entries()) {
    if (index > 0) assert.match(source, /useGameHistory\(/, `${paths[index]} should own its game history`)
  }
  const app = sources[0]
  assert.match(app, /FREE_DAILY_DEPOSITS/)
  assert.match(app, /Tonton iklan demo/)
  assert.match(app, /Tarik Saldo Game/)
  assert.match(app, /top up saldo game/)
  assert.match(app, /deposit virtual/)
  assert.match(app, /kredit game lokal, tidak dapat dibeli dengan uang, ditransfer, atau dicairkan/)
  assert.doesNotMatch(sources.join('\n'), /(?:SALDO|KREDIT|HADIAH) VIRTUAL/i)
  assert.match(app, /isFinancialTransaction/)
  for (const source of sources.slice(1)) assert.doesNotMatch(source, /addTx\(/)
  const historyView = await readFile(new URL('../src/GameHistory.tsx', import.meta.url), 'utf8')
  const historyCss = await readFile(new URL('../src/GameHistory.css', import.meta.url), 'utf8')
  assert.match(historyView, /aria-expanded=\{open\}/)
  assert.match(historyView, /setOpen\(current=>!current\)/)
  assert.match(historyCss, /\.game-history-toggle \{[^}]*border-radius:50%/)
  for (const file of ['UniversalGameEngine.tsx', 'CollectionGame.tsx', 'FutsalGame.tsx', 'TradingGame.tsx']) {
    const source = await readFile(new URL(`../src/${file}`, import.meta.url), 'utf8')
    assert.match(source, /MAX_GAME_BET/)
  }
  assert.match(sources[1], /maxArcadeSlotBet/)
})
