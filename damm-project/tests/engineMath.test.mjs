import test from 'node:test'
import assert from 'node:assert/strict'
import { evaluateWaysBoard, evaluateWaysBoards, evaluateClusterBoard, evaluateClusterBoards, evaluateReelBoard, resolveTumbleBoard, winningPatternCells, preserveScatterPositions, scatterFreeSpinAward, shouldContinueAutoSpin, limitScatterCount } from '../src/engineMath.js'

test('ways evaluator counts consecutive matching columns and wild substitutions', () => {
  const board = [
    'A','W','A','S','S',
    'A','A','S','S','S',
    'W','S','S','S','S',
  ]
  const result = evaluateWaysBoard(board, 3, 5, ['A','B','W','S'], 'W', 'S')
  assert.equal(result.symbol, 'A')
  assert.equal(result.columns, 3)
  assert.equal(result.ways, 6)
  assert.deepEqual(result.cells, [0,5,10,1,6,2])
})

test('ways evaluator requires at least three consecutive columns', () => {
  const board = ['A','A','X','X','X','A','A','X','X','X','A','A','X','X','X']
  assert.equal(evaluateWaysBoard(board, 3, 5, ['A','X','S'], 'W', 'S'), null)
})

test('ways wins cannot begin after the leftmost column', () => {
  const board = [
    'S','A','A','A','A',
    'S','A','A','A','A',
    'S','S','S','S','S',
  ]
  assert.deepEqual(evaluateWaysBoards(board, 3, 5, ['A','S'], 'W', 'S'), [])
})

test('only the winning symbol and its wild substitutions can break', () => {
  assert.deepEqual(
    winningPatternCells(['GEM','WILD','COIN','GEM'], { symbol: 'GEM', cells: [0,1,2,3,1] }, 'WILD'),
    [0,1,3],
  )
})

test('scatter thresholds award 12 spins at three and 14 at four', () => {
  assert.equal(scatterFreeSpinAward(2), 0)
  assert.equal(scatterFreeSpinAward(3), 12)
  assert.equal(scatterFreeSpinAward(4), 14)
  assert.equal(scatterFreeSpinAward(5), 16)
  assert.equal(scatterFreeSpinAward(2, true), 0)
  assert.equal(scatterFreeSpinAward(3, true), 4)
  assert.equal(scatterFreeSpinAward(5, true), 4)
})

test('auto spin runs bonus spins but stops before charging a paid spin', () => {
  assert.equal(shouldContinueAutoSpin(true, true, 1), true)
  assert.equal(shouldContinueAutoSpin(true, true, 0), false)
  assert.equal(shouldContinueAutoSpin(true, false, 0), true)
  assert.equal(shouldContinueAutoSpin(false, true, 12), false)
})

test('scatter positions survive payout rejection', () => {
  assert.deepEqual(
    preserveScatterPositions(['X','X','X','X'], ['A','SC','B','SC'], 'SC'),
    ['X','SC','X','SC'],
  )
})

test('scatter limiter preserves no more than the requested natural count', () => {
  const limited = limitScatterCount(['S','A','S','B','S','S'], 'S', 4, ['X'], () => 0)
  assert.equal(limited.filter(symbol => symbol === 'S').length, 4)
  assert.deepEqual(limitScatterCount(['S','A','S'], 'S', 2, ['X'], () => 0).filter(symbol => symbol === 'S').length, 2)
})

test('tumble keeps survivors in order, drops them into gaps and refills above', () => {
  const result = resolveTumbleBoard(
    ['A','B','X','C','D','E'],
    [2],
    3,
    2,
    ['N'],
  )
  assert.deepEqual(result.board, ['N','B','A','C','D','E'])
  assert.deepEqual(result.dropRows, { 0: 1, 2: 1 })
})

test('tumble refill can restrict wild symbols by column', () => {
  const result = resolveTumbleBoard(
    ['A','B'],
    [0,1],
    1,
    2,
    col => col === 0 ? ['N'] : ['N','W'],
    () => 0.99,
  )
  assert.deepEqual(result.board, ['N','W'])
})

test('tumble removes only the selected winning symbol pattern', () => {
  const board = [
    'A','B','E','S','S',
    'B','A','B','S','S',
    'C','D','A','S','S',
  ]
  const wins = evaluateWaysBoards(board, 3, 5, ['A','B','C','D','E','W','S'], 'W', 'S')
  const resolved = resolveTumbleBoard(board, wins[0].cells, 3, 5, ['N'], () => 0)
  const nextWins = evaluateWaysBoards(resolved.board, 3, 5, ['A','B','C','D','E','W','S'], 'W', 'S')
  assert.equal(wins[0].symbol, 'A')
  assert.equal(nextWins.some(win => win.symbol === 'A'), false)
  assert.equal(nextWins.some(win => win.symbol === 'B'), true)
})

test('ways evaluator returns every simultaneous paying symbol', () => {
  const board = ['A','B','A','B','S','B','A','B','A','S','S','S','S','S','S']
  const wins = evaluateWaysBoards(board, 3, 5, ['A','B','W','S'], 'W', 'S')
  assert.deepEqual(wins.map(win => win.symbol).sort(), ['A','B'])
  assert.equal(evaluateWaysBoard(board, 3, 5, ['A','B','W','S'], 'W', 'S').symbol, wins[0].symbol)
})

test('cluster evaluator connects orthogonal neighbors but not diagonals', () => {
  const diagonal = ['A','S','S','S','A','S','S','S','S']
  assert.equal(evaluateClusterBoard(diagonal, 3, 3, 'W', 'S', 2), null)
  const connected = ['A','A','S','S','A','S','S','S','S']
  const result = evaluateClusterBoard(connected, 3, 3, 'W', 'S', 3)
  assert.equal(result.symbol, 'A')
  assert.equal(result.cells.length, 3)
})

test('cluster evaluator excludes scatter symbols', () => {
  const board = ['S','S','S','S','S','A','X','X','X']
  assert.equal(evaluateClusterBoard(board, 3, 3, 'W', 'S', 5), null)
})

test('cluster evaluator returns every separate paying group', () => {
  const board = ['A','A','S','S','A','S','S','S','S','S','B','B','S','S','B','S']
  const groups = evaluateClusterBoards(board, 4, 4, 'W', 'S', 3)
  assert.deepEqual(groups.map(group => group.symbol).sort(), ['A','B'])
})

test('reel evaluator treats a leading wild as a substitute', () => {
  const board = ['W','A','A','X','X','X','X','X','X']
  const result = evaluateReelBoard(board, 3, 3, 'W', 'S')
  assert.equal(result.symbol, 'A')
  assert.equal(result.count, 3)
  assert.deepEqual(result.cells, [0,1,2])
})

test('reel evaluator stops at a scatter', () => {
  const board = ['A','S','A','S','S','S','S','S','S']
  assert.equal(evaluateReelBoard(board, 3, 3, 'W', 'S'), null)
})

test('all twenty-two profiles use left-to-right tumble wins starting in the first three reels', async () => {
  const { readFile } = await import('node:fs/promises')
  const catalog = await readFile(new URL('../src/engineCatalog.ts', import.meta.url), 'utf8')
  const profiles = [...catalog.matchAll(/gameId:(\d+),title:'[^']+',subtitle:'[^']+',mechanic:'([^']+)',rows:(\d+),cols:(\d+),symbols:\[([^\]]+)\],wild:'([^']+)',scatter:'([^']+)'/g)]
  const ids = profiles.map(match => Number(match[1]))
  assert.equal(ids.length, 22)
  assert.deepEqual(ids, Array.from({ length: 22 }, (_, i) => i + 1))
  for (const [, , mechanic, rowText, colText, symbolsText, wild, scatter] of profiles) {
    assert.equal(mechanic, 'tumble')
    const symbols = [...symbolsText.matchAll(/'([^']+)'/g)].map(match => match[1])
    const target = symbols.find(symbol => symbol !== wild && symbol !== scatter)
    const rows = Number(rowText)
    const cols = Number(colText)
    const board = Array.from({ length: rows * cols }, () => target)
    const win = evaluateWaysBoard(board, rows, cols, symbols, wild, scatter)
    assert.ok(win)
    assert.ok(win.columns >= 3)
  }
})

import { evaluateFiveReelLines, collectFishValue, symbolValueFactor, randomizePayout, randomUnit, randomIndex, pickRandom, paytableFactor, calculateTumbleWin, clusterPaytableFactor, cascadeMultiplierForStep, scatterWinTierForTotal, accumulateScatterWin, shouldPayCandidateWin, makeLosingBoard, estimateSymbolPayout, displayRtpPercent, MAX_NORMAL_MULTIPLIER, MAX_SCATTER_MULTIPLIER } from '../src/engineMath.js'

test('shared game RNG selects valid values and supports deterministic QA injection', () => {
  assert.ok(randomUnit() >= 0 && randomUnit() < 1)
  assert.equal(randomIndex(4, () => 0), 0)
  assert.equal(randomIndex(4, () => 0.999), 3)
  assert.equal(pickRandom(['a','b'], () => 0.999), 'b')
})

test('payout amounts receive an RNG variation without changing zero wins', () => {
  assert.equal(randomizePayout(100, () => 0), 80)
  assert.equal(randomizePayout(100, () => 0.5), 100)
  assert.equal(randomizePayout(100, () => 0.999), 120)
  assert.equal(randomizePayout(0, () => 0.999), 0)
})

test('five-line reel evaluator finds separate line wins and skips scatter', () => {
  const board = [
    'A','A','A','X','X',
    'A','A','A','A','A',
    'A','X','X','X','X',
  ]
  const wins = evaluateFiveReelLines(board, 3, 5, 'W', 'S')
  assert.ok(wins.some(win => win.line === 1 && win.count === 5))
  assert.ok(wins.some(win => win.line === 2 && win.count === 3))
})

test('paytable factors follow authored match tiers', () => {
  const table = [{ label: '3 matching', factor: 1.2 }, { label: '4 matching', factor: 2.5 }, { label: '5+ matching', factor: 5 }]
  assert.equal(paytableFactor(table, 3), 1.2)
  assert.equal(paytableFactor(table, 4), 2.5)
  assert.equal(paytableFactor(table, 6), 5)
})

test('tumble multiplier caps at x4 normally and x8 in Scatter spins without a bet-based payout cap', () => {
  const factors = { bet: 1_000, paytableFactor: 1.2, symbolValue: 0.2, ways: 2, payoutMultiplier: 2 }
  const firstCascade = calculateTumbleWin({ ...factors, cascadeNumber: 1 })
  const secondCascade = calculateTumbleWin({ ...factors, cascadeNumber: 2 })
  assert.equal(firstCascade, 960)
  assert.equal(secondCascade, 1_920)
  assert.equal(firstCascade + secondCascade, 2_880)
  assert.equal(calculateTumbleWin({ ...factors, cascadeNumber: 8, maxMultiplier: MAX_NORMAL_MULTIPLIER }), 1_920)
  assert.equal(calculateTumbleWin({ ...factors, cascadeNumber: 8, maxMultiplier: MAX_SCATTER_MULTIPLIER }), 3_840)
  assert.equal(calculateTumbleWin({ bet: 400, paytableFactor: 5, symbolValue: 0.008, ways: 100, cascadeNumber: 4, maxMultiplier: MAX_NORMAL_MULTIPLIER }), 6_400)
})

test('cluster paytable uses its printed size bands', () => {
  const table = [{ label: '5–7 cluster', factor: 0.8 }, { label: '8–10 cluster', factor: 1.8 }, { label: '11+ cluster', factor: 4 }]
  assert.equal(clusterPaytableFactor(table, 7), 0.8)
  assert.equal(clusterPaytableFactor(table, 9), 1.8)
  assert.equal(clusterPaytableFactor(table, 12), 4)
})

test('fishing feature assigns different collection values by catch', () => {
  assert.equal(collectFishValue(['FISH', 'CRAB', 'PUFFER']), 6)
  assert.equal(collectFishValue(['FISH', 'ANCHOR', 'ROD']), 1)
})

test('symbol price scales with wager and active multiplier', () => {
  const table = [{ label: '3 segaris', factor: 1.5 }, { label: '4 segaris', factor: 3 }, { label: '5 segaris', factor: 7 }]
  const value = 0.4
  const smallBet = estimateSymbolPayout(500, value, 'reel', table)
  assert.equal(estimateSymbolPayout(1_000, value, 'reel', table), smallBet * 2)
  assert.equal(estimateSymbolPayout(500, value, 'reel', table, 2), smallBet * 2)
  assert.equal(estimateSymbolPayout(100_000, value, 'reel', table, 100), 6_000_000)
  assert.equal(estimateSymbolPayout(1_000, collectFishValue(['CRAB']), 'fishing', table), 2_700)
  assert.equal(estimateSymbolPayout(1_000, symbolValueFactor('URN'), 'tumble', [{ label: '3 cocok', factor: 1.2 }]), 10)
})

test('every paying symbol has a distinct, positive relative value within its game', async () => {
  const { readFile } = await import('node:fs/promises')
  const catalog = await readFile(new URL('../src/engineCatalog.ts', import.meta.url), 'utf8')
  const profiles = [...catalog.matchAll(/symbols:\[([^\]]+)\],wild:'([^']+)',scatter:'([^']+)'/g)]
  assert.equal(profiles.length, 22)
  for (const [, symbolsText, wild, scatter] of profiles) {
    const symbols = [...symbolsText.matchAll(/'([^']+)'/g)].map(match => match[1]).filter(symbol => symbol !== wild && symbol !== scatter)
    const values = symbols.map(symbolValueFactor)
    assert.ok(values.every(value => value > 0))
    assert.equal(new Set(values).size, values.length)
  }
  assert.ok(symbolValueFactor('TILE') < symbolValueFactor('COIN'))
  assert.ok(symbolValueFactor('COIN') < symbolValueFactor('GEM'))
  assert.ok(Math.abs(symbolValueFactor('TILE') - 0.0044) < 1e-12)
})

test('all twenty-seven game covers have dedicated original vector motifs', async () => {
  const { readFile } = await import('node:fs/promises')
  const cover = await readFile(new URL('../src/GameCover.tsx', import.meta.url), 'utf8')
  const motifs = cover.match(/'M[0-9]/g) || []
  assert.equal(motifs.length, 27)
  assert.match(cover, /aria-label=/)
})

test('all twenty-two original game banners are valid PNG assets', async () => {
  const { readFile } = await import('node:fs/promises')
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  for (let gameId = 1; gameId <= 22; gameId++) {
    const png = await readFile(new URL(`../public/banners/game-${gameId}.png`, import.meta.url))
    assert.deepEqual(png.subarray(0, 8), signature)
  }
})

test('all twenty-two games have their own valid scatter PNG logo', async () => {
  const { readFile } = await import('node:fs/promises')
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  for (let gameId = 1; gameId <= 22; gameId++) {
    const png = await readFile(new URL(`../public/symbols/scatter-${gameId}.png`, import.meta.url))
    assert.deepEqual(png.subarray(0, 8), signature)
  }
})

test('symbol artwork maps signature symbols to distinct vector motifs', async () => {
  const { readFile } = await import('node:fs/promises')
  const art = await readFile(new URL('../src/SymbolArt.tsx', import.meta.url), 'utf8')
  for (const symbol of ['DRAGON','PHOENIX','TIGER','NEKO','PUPPY','FISH','CRAB','SQUID','STAR','GEM','COIN','LOTUS','CANDY']) assert.ok(art.includes(`${symbol}:`), `missing artwork mapping: ${symbol}`)
  assert.match(art, /<svg className="ue-art"/)
})

test('all twenty-two profiles have valid grid sizes, unique titles and scatter/wild definitions', async () => {
  const { readFile } = await import('node:fs/promises')
  const catalog = await readFile(new URL('../src/engineCatalog.ts', import.meta.url), 'utf8')
  const profiles = [...catalog.matchAll(/gameId:(\d+),title:'([^']+)'[^\n]+mechanic:'(tumble|cluster|reel|fishing)'[^\n]+rows:(\d+),cols:(\d+)/g)]
  assert.equal(profiles.length, 22)
  assert.equal(new Set(profiles.map(x => x[2])).size, 22)
  for (const p of profiles) assert.ok(Number(p[4]) >= 3 && Number(p[5]) >= 3)
})

test('cascade multiplier rises one step at a time and resets at x1 after a non-win', () => {
  assert.deepEqual([1, 2, 3, 4, 5].map(step => cascadeMultiplierForStep(step, MAX_NORMAL_MULTIPLIER)), [1, 2, 3, 4, 4])
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8, 9].map(step => cascadeMultiplierForStep(step, MAX_SCATTER_MULTIPLIER)), [1, 2, 3, 4, 5, 6, 7, 8, 8])
  assert.equal(cascadeMultiplierForStep(0, MAX_NORMAL_MULTIPLIER), 1)
})

test('Scatter result tier scales with total win relative to bet', () => {
  assert.equal(scatterWinTierForTotal(0, 100), 'NO WIN')
  assert.equal(scatterWinTierForTotal(999, 100), 'WIN')
  assert.equal(scatterWinTierForTotal(1_000, 100), 'BIG WIN')
  assert.equal(scatterWinTierForTotal(5_000, 100), 'SENSATIONAL')
})

test('Scatter total win accumulates across tumbles and keeps its total on zero wins', () => {
  const afterFirstTumble = accumulateScatterWin(1_200, 300)
  assert.equal(afterFirstTumble, 1_500)
  assert.equal(accumulateScatterWin(afterFirstTumble, 0), 1_500)
  assert.equal(accumulateScatterWin(afterFirstTumble, 500), 2_000)
})

test('configured payout chance gates qualifying wins and preserves guaranteed QA edges', () => {
  assert.equal(shouldPayCandidateWin(100, 0, 0), false)
  assert.equal(shouldPayCandidateWin(100, 5, 0.049), true)
  assert.equal(shouldPayCandidateWin(100, 5, 0.05), false)
  assert.equal(shouldPayCandidateWin(100, 100, 0.999), true)
  assert.equal(shouldPayCandidateWin(0, 100, 0), false)
})

test('displayed session RTP never exceeds 100 percent', () => {
  assert.equal(displayRtpPercent(0, 0), 0)
  assert.equal(displayRtpPercent(500, 1_000), 50)
  assert.equal(displayRtpPercent(10_000, 1_000), 100)
})

test('losing board contains no payout for the supported mechanics', () => {
  const symbols = ['A', 'B', 'C', 'D', 'FISH', 'CRAB', 'W', 'S']
  const board = mechanic => makeLosingBoard(symbols, 3, 5, 'W', 'S', mechanic)
  assert.equal(evaluateWaysBoard(board('tumble'), 3, 5, symbols, 'W', 'S'), null)
  assert.equal(evaluateClusterBoard(board('cluster'), 3, 5, 'W', 'S', 5), null)
  assert.deepEqual(evaluateFiveReelLines(board('reel'), 3, 5, 'W', 'S'), [])
  assert.equal(board('fishing').some(symbol => ['FISH', 'TROPIC_FISH', 'CRAB', 'SQUID', 'PUFFER'].includes(symbol)), false)
  assert.equal(board('tumble').includes('S'), false)
})

test('random losing boards contain no payout across all twenty-two game profiles', async () => {
  const { readFile } = await import('node:fs/promises')
  const catalog = await readFile(new URL('../src/engineCatalog.ts', import.meta.url), 'utf8')
  const profiles = [...catalog.matchAll(/gameId:(\d+),title:'[^']+',subtitle:'[^']+',mechanic:'(tumble|cluster|reel|fishing)',rows:(\d+),cols:(\d+),symbols:\[([^\]]+)\],wild:'([^']+)',scatter:'([^']+)'/g)]
  assert.equal(profiles.length, 22)
  for (const [, gameId, mechanic, rowText, colText, symbolsText, wild, scatter] of profiles) {
    const rows = Number(rowText), cols = Number(colText)
    const symbols = [...symbolsText.matchAll(/'([^']+)'/g)].map(match => match[1])
    const board = makeLosingBoard(symbols, rows, cols, wild, scatter, mechanic)
    assert.equal(board.includes(scatter), false, `game ${gameId} unexpectedly added scatter to a losing QA board`)
    const pays = mechanic === 'tumble'
      ? Boolean(evaluateWaysBoard(board, rows, cols, symbols, wild, scatter))
      : mechanic === 'cluster'
        ? Boolean(evaluateClusterBoard(board, rows, cols, wild, scatter, 5))
        : mechanic === 'reel'
          ? evaluateFiveReelLines(board, rows, cols, wild, scatter).length > 0
          : board.some(symbol => ['FISH','TROPIC_FISH','CRAB','SQUID','PUFFER'].includes(symbol))
    assert.equal(pays, false, `game ${gameId} unexpectedly paid on a losing QA board`)
  }
})
