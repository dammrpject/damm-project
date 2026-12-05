export const TRADING_GAME_ID: number
export const MAX_CANDLE_COUNT: number
export type Candle = { open: number; high: number; low: number; close: number }
export function makeCandle(open: number, randomValue: number): Candle
