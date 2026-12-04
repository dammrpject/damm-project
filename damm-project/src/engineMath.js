/** Pure, deterministic board evaluators shared by the game engine and QA tests. */
export const MAX_NORMAL_MULTIPLIER = 4
export const MAX_SCATTER_MULTIPLIER = 8

export function randomUnit() {
  const cryptoApi = globalThis.crypto
  if (cryptoApi && typeof cryptoApi.getRandomValues === 'function') {
    const value = new Uint32Array(1)
    cryptoApi.getRandomValues(value)
    return value[0] / 0x1_0000_0000
  }
  return Math.random()
}

export function randomIndex(length, rng = randomUnit) {
  if (!Number.isInteger(length) || length < 1) throw new RangeError('Random selection requires a positive integer length.')
  return Math.min(length - 1, Math.floor(rng() * length))
}

export function pickRandom(items, rng = randomUnit) {
  if (!Array.isArray(items) || items.length === 0) throw new RangeError('Random selection requires at least one item.')
  return items[randomIndex(items.length, rng)]
}

export function resolveTumbleBoard(cells, matchedCells, rows, cols, refillSymbols, rng = randomUnit) {
  if (!Number.isInteger(rows) || rows < 1 || !Number.isInteger(cols) || cols < 1 || cells.length !== rows * cols) {
    throw new RangeError('Tumble resolution requires a complete board with positive dimensions.')
  }
  const removed = new Set(matchedCells)
  const board = new Array(cells.length)
  const dropRows = {}
  for (let col = 0; col < cols; col++) {
    const survivors = []
    for (let row = rows - 1; row >= 0; row--) {
      const index = row * cols + col
      if (!removed.has(index)) survivors.push({ symbol: cells[index], row })
    }
    const newCount = rows - survivors.length
    const columnRefillSymbols = typeof refillSymbols === 'function' ? refillSymbols(col) : refillSymbols
    for (let row = 0; row < newCount; row++) {
      const index = row * cols + col
      board[index] = pickRandom(columnRefillSymbols, rng)
      dropRows[index] = row + 1
    }
    survivors.forEach((survivor, index) => {
      const row = rows - 1 - index
      const cell = row * cols + col
      board[cell] = survivor.symbol
      const fallRows = row - survivor.row
      if (fallRows > 0) dropRows[cell] = fallRows
    })
  }
  return { board, dropRows }
}

export function winningPatternCells(cells, pattern, wild) {
  return [...new Set(pattern.cells)].filter(index =>
    Number.isInteger(index) &&
    index >= 0 &&
    index < cells.length &&
    (cells[index] === pattern.symbol || cells[index] === wild)
  )
}

export function preserveScatterPositions(board, previousBoard, scatter) {
  return board.map((symbol, index) => previousBoard[index] === scatter ? scatter : symbol)
}

export function scatterFreeSpinAward(scatterCount, inFreeSpins = false) {
  const count = Math.floor(Number(scatterCount))
  if (!Number.isFinite(count) || count < 3) return 0
  return inFreeSpins ? 4 : 12 + (count - 3) * 2
}

export function shouldContinueAutoSpin(automatic, isFreeSpin, remainingFreeSpins) {
  return Boolean(automatic) && (!isFreeSpin || remainingFreeSpins > 0)
}

export function limitScatterCount(cells, scatter, maximum, replacementSymbols, rng = randomUnit) {
  const indexes = cells.flatMap((symbol, index) => symbol === scatter ? [index] : [])
  if (indexes.length <= maximum) return [...cells]
  const shuffled = [...indexes]
  for (let index = shuffled.length - 1; index > 0; index--) {
    const swap = randomIndex(index + 1, rng)
    const current = shuffled[index]
    shuffled[index] = shuffled[swap]
    shuffled[swap] = current
  }
  const kept = new Set(shuffled.slice(0, Math.max(0, maximum)))
  return cells.map((symbol, index) =>
    symbol === scatter && !kept.has(index) ? pickRandom(replacementSymbols, rng) : symbol
  )
}

export function evaluateWaysBoard(cells, rows, cols, symbols, wild, scatter) {
  return evaluateWaysBoards(cells, rows, cols, symbols, wild, scatter)[0] ?? null
}

export function evaluateWaysBoards(cells, rows, cols, symbols, wild, scatter) {
  const wins = []
  for (const symbol of symbols) {
    if (symbol === scatter || symbol === wild) continue
    let ways = 1
    const hitCells = []
    let matchedCols = 0
    for (let col = 0; col < cols; col++) {
      const positions = []
      for (let row = 0; row < rows; row++) {
        const index = row * cols + col
        if (cells[index] === symbol || cells[index] === wild) positions.push(index)
      }
      if (!positions.length) break
      ways *= positions.length
      matchedCols++
      hitCells.push(...positions)
    }
    if (matchedCols >= 3) {
      wins.push({ symbol, cells: hitCells, ways, columns: matchedCols, factor: matchedCols >= 5 ? 5.2 : matchedCols === 4 ? 2.4 : 1.15 })
    }
  }
  return wins.sort((a, b) => b.ways - a.ways || b.columns - a.columns)
}

export function evaluateClusterBoard(cells, rows, cols, wild, scatter, minimum = 5) {
  return evaluateClusterBoards(cells, rows, cols, wild, scatter, minimum)[0] ?? null
}

export function evaluateClusterBoards(cells, rows, cols, wild, scatter, minimum = 5) {
  const groups = []
  const symbols = [...new Set(cells.filter(s => s !== wild && s !== scatter))]
  for (const symbol of symbols) {
    const visited = new Set()
    for (let start = 0; start < cells.length; start++) {
      if (visited.has(start) || (cells[start] !== symbol && cells[start] !== wild)) continue
      const stack = [start]
      const group = []
      visited.add(start)
      while (stack.length) {
        const at = stack.pop()
        group.push(at)
        const row = Math.floor(at / cols), col = at % cols
        const neighbors = [row > 0 ? at - cols : -1, row < rows - 1 ? at + cols : -1, col > 0 ? at - 1 : -1, col < cols - 1 ? at + 1 : -1]
        for (const next of neighbors) {
          if (next >= 0 && !visited.has(next) && (cells[next] === symbol || cells[next] === wild)) {
            visited.add(next)
            stack.push(next)
          }
        }
      }
      if (group.length >= minimum) groups.push({ symbol, cells: group })
    }
  }
  return groups.sort((a, b) => b.cells.length - a.cells.length)
}

export function evaluateReelBoard(cells, rows, cols, wild, scatter) {
  let best = null
  for (let row = 0; row < rows; row++) {
    const line = Array.from({ length: cols }, (_, col) => cells[row * cols + col])
    const candidates = [...new Set(line.filter(s => s !== wild && s !== scatter))]
    for (const symbol of candidates) {
      const hitCells = []
      for (let col = 0; col < cols; col++) {
        if (line[col] !== symbol && line[col] !== wild) break
        hitCells.push(row * cols + col)
      }
      const count = hitCells.length
      if (count >= 3 && (!best || count > best.count)) best = { symbol, cells: hitCells, count }
    }
  }
  return best
}

/** Resolve the authored paytable tier for a match size (3, 4, 5+). */
export function paytableFactor(paytable, matchSize) {
  if (!Array.isArray(paytable) || !paytable.length || matchSize < 3) return 0
  const tier = Math.min(paytable.length - 1, Math.max(0, Math.floor(matchSize) - 3))
  return Number(paytable[tier]?.factor) || 0
}

export function calculateTumbleWin({ bet, paytableFactor, symbolValue, ways, cascadeNumber, payoutMultiplier = 1, maxMultiplier = MAX_NORMAL_MULTIPLIER }) {
  const wager = Math.max(0, Number(bet) || 0)
  const matchFactor = Math.max(0, Number(paytableFactor) || 0)
  const valueFactor = Math.max(0, Number(symbolValue) || 0)
  const wayCount = Math.max(0, Number(ways) || 0)
  const cascadeFactor = Math.max(1, Math.floor(Number(cascadeNumber) || 1))
  const multiplier = Math.max(0, Number(payoutMultiplier) || 0)
  const maximum = Math.max(0, Number(maxMultiplier) || 0)
  const combinedMultiplier = Math.min(maximum, cascadeFactor * multiplier)
  return Math.round(wager * matchFactor * valueFactor * wayCount * combinedMultiplier)
}

/** Five original 3x5 paylines: middle, top, bottom, V and inverted V. */
export function evaluateFiveReelLines(cells, rows, cols, wild, scatter) {
  if (rows !== 3 || cols !== 5 || cells.length !== rows * cols) return evaluateReelBoard(cells, rows, cols, wild, scatter) ? [evaluateReelBoard(cells, rows, cols, wild, scatter)] : []
  const patterns = [[1,1,1,1,1],[0,0,0,0,0],[2,2,2,2,2],[0,1,2,1,0],[2,1,0,1,2]]
  const wins = []
  patterns.forEach((pattern, line) => {
    const first = cells[pattern[0] * cols]
    const candidates = first === wild ? [...new Set(cells.filter(s => s !== wild && s !== scatter))] : [first]
    for (const symbol of candidates) {
      const hitCells = []
      for (let col = 0; col < cols; col++) {
        const value = cells[pattern[col] * cols + col]
        if (value !== symbol && value !== wild) break
        hitCells.push(pattern[col] * cols + col)
      }
      if (hitCells.length >= 3) wins.push({ symbol, cells: hitCells, count: hitCells.length, line: line + 1 })
    }
  })
  return wins
}

/** Original fish-collection values; returned total is a bet multiplier. */
export function collectFishValue(cells) {
  const values = { FISH: 1, TROPIC_FISH: 1.5, CRAB: 2, SQUID: 2.5, PUFFER: 3 }
  return cells.reduce((sum, symbol) => sum + (values[symbol] || 0), 0)
}

const SYMBOL_VALUE_FACTORS = {
  TILE: 0.55, BAMBOO: 0.6, BONE: 0.62, BLOSSOM: 0.65, CACTUS: 0.68, DESERT: 0.7,
  LEMON: 0.72, GRAPE: 0.75, BALL: 0.78, MELON: 0.8, TEA: 0.82, CHERRY: 0.84,
  LOTUS: 0.86, PINEAPPLE: 0.88, COLLAR: 0.9, STRAWBERRY: 0.92, CANDY: 0.94,
  SPARK: 0.96, LOLLIPOP: 0.98, URN: 1, RED_ENVELOPE: 1.02, BELL: 1.04,
  WIND: 1.06, COIN: 1.08, ANCHOR: 1.1, ROD: 1.12, WIND_BELL: 1.14,
  BUTTERFLY: 1.16, VIOLET: 1.18, PUPPY: 1.2, REVOLVER: 1.22, SQUID: 1.24,
  FISH: 1.26, TROPIC_FISH: 1.28, CRAB: 1.3, PUFFER: 1.32, HORSE: 1.34,
  LANTERN: 1.36, NEKO: 1.38, SHIELD: 1.4, TEMPLE: 1.42, PAGODA: 1.44,
  GOLD: 1.46, TRIDENT: 1.48, CROWN: 1.5, JADE: 1.52, GEM: 1.54,
  CRYSTAL: 1.56, ORB: 1.58, GOLD_BAG: 1.6, TALISMAN: 1.62, OUTLAW: 1.64,
  TIGER: 1.66, PHOENIX: 1.68, DRAGON: 1.7, STAR: 1.72, COMET: 1.74,
  MOON: 1.76, STORM: 1.78, BOLT: 1.8, KENNEL: 1.82, PAW: 1.84,
  FLAME: 1.86
}

/** Relative symbol value based on everyday item rarity, applied to combination payouts. */
export function symbolValueFactor(symbol) {
  return (SYMBOL_VALUE_FACTORS[symbol] ?? 1) * 0.008
}

/** Add a small RNG-based variation so equal combinations do not always pay identically. */
export function randomizePayout(payout, rng = randomUnit) {
  const amount = Math.max(0, Number(payout) || 0)
  if (!amount) return 0
  return Math.round(amount * (0.8 + rng() * 0.4))
}

/** Select cluster tier using the lower bound written in each paytable label. */
export function clusterPaytableFactor(paytable, clusterSize) {
  if (!Array.isArray(paytable)) return 0
  const tiers = paytable.map((entry, index) => ({ index, lower: Number(String(entry.label).match(/\d+/)?.[0] || 0), factor: Number(entry.factor) || 0 })).sort((a,b) => a.lower-b.lower)
  const eligible = tiers.filter(t => clusterSize >= t.lower)
  return eligible.length ? eligible[eligible.length - 1].factor : 0
}

/** Free-spin multiplier advances only after a winning free spin and respects its active cap. */
export function cascadeMultiplierForStep(step, maximum = MAX_NORMAL_MULTIPLIER) {
  const cascade = Math.max(1, Math.floor(Number(step) || 1))
  const limit = Math.max(1, Math.floor(Number(maximum) || MAX_NORMAL_MULTIPLIER))
  return Math.min(cascade, limit)
}

export function scatterWinTierForTotal(totalWin, bet) {
  const total = Math.max(0, Number(totalWin) || 0)
  const wager = Math.max(0, Number(bet) || 0)
  if (!total) return 'NO WIN'
  const multiplier = wager > 0 ? total / wager : 0
  if (multiplier >= 50) return 'SENSATIONAL'
  if (multiplier >= 10) return 'BIG WIN'
  return 'WIN'
}

export function accumulateScatterWin(totalWin, spinWin) {
  return Math.max(0, Number(totalWin) || 0) + Math.max(0, Number(spinWin) || 0)
}

/** Apply the configured chance only to a board that already qualifies for a payout. */
export function shouldPayCandidateWin(win, chance, roll = randomUnit()) {
  const percent = Math.max(0, Math.min(100, Number(chance) || 0))
  return win > 0 && roll * 100 < percent
}

/** Create a random board with no paying combination for QA loss/filter results. */
export function makeLosingBoard(symbols, rows, cols, wild, scatter, mechanic, rng = randomUnit) {
  const fishSymbols = new Set(['FISH', 'TROPIC_FISH', 'CRAB', 'SQUID', 'PUFFER'])
  const safeSymbols = symbols.filter(symbol =>
    symbol !== wild &&
    symbol !== scatter &&
    (mechanic !== 'fishing' || !fishSymbols.has(symbol))
  )
  if (!Number.isInteger(rows) || rows < 1 || !Number.isInteger(cols) || cols < 1) {
    throw new RangeError('A losing board requires positive integer dimensions.')
  }
  if (safeSymbols.length < 3 && mechanic !== 'fishing') throw new RangeError('A losing board requires at least three non-winning symbols.')

  const allowedSymbols = safeSymbols
  for (let attempt = 0; attempt < 5000; attempt++) {
    const board = Array.from({ length: rows * cols }, () => pickRandom(allowedSymbols, rng))
    const pays = mechanic === 'tumble'
      ? Boolean(evaluateWaysBoard(board, rows, cols, symbols, wild, scatter))
      : mechanic === 'cluster'
        ? Boolean(evaluateClusterBoard(board, rows, cols, wild, scatter, 5))
        : mechanic === 'reel'
          ? evaluateFiveReelLines(board, rows, cols, wild, scatter).length > 0
          : mechanic === 'fishing'
            ? board.some(symbol => fishSymbols.has(symbol))
            : board.some(symbol => symbol !== scatter && symbol !== wild && board.filter(value => value === symbol).length >= 3)
    if (!pays) return board
  }
  throw new RangeError(`Unable to generate a losing board for ${mechanic} after 5000 attempts.`)
}

export function estimateSymbolPayout(bet, symbolValue, mechanic, paytable, multiplier = 1) {
  const wager = Math.max(0, Number(bet) || 0)
  const value = Math.max(0, Number(symbolValue) || 0)
  const scale = Math.max(0, Number(multiplier) || 0)
  const factor = mechanic === 'cluster'
      ? clusterPaytableFactor(paytable, 5)
      : paytableFactor(paytable, 3)
  const payoutPerBet = mechanic === 'fishing' ? value * 3 * 0.45 : factor * value
  return Math.round(wager * payoutPerBet * scale)
}

/** Cap the displayed session RTP without changing the underlying payouts. */
export function displayRtpPercent(totalWon, totalBet) {
  const wagered = Math.max(0, Number(totalBet) || 0)
  const paid = Math.max(0, Number(totalWon) || 0)
  return wagered ? Math.min(100, Math.round(paid / wagered * 1000) / 10) : 0
}
