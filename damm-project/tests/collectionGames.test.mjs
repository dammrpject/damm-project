import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { collectionPayout, isCollectionGameId, randomIndex } from '../src/collectionMath.js'

test('collection catalog provides five virtual games for every requested group', async () => {
  const catalog = await readFile(new URL('../src/collectionCatalog.ts', import.meta.url), 'utf8')
  const groups = ['Kartu', 'Lomba Lari', 'Mancing', 'Crypto Demo', 'Taruhan Bola', 'Togel Demo']
  for (const group of groups) {
    const entries = [...catalog.matchAll(new RegExp(`group:'${group}'`, 'g'))]
    assert.equal(entries.length, 5, `${group} should have five games`)
  }
  for (const category of ['Jackpot', 'Oriental']) {
    const entries = [...catalog.matchAll(new RegExp(`category:'${category}'`, 'g'))]
    assert.equal(entries.length, 5, `${category} should have five games`)
  }
  for (let id = 27; id <= 66; id++) assert.ok(isCollectionGameId(id), `game ${id} should be routed`)
  assert.equal(isCollectionGameId(26), false)
  assert.equal(isCollectionGameId(67), false)
})

test('game outcomes map random boundaries into valid slots and validate their ranges', () => {
  assert.equal(randomIndex(0, 4), 0)
  assert.equal(randomIndex(0.99999, 4), 3)
  assert.equal(randomIndex(-1, 4), 0)
  assert.equal(randomIndex(2, 4), 3)
  assert.throws(() => randomIndex(0.5, 0), RangeError)
})

test('virtual payouts apply the per-game RTP and enforce the configured reward cap', () => {
  assert.equal(collectionPayout(1000, false, 5, 90, 90), 0)
  assert.equal(collectionPayout(1000, true, 2, 90, 90), 2000)
  assert.equal(collectionPayout(1000, true, 2, 80, 90), 1778)
  assert.equal(collectionPayout(1000, true, 1000, 90, 90, 25), 25000)
})

test('game banner titles stay visible and shrink according to each title length', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8')
  const styles = await readFile(new URL('../src/GameRoom.css', import.meta.url), 'utf8')
  assert.match(app, /game\.name\.length>24\?'extra-long':game\.name\.length>20\?'long':game\.name\.length>15\?'medium':'short'/)
  const titleRule = styles.match(/\.game-art \.game-banner-title \{[^}]*\}/)?.[0]
  assert.ok(titleRule)
  assert.match(titleRule, /white-space: normal/)
  assert.doesNotMatch(titleRule, /overflow: hidden|max-height|line-clamp|text-overflow/)
})

test('all family banners exist and collection games are connected to the shared wallet engine', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8')
  const engine = await readFile(new URL('../src/CollectionGame.tsx', import.meta.url), 'utf8')
  for (const family of ['cards', 'race', 'fishing', 'crypto', 'football', 'lottery', 'jackpot', 'oriental']) {
    const banner = await readFile(new URL(`../public/banners/collection-${family}.svg`, import.meta.url), 'utf8')
    assert.match(banner, /<svg\b/)
  }
  assert.match(app, /collection-\$\{collectionGame\.kind\}\.svg/)
  assert.match(app, /<CollectionGame key=\{selected\.id\} gameId=\{selected\.id\}/)
  assert.match(engine, /setBalance\(previous => Math\.max\(0, previous - bet\)\)/)
  assert.match(engine, /recordGame\(\{ bet: wager, payout, summary: resultHeadline/)
  assert.match(engine, /Tidak ada uang sungguhan/)
  assert.match(engine, /game\.kind === 'jackpot'/)
  assert.match(engine, /game\.kind === 'oriental'/)
})
