import { useCallback, useEffect, useRef, useState } from 'react'
import { gameHistoryKey, gameResultCountsKey, incrementGameResultCounts, normalizeGameHistory, normalizeGameResultCounts, prependGameHistory, summarizeGameResults } from './gameHistoryStore.js'
import type { GameHistoryEntry, GameHistoryOutcome, GameResultCounts } from './gameHistoryStore.js'
import { awardRoundProgress, createPlayerProfile, normalizePlayerProfiles, playerProfileKey, PLAYER_PROFILES_KEY } from './playerProgression.js'

function recordPlayerProgress(entry: GameHistoryEntry) {
  const savedUser = localStorage.getItem('damm_user')
  const user = savedUser ? JSON.parse(savedUser) as { username?: unknown; role?: unknown } : null
  if (user?.role === 'owner') return null
  const username = typeof user?.username === 'string' && user.username.trim() ? user.username : 'Guest'
  const rawProfiles = localStorage.getItem(PLAYER_PROFILES_KEY)
  const profiles = normalizePlayerProfiles(rawProfiles ? JSON.parse(rawProfiles) : {})
  const key = playerProfileKey(username)
  const savedBalance = localStorage.getItem('damm_balance')
  const initialBalance = savedBalance ? JSON.parse(savedBalance) as number : undefined
  const current = profiles[key] ?? createPlayerProfile(username, initialBalance)
  const now = new Date()
  const today = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`
  const progress = awardRoundProgress(current, entry.bet, today)
  localStorage.setItem(PLAYER_PROFILES_KEY, JSON.stringify({ ...profiles, [key]: progress.profile }))
  return { ...progress, username }
}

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
      const progress = recordPlayerProgress(nextEntry)
      if (progress) {
        window.dispatchEvent(new CustomEvent('damm-player-progress', { detail: progress }))
      }
      setStorageError(false)
    } catch (error) {
      console.error(`Unable to save history, result counts, or player progression for game ${gameId}.`, error)
      setStorageError(true)
    }
  }, [gameId])

  return { history, recordGame, storageError, resultCounts }
}

export type { GameHistoryEntry, GameHistoryOutcome }
