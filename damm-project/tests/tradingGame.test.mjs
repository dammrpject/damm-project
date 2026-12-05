import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { makeCandle, MAX_CANDLE_COUNT, TRADING_GAME_ID } from '../src/tradingMath.js'

test('candle generator produces bounded OHLC values for valid and invalid random input', () => {
  const up = makeCandle(100, 1)
  const down = makeCandle(100, 0)
  assert.equal(up.open, 100)
  assert.ok(up.high >= up.open && up.high >= up.close)
  assert.ok(up.low <= up.open && up.low <= up.close)
  assert.ok(down.close < down.open)
  assert.ok(makeCandle(1, Number.NaN).low >= 1)
  assert.equal(MAX_CANDLE_COUNT, 24)
  assert.equal(TRADING_GAME_ID, 67)
})

test('Candle Trading Rush is routed as a local Arcade game with cashout and auto-spin', async () => {
  const app = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8')
  const trading = await readFile(new URL('../src/TradingGame.tsx', import.meta.url), 'utf8')
  const audio = await readFile(new URL('../src/gameAudio.js', import.meta.url), 'utf8')
  const banner = await readFile(new URL('../public/banners/game-67.svg', import.meta.url), 'utf8')
  assert.match(app, /id:67,name:'Candle Trading Rush',category:'Trading'/)
  assert.match(app, /isTradingGameId\(selected\.id\)\?<TradingGame/)
  assert.match(trading, /useGameHistory\(TRADING_GAME_ID\)/)
  assert.match(trading, /requestAnimationFrame\(animate\)/)
  assert.match(trading, /AMANKAN/)
  assert.match(trading, /AUTO SPIN/)
  assert.match(trading, /candlestick simulasi/)
  assert.match(audio, /gameId > 67/)
  assert.match(banner, /<svg\b/)
})
