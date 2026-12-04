import { useCallback, useEffect, useRef, useState } from 'react'
import { gameHistoryKey, gameResultCountsKey, incrementGameResultCounts, normalizeGameHistory, normalizeGameResultCounts, prependGameHistory, summarizeGameResults } from './gameHistoryStore.js'
import type { GameHistoryEntry, GameHistoryOutcome, GameResultCounts } from './gameHistoryStore.js'

function readGameHistory(gameId: number) {
  try {
    const stored = localStorage.getItem(gameHistoryKey(gameId))
    return { entries: normalizeGameHistory(stored ? JSON.parse(stored) : []), failed: false }
  } catch (error) {
    console.error(`Unable to load history for game ${gameId}.`, error)
    return { entries: [], failed: true }
  }
}

function readGameResultCounts(gameId: number, history: GameHistoryEntry[]) {
  try {
    const stored = localStorage.getItem(gameResultCountsKey(gameId))
    return { counts: stored ? normalizeGameResultCounts(JSON.parse(stored)) : summarizeGameResults(history), failed: false }
  } catch (error) {
    console.error(`Unable to load result counts for game ${gameId}.`, error)
    return { counts: summarizeGameResults(history), failed: true }
  }
}

export function useGameHistory(gameId: number) {
  const [initialHistory] = useState(() => readGameHistory(gameId))
  const [history, setHistory] = useState<GameHistoryEntry[]>(initialHistory.entries)
  const [resultCounts, setResultCounts] = useState<GameResultCounts>(() => readGameResultCounts(gameId, initialHistory.entries).counts)
  const [storageError, setStorageError] = useState(false)
  const historyRef = useRef(history)
  const resultCountsRef = useRef(resultCounts)

  useEffect(() => {
    const stored = readGameHistory(gameId)
    const totals = readGameResultCounts(gameId, stored.entries)
    historyRef.current = stored.entries
    resultCountsRef.current = totals.counts
    setHistory(stored.entries)
    setResultCounts(totals.counts)
    setStorageError(stored.failed || totals.failed)
  }, [gameId])

  const recordGame = useCallback((entry: Omit<GameHistoryEntry, 'id' | 'time'> & { time?: string }) => {
    const nextEntry: GameHistoryEntry = {
      ...entry,
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      time: entry.time ?? new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }),
    }
    const next = prependGameHistory(historyRef.current, nextEntry)
    const nextCounts = incrementGameResultCounts(resultCountsRef.current, nextEntry.outcome)
    historyRef.current = next
    resultCountsRef.current = nextCounts
    setHistory(next)
    setResultCounts(nextCounts)
    try {
      localStorage.setItem(gameHistoryKey(gameId), JSON.stringify(next))
      localStorage.setItem(gameResultCountsKey(gameId), JSON.stringify(nextCounts))
      setStorageError(false)
    } catch (error) {
      console.error(`Unable to save history and result counts for game ${gameId}.`, error)
      setStorageError(true)
    }
  }, [gameId])

  return { history, recordGame, storageError, resultCounts }
}

export type { GameHistoryEntry, GameHistoryOutcome }
