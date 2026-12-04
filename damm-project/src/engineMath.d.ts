export const MAX_NORMAL_MULTIPLIER: number
export const MAX_SCATTER_MULTIPLIER: number
export function randomUnit(): number
export function randomIndex(length: number, rng?: () => number): number
export function pickRandom<T>(items: T[], rng?: () => number): T
export function cascadeMultiplierForStep(step: number, maximum?: number): number
export function scatterWinTierForTotal(totalWin: number, bet: number): 'NO WIN' | 'WIN' | 'BIG WIN' | 'SENSATIONAL'
export function accumulateScatterWin(totalWin: number, spinWin: number): number
export function resolveTumbleBoard(cells: string[], matchedCells: number[], rows: number, cols: number, refillSymbols: string[] | ((col: number) => string[]), rng?: () => number): { board: string[]; dropRows: Record<number, number> }
export function winningPatternCells(cells: string[], pattern: { symbol: string; cells: number[] }, wild: string): number[]
export function preserveScatterPositions(board: string[], previousBoard: string[], scatter: string): string[]
export function scatterFreeSpinAward(scatterCount: number, inFreeSpins?: boolean): number
export function shouldContinueAutoSpin(automatic: boolean, isFreeSpin: boolean, remainingFreeSpins: number): boolean
export function limitScatterCount(cells: string[], scatter: string, maximum: number, replacementSymbols: string[], rng?: () => number): string[]
export type WaysResult = { symbol: string; cells: number[]; ways: number; columns: number; factor: number }
export type GroupResult = { symbol: string; cells: number[] }
export type ReelResult = { symbol: string; cells: number[]; count: number }
export function evaluateWaysBoards(cells: string[], rows: number, cols: number, symbols: string[], wild: string, scatter: string): WaysResult[]
export function evaluateWaysBoard(cells: string[], rows: number, cols: number, symbols: string[], wild: string, scatter: string): WaysResult | null
export function calculateTumbleWin(factors: { bet: number; paytableFactor: number; symbolValue: number; ways: number; cascadeNumber: number; payoutMultiplier?: number; maxMultiplier?: number }): number
export function evaluateClusterBoards(cells: string[], rows: number, cols: number, wild: string, scatter: string, minimum?: number): GroupResult[]
export function evaluateClusterBoard(cells: string[], rows: number, cols: number, wild: string, scatter: string, minimum?: number): GroupResult | null
export function evaluateReelBoard(cells: string[], rows: number, cols: number, wild: string, scatter: string): ReelResult | null
export type LineWin = { symbol: string; cells: number[]; count: number; line: number }
export function evaluateFiveReelLines(cells: string[], rows: number, cols: number, wild: string, scatter: string): LineWin[]
export function collectFishValue(cells: string[]): number
export function symbolValueFactor(symbol: string): number
export function randomizePayout(payout: number, rng?: () => number): number
export function paytableFactor(paytable: {label:string;factor:number}[], matchSize: number): number
export function clusterPaytableFactor(paytable: {label:string;factor:number}[], clusterSize: number): number

export function shouldPayCandidateWin(win: number, chance: number, roll?: number): boolean
export function makeLosingBoard(symbols: string[], rows: number, cols: number, wild: string, scatter: string, mechanic: string, rng?: () => number): string[]
export function estimateSymbolPayout(bet: number, symbolValue: number, mechanic: string, paytable: {label:string;factor:number}[], multiplier?: number): number
export function displayRtpPercent(totalWon: number, totalBet: number): number
