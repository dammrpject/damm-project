import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { CarFront, Flag, Gauge, Plane, Rocket, Wallet } from 'lucide-react'
import { crashMultiplier, effectiveQaMultiplier, isCashoutAvailable, raceOutcome } from './arcadeMath.js'
import { clampGameBet, MAX_GAME_BET, maxArcadeSlotBet } from './betLimits.js'
import GameAudioControl from './GameAudioControl'
import GameHistory from './GameHistory'
import { useGameAudio } from './useGameAudio'
import { useGameHistory } from './useGameHistory'
import { capPayoutToBet, playerRtp } from './gameEconomy.js'
import './ArcadeGame.css'

export type ArcadeGameId = 23 | 24 | 25
type Mode = 'space' | 'flight' | 'race'
type Phase = 'idle' | 'running' | 'bust' | 'finished'
type BetSlot = { id: 1 | 2; enabled: boolean; amount: number; autoCashout: number; car: number }
type ActiveBet = BetSlot & { settled: boolean; payout: number; cashoutAt: number | null }
type Props = {
  gameId: ArcadeGameId
  balance: number
  setBalance: (balance: number | ((previous: number) => number)) => void
  forceMode: string
  qa: { multiplier: number; simulatedRtp: number }
  isAdmin: boolean
  onSpinLog: (message: string) => void
}

const money = (amount: number) => `Rp ${Math.max(0, Math.round(amount)).toLocaleString('id-ID')}`
const RACE_ODDS = [2.4, 3.6, 5.5]
const FLIGHT_CHECKPOINTS = [1.15, 1.35, 1.6, 2, 2.5, 3.2, 4, 5, 6.5, 8, 10, 12, 15, 20, 25, 30]
const AUTO_CASHOUTS = [0, 1.25, 1.5, 2, 3, 5, 10, 20]
const CARS = [
  { name: 'AURORA', color: '#67e6ec' },
  { name: 'COMET', color: '#ffcb65' },
  { name: 'NOVA', color: '#ff75c8' },
]
const COMPETITORS = [...CARS, { name: 'RIVAL', color: '#c4cce1' }]
const GAME_INFO: Record<ArcadeGameId, { mode: Mode; title: string; subtitle: string; accent: string }> = {
  23: { mode: 'space', title: 'COSMIC CASHOUT', subtitle: 'Luncurkan roket dan amankan taruhan sebelum sinyal terputus.', accent: '#75d9ff' },
  24: { mode: 'flight', title: 'SKYBOUND FLIGHT', subtitle: 'Lewati checkpoint udara dan atur auto-cashout untuk tiap taruhan.', accent: '#8de8d1' },
  25: { mode: 'race', title: 'NEON GRAND PRIX', subtitle: 'Pilih mobil berbeda untuk tiap slot dan lihat siapa yang finis pertama.', accent: '#ff78c8' },
}

const newBetSlots = (): BetSlot[] => [
  { id: 1, enabled: true, amount: 1000, autoCashout: 2, car: 0 },
  { id: 2, enabled: false, amount: 1000, autoCashout: 3, car: 1 },
]

function readMultiplierHistory(gameId: ArcadeGameId) {
  try {
    const stored = JSON.parse(localStorage.getItem(`damm_arcade_history_${gameId}`) || '[]')
    return Array.isArray(stored) ? stored.filter((value): value is number => Number.isFinite(value)).slice(0, 8) : []
  } catch {
    return []
  }
}

export function isArcadeGameId(id: number): id is ArcadeGameId {
  return id === 23 || id === 24 || id === 25
}

function flightCheckpoint(step: number) {
  if (step < FLIGHT_CHECKPOINTS.length) return FLIGHT_CHECKPOINTS[step]
  return FLIGHT_CHECKPOINTS[FLIGHT_CHECKPOINTS.length - 1] * 1.35 ** (step - FLIGHT_CHECKPOINTS.length + 1)
}

export default function ArcadeGame({ gameId, balance, setBalance, forceMode, qa, isAdmin, onSpinLog }: Props) {
  const { mode, title, subtitle, accent } = GAME_INFO[gameId]
  const { history, recordGame, storageError, resultCounts } = useGameHistory(gameId)
  const { enabled: audioEnabled, error: audioError, toggle: toggleAudio, play: playAudio } = useGameAudio(gameId)
  const [betSlots, setBetSlots] = useState<BetSlot[]>(newBetSlots)
  const [activeBets, setActiveBets] = useState<ActiveBet[]>([])
  const [phase, setPhaseState] = useState<Phase>('idle')
  const [multiplier, setMultiplierState] = useState(1)
  const [canCollect, setCanCollect] = useState(false)
  const [message, setMessage] = useState('Pilih satu atau dua taruhan, lalu mulai permainan.')
  const [lastWin, setLastWin] = useState(0)
  const [raceProgress, setRaceProgress] = useState(0)
  const [raceWinner, setRaceWinner] = useState<number | null>(null)
  const [multiplierHistory, setMultiplierHistory] = useState<number[]>(() => readMultiplierHistory(gameId))
  const timerRef = useRef<number | null>(null)
  const phaseRef = useRef<Phase>('idle')
  const multiplierRef = useRef(1)
  const activeBetsRef = useRef<ActiveBet[]>([])
  const historyGameRef = useRef(gameId)

  const setPhase = (next: Phase) => {
    phaseRef.current = next
    setPhaseState(next)
  }
  const setMultiplier = (next: number) => {
    multiplierRef.current = next
    setMultiplierState(next)
    if (isCashoutAvailable(next)) setCanCollect(true)
  }
  const setActiveBetsSync = (next: ActiveBet[]) => {
    activeBetsRef.current = next
    setActiveBets(next)
  }
  const clearTimer = () => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current)
    timerRef.current = null
  }
  const addHistory = (value: number) => {
    const nextValue = Number(value.toFixed(2))
    setMultiplierHistory(current => [nextValue, ...current].slice(0, 8))
  }

  useEffect(() => {
    if (historyGameRef.current !== gameId) {
      historyGameRef.current = gameId
      setMultiplierHistory(readMultiplierHistory(gameId))
    }
  }, [gameId])

  useEffect(() => {
    if (historyGameRef.current !== gameId) return
    try {
      localStorage.setItem(`damm_arcade_history_${gameId}`, JSON.stringify(multiplierHistory))
    } catch {
      setMessage('Riwayat hanya tersimpan selama sesi ini karena penyimpanan browser tidak tersedia.')
    }
  }, [gameId, multiplierHistory])

  useEffect(() => {
    clearTimer()
    setPhase('idle')
    setMultiplier(1)
    setCanCollect(false)
    setMessage('Pilih satu atau dua taruhan, lalu mulai permainan.')
    setLastWin(0)
    setRaceProgress(0)
    setRaceWinner(null)
    setBetSlots(newBetSlots())
    setActiveBetsSync([])
    return clearTimer
  }, [gameId])

  useEffect(() => clearTimer, [])

  const activeQaMultiplier = effectiveQaMultiplier(qa.multiplier, isAdmin)
  const activeRtp = isAdmin ? qa.simulatedRtp : playerRtp(qa.simulatedRtp)
  const payout = (amount: number, currentMultiplier: number) => {
    const amountWon = Math.round(amount * currentMultiplier * activeQaMultiplier)
    return isAdmin ? amountWon : capPayoutToBet(amountWon, amount)
  }
  const slotMaxBet = (id: BetSlot['id']) => maxArcadeSlotBet(betSlots.filter(slot => slot.id !== id && slot.enabled).reduce((total, slot) => total + slot.amount, 0))
  const updateBetSlot = (id: BetSlot['id'], patch: Partial<BetSlot>) => {
    const otherStake = betSlots.filter(slot => slot.id !== id && slot.enabled).reduce((total, slot) => total + slot.amount, 0)
    const maxForSlot = maxArcadeSlotBet(otherStake)
    const selected = betSlots.find(slot => slot.id === id)
    if (!selected) return
    if (patch.enabled && maxForSlot < 500) {
      setMessage('Total taruhan dua slot maksimal Rp1.200.000. Kurangi nominal slot aktif terlebih dahulu.')
      return
    }
    const nextAmount = patch.amount !== undefined
      ? clampGameBet(patch.amount, 500, maxForSlot)
      : patch.enabled && patch.enabled !== selected.enabled
        ? clampGameBet(selected.amount, 500, maxForSlot)
        : selected.amount
    setBetSlots(slots => slots.map(slot => slot.id === id ? { ...slot, ...patch, amount: nextAmount } : slot))
  }
  const collectSlot = (id: BetSlot['id'], cashoutAt: number, automatic = false) => {
    if (phaseRef.current !== 'running' || (!automatic && !isCashoutAvailable(multiplierRef.current))) return
    const slot = activeBetsRef.current.find(bet => bet.id === id)
    if (!slot || slot.settled) return

    const amount = payout(slot.amount, cashoutAt)
    playAudio('win')
    const next = activeBetsRef.current.map(bet => bet.id === id
      ? { ...bet, settled: true, payout: amount, cashoutAt }
      : bet)
    setActiveBetsSync(next)
    setLastWin(current => current + amount)
    setMessage(`Taruhan ${id} ${automatic ? 'auto-cashout' : 'diamankan'} di x${cashoutAt.toFixed(2)} · ${money(amount)}.`)
    setBalance(previous => previous + amount)
    onSpinLog(`${title}: taruhan ${id} ${automatic ? 'otomatis diamankan' : 'diamankan'} di x${cashoutAt.toFixed(2)} · ${money(amount)}.`)
    if (next.every(bet => bet.settled)) setMessage('Semua taruhan sudah aman. Menunggu ronde berakhir untuk mencatat pengali.')
  }
  const resolveBust = (reason: string, crashAt: number) => {
    if (phaseRef.current !== 'running') return
    clearTimer()
    const lostCount = activeBetsRef.current.filter(bet => !bet.settled).length
    const next = activeBetsRef.current.map(bet => bet.settled
      ? bet
      : { ...bet, settled: true, payout: 0, cashoutAt: null })
    const totalStake = activeBetsRef.current.reduce((total, bet) => total + bet.amount, 0)
    const totalPayout = next.reduce((total, bet) => total + bet.payout, 0)
    recordGame({ bet: totalStake, payout: totalPayout, summary: `Ronde berakhir x${crashAt.toFixed(2)}`, outcome: totalPayout > 0 ? 'win' : 'loss' })
    playAudio(totalPayout > 0 ? 'win' : 'lose')
    setActiveBetsSync(next)
    setPhase('bust')
    setMessage(`${reason} Ronde berakhir di x${crashAt.toFixed(2)}. ${lostCount ? `${lostCount} taruhan yang belum diamankan kalah.` : 'Semua taruhan sudah diamankan.'}`)
    addHistory(crashAt)
    onSpinLog(`${title}: ronde berakhir di x${crashAt.toFixed(2)}.`)
  }

  const begin = () => {
    if (phaseRef.current === 'running') return
    const selectedSlots = betSlots.filter(slot => slot.enabled)
    if (!selectedSlots.length) {
      setMessage('Aktifkan setidaknya satu slot taruhan.')
      return
    }
    const totalStake = selectedSlots.reduce((total, slot) => total + slot.amount, 0)
    if (balance < totalStake) {
      setMessage(`Saldo game tidak cukup untuk ${money(totalStake)} taruhan.`)
      return
    }

    clearTimer()
    const roundBets: ActiveBet[] = selectedSlots.map(slot => ({ ...slot, settled: false, payout: 0, cashoutAt: null }))
    setActiveBetsSync(roundBets)
    setPhase('running')
    setMultiplier(1)
    setCanCollect(false)
    setLastWin(0)
    setRaceProgress(0)
    setRaceWinner(null)
    setBalance(previous => Math.max(0, previous - totalStake))
    playAudio('spin')
    onSpinLog(`${title}: ${selectedSlots.length} taruhan dimulai dengan total ${money(totalStake)}.`)

    const forced = !isAdmin ? forceMode : 'Normal'
    if (mode === 'race') {
      const winner = forced === 'Force Win (QA)'
        ? selectedSlots[0].car
        : forced === 'Force Lose (QA)'
          ? -1
          : raceOutcome(Math.random(), RACE_ODDS, activeRtp)
      let elapsed = 0
      timerRef.current = window.setInterval(() => {
        elapsed += 1
        setRaceProgress(Math.min(1, elapsed / 6))
        if (elapsed < 6) return
        clearTimer()
        setRaceWinner(winner)
        const resultMultiplier = winner < 0 ? 1 : RACE_ODDS[winner]
        setMultiplier(resultMultiplier)
        setPhase('finished')
        const results = roundBets.map(bet => {
          const won = winner >= 0 && bet.car === winner
          const amount = won ? payout(bet.amount, RACE_ODDS[bet.car]) : 0
          return { ...bet, settled: true, payout: amount, cashoutAt: won ? RACE_ODDS[bet.car] : null }
        })
        setActiveBetsSync(results)
        const totalPayout = results.reduce((total, bet) => total + bet.payout, 0)
        recordGame({ bet: totalStake, payout: totalPayout, summary: `${winner < 0 ? 'Rival' : CARS[winner].name} finis pertama`, outcome: totalPayout > 0 ? 'win' : 'loss' })
        playAudio(totalPayout > 0 ? 'win' : 'lose')
        if (totalPayout > 0) {
          setLastWin(totalPayout)
          setMessage(`${CARS[winner].name} finis pertama. Total hadiah: ${money(totalPayout)}.`)
          setBalance(previous => previous + totalPayout)
          onSpinLog(`${title}: ${CARS[winner].name} menang · hadiah ${money(totalPayout)}.`)
        } else {
          setLastWin(0)
          setMessage(winner < 0 ? 'Mobil rival finis pertama. Semua taruhan pilihan kalah.' : `${CARS[winner].name} finis pertama. Tidak ada taruhan pada mobil itu.`)
          onSpinLog(`${title}: mobil pilihan tidak menang.`)
        }
        addHistory(resultMultiplier)
      }, 1000)
      return
    }

    const crashAt = forced === 'Force Win (QA)'
      ? 100
      : forced === 'Force Lose (QA)'
        ? 1.01
        : crashMultiplier(Math.random(), activeRtp)
    const advanceMultiplier = (nextMultiplier: number, reason: string) => {
      const autoBets = activeBetsRef.current.filter(bet =>
        !bet.settled && bet.autoCashout > 0 && bet.autoCashout < crashAt && nextMultiplier >= bet.autoCashout)
      autoBets.forEach(bet => collectSlot(bet.id, bet.autoCashout, true))
      if (nextMultiplier >= crashAt) {
        setMultiplier(crashAt)
        resolveBust(reason, crashAt)
        return
      }
      setMultiplier(nextMultiplier)
    }

    if (mode === 'space') {
      const startedAt = performance.now()
      timerRef.current = window.setInterval(() => {
        const elapsedSeconds = (performance.now() - startedAt) / 1000
        const nextMultiplier = Number(Math.exp(elapsedSeconds * 0.32).toFixed(2))
        advanceMultiplier(nextMultiplier, 'Roket kehilangan sinyal!')
      }, 50)
      return
    }

    let step = 0
    timerRef.current = window.setInterval(() => {
      const nextCheckpoint = flightCheckpoint(step)
      advanceMultiplier(nextCheckpoint, 'Pesawat terkena turbulensi!')
      step += 1
    }, 850)
  }

  const totalStake = betSlots.filter(slot => slot.enabled).reduce((total, slot) => total + slot.amount, 0)
  const running = phase === 'running'
  const finished = phase === 'finished' || phase === 'bust'
  const flightProgress = Math.min(1, Math.log(Math.max(1, multiplier)) / Math.log(20))
  const rocketPosition = { left: `${8 + flightProgress * 76}%`, bottom: `${8 + flightProgress * 70}%` }
  const planePosition = { left: `${8 + flightProgress * 74}%`, bottom: `${18 + flightProgress * 48}%` }
  const racePosition = (index: number) => {
    if (raceProgress >= 1) {
      if (raceWinner === index) return '91%'
      if (raceWinner === -1) return index === 3 ? '91%' : `${54 + index * 6}%`
      return `${55 + index * 6}%`
    }
    return `${raceProgress * (68 + index * 3)}%`
  }

  return <section className={`arcade-engine arcade-${mode}`} style={{ '--arcade-accent': accent } as CSSProperties}>
    <header className="arcade-heading">
      <div><span className="arcade-eyebrow"><span/> ARCADE GAME · KREDIT GAME</span><h2>{title}</h2><p>{subtitle}</p></div>
      <div className="arcade-heading-actions"><GameAudioControl enabled={audioEnabled} error={audioError} toggle={toggleAudio}/><div className="arcade-wallet"><Wallet size={16}/><small>SALDO</small><b>{money(balance)}</b></div></div>
    </header>

    <div className={`arcade-scene ${running ? 'is-running' : ''} ${finished ? 'is-finished' : ''}`}>
      {mode === 'space' && <>
        <div className="arcade-stars"/><div className="arcade-planet"/>
        <div className="rocket-flight-path"/>
        <div className="arcade-vehicle rocket" style={rocketPosition}><Rocket size={68}/><i/></div>
        <span className="arcade-scene-label">MISSION CONTROL</span>
      </>}
      {mode === 'flight' && <>
        <div className="arcade-sun"/><div className="arcade-cloud cloud-one"/><div className="arcade-cloud cloud-two"/>
        <div className="arcade-route">{[1,2,3,4,5].map(step=><i key={step} className={multiplier >= [1.15,1.6,2.5,4,6.5][step-1] ? 'passed' : ''}/>)}</div>
        <div className="arcade-vehicle plane" style={planePosition}><Plane size={58}/></div>
        <span className="arcade-scene-label">FLIGHT CHECKPOINTS</span>
      </>}
      {mode === 'race' && <div className="race-track">
        <div className="race-start"><Flag size={19}/><span>START</span></div>
        {COMPETITORS.map((car, index)=><div className="race-lane" key={car.name}>
          <div className="race-lane-line"/>
          <div className={`race-car ${index === 3 ? 'rival-car' : ''}`} style={{ '--car-color': car.color, '--race-progress': racePosition(index) } as CSSProperties}>
            <CarFront size={28}/><small>{car.name}</small>
          </div>
        </div>)}
        <div className="race-finish"><Flag size={19}/><span>FINISH</span></div>
      </div>}
      <div className="arcade-multiplier"><small>{running ? mode === 'race' ? 'BALAPAN BERLANGSUNG' : 'PENGALI SAAT INI' : phase === 'bust' ? 'RONDE BERAKHIR' : 'PENGALI'}</small><strong className={phase === 'bust' ? 'busted' : ''}>x{multiplier.toFixed(2)}</strong>
        {mode === 'race' && raceWinner !== null && <span className="arcade-winner">{raceWinner < 0 ? 'RIVAL MENANG' : `${CARS[raceWinner].name} MENANG`}</span>}
      </div>
      {mode === 'space' && <div className="arcade-altimeter"><Gauge size={14}/>{running ? 'ROKET MELAJU' : 'SIAP DILUNCURKAN'}</div>}
    </div>

    <section className="multiplier-history" aria-label="Riwayat pengali">
      <div><b>RIWAYAT PENGALI</b><small>8 ronde terakhir · tersimpan per game</small></div>
      <div className="multiplier-history-items">
        {multiplierHistory.length
          ? multiplierHistory.map((value, index)=><span className={value >= 3 ? 'high' : value >= 2 ? 'medium' : ''} key={`${value}-${index}`}>x{value.toFixed(2)}</span>)
          : <span className="history-empty">Belum ada ronde</span>}
      </div>
    </section>

    <div className={`arcade-message ${phase === 'bust' ? 'loss' : lastWin > 0 ? 'win' : ''}`} role="status">{message}</div>
    {lastWin > 0 && <div className="arcade-last-win">TOTAL HADIAH GAME <b>{money(lastWin)}</b></div>}

    <div className="arcade-bet-slots">
      {betSlots.map(slot => {
        const activeBet = activeBets.find(bet => bet.id === slot.id)
        return <article className={`arcade-bet-slot ${slot.enabled ? 'enabled' : ''}`} key={slot.id}>
          <label className="bet-slot-toggle"><input type="checkbox" checked={slot.enabled} disabled={running} onChange={event=>updateBetSlot(slot.id,{enabled:event.target.checked})}/><b>TARUHAN {slot.id}</b><span>{slot.enabled ? 'AKTIF' : 'NONAKTIF'}</span></label>
          <label className="bet-slot-field"><small>NOMINAL · MAKS {money(slotMaxBet(slot.id))}</small><input type="number" min="500" max={slotMaxBet(slot.id)} step="500" value={slot.amount} disabled={running||!slot.enabled} onChange={event=>updateBetSlot(slot.id,{amount:Number(event.target.value)||500})}/></label>
          {mode === 'race'
            ? <label className="bet-slot-field"><small>PILIH MOBIL</small><select value={slot.car} disabled={running||!slot.enabled} onChange={event=>updateBetSlot(slot.id,{car:Number(event.target.value)})}>{CARS.map((car,index)=><option value={index} key={car.name}>{car.name} · x{RACE_ODDS[index].toFixed(1)}</option>)}</select></label>
            : <label className="bet-slot-field"><small>AUTO-CASHOUT</small><select value={slot.autoCashout} disabled={running||!slot.enabled} onChange={event=>updateBetSlot(slot.id,{autoCashout:Number(event.target.value)})}>{AUTO_CASHOUTS.map(value=><option value={value} key={value}>{value === 0 ? 'Manual' : `Otomatis x${value.toFixed(2)}`}</option>)}</select></label>}
          {activeBet && <div className={`active-bet-status ${activeBet.settled ? activeBet.payout ? 'won' : 'lost' : ''}`}>
            <span>{activeBet.settled ? activeBet.payout ? `AMAN x${activeBet.cashoutAt?.toFixed(2)}` : 'KALAH' : mode === 'race' ? `PILIHAN ${CARS[activeBet.car].name}` : activeBet.autoCashout ? `TARGET x${activeBet.autoCashout.toFixed(2)}` : 'MANUAL'}</span>
            {running && mode !== 'race' && !activeBet.settled && <button type="button" disabled={!canCollect} onClick={()=>collectSlot(activeBet.id,multiplierRef.current)}>AMANKAN {money(payout(activeBet.amount,multiplier))}</button>}
            {activeBet.settled && activeBet.payout > 0 && <b>{money(activeBet.payout)}</b>}
          </div>}
        </article>
      })}
    </div>

    <div className="arcade-controls">
      <div className="arcade-total-stake"><small>TOTAL TARUHAN · MAKS {money(MAX_GAME_BET)}</small><b>{money(totalStake)}</b></div>
      <div className="arcade-actions">
        {running
          ? <button className="arcade-primary" type="button" disabled>{mode === 'race' ? <><Flag size={17}/> BALAPAN…</> : 'RONDE BERJALAN'}</button>
          : <button className="arcade-primary" type="button" onClick={begin}>{phase === 'idle' ? mode === 'race' ? 'MULAI BALAPAN' : mode === 'flight' ? 'LEPAS LANDAS' : 'LUNCURKAN ROKET' : 'MAIN LAGI'}</button>}
        <span>{isAdmin ? `PENGALI ADMIN x${activeQaMultiplier} · ` : ''}RTP PEMAIN {activeRtp}% · HADIAH MAKS x5 BET</span>
      </div>
    </div>
    <p className="arcade-disclaimer">Saldo dan hasil adalah kredit game lokal; tidak ada pembayaran uang sungguhan atau pencairan.</p>
    <GameHistory title={title} entries={history} storageError={storageError} resultCounts={resultCounts}/>
  </section>
}
