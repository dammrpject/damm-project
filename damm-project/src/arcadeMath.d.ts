export function crashMultiplier(randomValue: number, rtpPercent: number): number
export function isCashoutAvailable(multiplier: number): boolean
export function risingMultiplier(elapsedSeconds: number): number
export function qaMultiplierOptions(isArcadeGame: boolean): number[]
export function normalizeQaMultiplier(value: unknown, isArcadeGame: boolean): number
export function effectiveQaMultiplier(value: unknown, isAdmin: boolean): number
export function raceOutcome(randomValue: number, odds: number[], rtpPercent: number): number
