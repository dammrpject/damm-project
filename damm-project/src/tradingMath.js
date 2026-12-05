export const TRADING_GAME_ID = 67
export const MAX_CANDLE_COUNT = 24

export function makeCandle(open, randomValue) {
  const startingPrice = Math.max(1, Number(open) || 1)
  const roll = Number.isFinite(Number(randomValue)) ? Math.max(0, Math.min(1, Number(randomValue))) : 0.5
  const close = Math.max(1, startingPrice * (1 + (roll - 0.45) * 0.006))
  const spread = startingPrice * (0.001 + Math.abs(roll - 0.5) * 0.002)
  return {
    open: startingPrice,
    high: Math.max(startingPrice, close) + spread,
    low: Math.max(1, Math.min(startingPrice, close) - spread),
    close,
  }
}
