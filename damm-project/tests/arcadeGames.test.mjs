import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { crashMultiplier, effectiveQaMultiplier, isCashoutAvailable, normalizeQaMultiplier, qaMultiplierOptions, raceOutcome, risingMultiplier } from '../src/arcadeMath.js'

test('crash multiplier uses the configured RTP and has a safe minimum', () => {
  assert.equal(crashMultiplier(0, 95), 1.01)
  assert.equal(crashMultiplier(0.5, 95), 1.9)
  assert.equal(crashMultiplier(0.5, 50), 1.01)
  assert.ok(Number.isFinite(crashMultiplier(1, 100)))
})

test('cashout is unavailable until the multiplier rises above x1.05', () => {
  assert.equal(isCashoutAvailable(1), false)
  assert.equal(isCashoutAvailable(1.05), false)
  assert.equal(isCashoutAvailable(1.06), true)
})

test('arcade multiplier grows in tenth steps like a continuous cashout curve', () => {
  assert.equal(risingMultiplier(0), 1)
  assert.equal(risingMultiplier(0.3), 1.1)
  assert.equal(risingMultiplier(0.6), 1.2)
  assert.equal(risingMultiplier(-1), 1)
})

test('admin x1000 multiplier is selectable only for Arcade and payout is restricted to owner', async () => {
  assert.deepEqual(qaMultiplierOptions(true), [1, 2, 3, 4, 1000])
  assert.deepEqual(qaMultiplierOptions(false), [1, 2, 3, 4])
  assert.equal(normalizeQaMultiplier(1000, true), 1000)
  assert.equal(normalizeQaMultiplier(1000, false), 4)
  assert.equal(normalizeQaMultiplier(-1, true), 1)
  assert.equal(normalizeQaMultiplier('invalid', true), 1)
  assert.equal(effectiveQaMultiplier(1000, true), 1000)
  assert.equal(effectiveQaMultiplier(1000, false), 4)
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8')
  assert.match(app, /const isArcadeGroupGame = \(gameId:number\) => isArcadeGameId\(gameId\)\|\|isFutsalGameId\(gameId\)\|\|isTradingGameId\(gameId\)/)
  assert.match(app, /qaMultiplierOptions\(isArcadeGroupGame\(selectedGameId\)\)/)
  const futsal = await readFile(new URL('../src/FutsalGame.tsx', import.meta.url), 'utf8')
  assert.match(futsal, /effectiveQaMultiplier\(qa\.multiplier, isAdmin\)/)
  assert.match(futsal, /AUTO SPIN/)
  assert.match(futsal, /Math\.random\(\) \* DIRECTIONS\.length/)
})

test('race outcome maps odds to RTP-weighted wins and a no-win result', () => {
  const odds = [2.4, 3.6, 5.5]
  assert.equal(raceOutcome(0.1, odds, 80), 0)
  assert.equal(raceOutcome(0.35, odds, 80), 1)
  assert.equal(raceOutcome(0.6, odds, 80), 2)
  assert.equal(raceOutcome(0.8, odds, 80), -1)
  assert.equal(raceOutcome(0.01, odds, 0), -1)
})

test('the three original arcade games are catalogued and routed to their own engine', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8')
  const arcade = await readFile(new URL('../src/ArcadeGame.tsx', import.meta.url), 'utf8')
  for (const [id, title, category] of [
    [23, 'Cosmic Cashout', 'Crash'],
    [24, 'Skybound Flight', 'Flight'],
    [25, 'Neon Grand Prix', 'Racing'],
  ]) {
    assert.match(app, new RegExp(`id:${id},name:'${title}',category:'${category}'`))
    assert.ok(arcade.includes(`${id}: { mode:`))
  }
  assert.match(app, /<ArcadeGame key=\{selected\.id\} gameId=\{selected\.id\}/)
  assert.match(arcade, /setBalance\(previous => Math\.max\(0, previous - totalStake\)\)/)
  assert.match(arcade, /enabled: true, amount: 1000, autoCashout: 2/)
  assert.match(arcade, /enabled: false, amount: 1000, autoCashout: 3/)
  assert.match(arcade, /autoBets\.forEach\(bet => collectSlot\(bet\.id, bet\.autoCashout, true\)\)/)
  assert.match(arcade, /damm_arcade_history_\$\{gameId\}/)
  assert.match(arcade, /arcade-growth-chart/)
  assert.match(arcade, /requestAnimationFrame\(animateMultiplier\)/)
  assert.match(arcade, /arcade-growth-chart/)
  assert.match(arcade, /AUTO SPIN/)
  assert.match(app, /game-room-credit/)
  assert.match(app, /TOP UP SALDO/)
  assert.match(app, /DepositForm topup=\{topup\}/)
})

test('all arcade and futsal lobby banners are standalone SVG artwork', async () => {
  for (const id of [23, 24, 25, 26]) {
    const banner = await readFile(new URL(`../public/banners/game-${id}.svg`, import.meta.url), 'utf8')
    assert.match(banner, /<svg\b/)
    assert.match(banner, /viewBox="0 0 1024 320"/)
  }
})
