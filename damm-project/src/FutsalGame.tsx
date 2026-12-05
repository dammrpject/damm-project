import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { Goal, RotateCcw, Trophy, Wallet } from 'lucide-react'
import { effectiveQaMultiplier } from './arcadeMath.js'
import GameAudioControl from './GameAudioControl'
import { futsalPayout, isGoal, keeperDirectionForShot } from './futsalMath.js'
import GameHistory from './GameHistory'
import { useGameAudio } from './useGameAudio'
import { useGameHistory } from './useGameHistory'
import { MAX_GAME_BET } from './betLimits.js'
import { capPayoutToBet, playerRtp } from './gameEconomy.js'
import './FutsalGame.css'

type Props = {
  balance: number
  setBalance: (balance: number | ((previous: number) => number)) => void
  qa: { multiplier: number; simulatedRtp: number }
  forceMode: string
  isAdmin: boolean
  onGameLog: (message: string) => void
}
type Shot = { direction: number; keeper: number; goal: boolean }
type Phase = 'ready' | 'playing' | 'complete'

const money = (amount: number) => `Rp ${Math.max(0, Math.round(amount)).toLocaleString('id-ID')}`
const DIRECTIONS = ['KIRI', 'TENGAH', 'KANAN']
const MAX_SHOTS = 5

export function isFutsalGameId(id: number) {
  return id === 26
}

export default function FutsalGame({ balance, setBalance, qa, forceMode, isAdmin, onGameLog }: Props) {
  const { history, recordGame, storageError, resultCounts } = useGameHistory(26)
  const { enabled: audioEnabled, error: audioError, toggle: toggleAudio, play: playAudio } = useGameAudio(26)
  const activeQaMultiplier = effectiveQaMultiplier(qa.multiplier, isAdmin)
  const activeRtp = isAdmin ? qa.simulatedRtp : playerRtp(qa.simulatedRtp)
  const [bet, setBet] = useState(1000)
  const [phase, setPhase] = useState<Phase>('ready')
  const [shots, setShots] = useState<Shot[]>([])
  const [score, setScore] = useState(0)
  const [lastWin, setLastWin] = useState(0)
  const [message, setMessage] = useState('Mulai pertandingan, lalu arahkan lima tendangan penalti.')
  const [autoSpin, setAutoSpin] = useState(false)
  const shotsRef = useRef<Shot[]>([])
  const phaseRef = useRef<Phase>('ready')

  useEffect(() => {
    phaseRef.current = phase
  }, [phase])

  const begin = () => {
    if (phaseRef.current === 'playing') return
    if (balance < bet) {
      setMessage('Saldo game tidak cukup untuk memulai pertandingan.')
      setAutoSpin(false)
      return
    }
    shotsRef.current = []
    setShots([])
    setScore(0)
    setLastWin(0)
    setPhase('playing')
    phaseRef.current = 'playing'
    setMessage('Pilih arah tendangan!')
    playAudio('spin')
    setBalance(previous => Math.max(0, previous - bet))
    onGameLog(`Futsal Penalty Rush: pertandingan dimulai dengan ${money(bet)}.`)
  }

  const shoot = (direction: number) => {
    if (phaseRef.current !== 'playing' || shotsRef.current.length >= MAX_SHOTS) return
    const keeper = keeperDirectionForShot(direction, Math.random(), forceMode, isAdmin)
    const goal = isGoal(direction, keeper)
    playAudio(goal ? 'win' : 'shatter')
    const nextShots = [...shotsRef.current, { direction, keeper, goal }]
    shotsRef.current = nextShots
    setShots(nextShots)
    const nextScore = nextShots.filter(shot => shot.goal).length
    setScore(nextScore)
    const shotNumber = nextShots.length
    setMessage(goal
      ? `GOL! Tendangan ${shotNumber} mengarah ke ${DIRECTIONS[direction].toLowerCase()}.`
      : `DITAHAN! Kiper membaca arah ${DIRECTIONS[direction].toLowerCase()}.`)

    if (shotNumber < MAX_SHOTS) return

    const rawWin = futsalPayout(bet, nextScore, activeRtp, activeQaMultiplier)
    const win = isAdmin ? rawWin : capPayoutToBet(rawWin, bet)
    playAudio(win > 0 ? 'win' : 'lose')
    setLastWin(win)
    setPhase('complete')
    phaseRef.current = 'complete'
    recordGame({ bet, payout: win, summary: `${nextScore}/${MAX_SHOTS} gol`, outcome: win > 0 ? 'win' : 'loss' })
    if (win > 0) {
      setBalance(previous => previous + win)
      setMessage(`Pertandingan selesai · ${nextScore}/${MAX_SHOTS} gol · hadiah ${money(win)}.`)
    } else {
      setMessage(`Pertandingan selesai · ${nextScore}/${MAX_SHOTS} gol · belum mendapat hadiah.`)
    }
    onGameLog(`Futsal Penalty Rush: ${nextScore}/${MAX_SHOTS} gol, hadiah ${money(win)}.`)
  }

  const adjustBet = (amount: number) => setBet(current => Math.max(500, Math.min(MAX_GAME_BET, current + amount)))
  const lastShot = shots[shots.length - 1]

  useEffect(() => {
    if (phase !== 'playing' || !autoSpin) return
    const timer = window.setTimeout(() => shoot(Math.floor(Math.random() * DIRECTIONS.length)), 620)
    return () => window.clearTimeout(timer)
  }, [phase, shots, autoSpin])

  useEffect(() => {
    if (phase !== 'complete' || !autoSpin) return
    const timer = window.setTimeout(() => begin(), 850)
    return () => window.clearTimeout(timer)
  }, [phase, autoSpin, balance, bet])

  return <section className="futsal-engine" style={{ '--futsal-accent': '#8fe6c6' } as CSSProperties}>
    <header className="futsal-heading">
      <div><span className="futsal-eyebrow">ARCADE · OLAHRAGA · KREDIT GAME</span><h2>FUTSAL PENALTY RUSH</h2><p>Lima tendangan. Pilih sudut dan coba cetak gol melewati kiper.</p></div>
      <div className="futsal-heading-actions"><GameAudioControl enabled={audioEnabled} error={audioError} toggle={toggleAudio}/><div className="futsal-wallet"><Wallet size={16}/><small>SALDO GAME</small><b>{money(balance)}</b></div></div>
    </header>

    <div className={`futsal-arena ${lastShot ? lastShot.goal ? 'goal' : 'saved' : ''}`}>
      <div className="arena-scoreboard"><span>PLAYER</span><b>{score} <small>/ {MAX_SHOTS}</small></b><span>{shots.length < MAX_SHOTS ? `TENDANGAN ${shots.length + 1}` : 'FULL TIME'}</span></div>
      <div className="futsal-goal">
        <div className="goal-net"/>
        <div className={`futsal-keeper ${lastShot ? `keeper-${lastShot.keeper}` : 'keeper-center'} ${lastShot ? 'keeper-dive' : ''}`} aria-label="Kiper">🧤</div>
        {lastShot&&<div key={shots.length} className={`futsal-ball ball-${lastShot.direction} ${lastShot.goal?'ball-goal':'ball-saved'}`}>⚽</div>}
        <span className={`shot-result ${lastShot ? lastShot.goal?'scored':'blocked' : ''}`}>{lastShot ? lastShot.goal ? 'GOOOL!' : 'SAVE!' : 'TENTUKAN ARAH'}</span>
      </div>
      <div className="futsal-pitch-lines"><i/><i/><i/></div>
      <div className="shot-tracker" aria-label="Hasil tendangan">
        {Array.from({ length: MAX_SHOTS }, (_, index) => {
          const shot = shots[index]
          return <span key={index} className={shot ? shot.goal ? 'scored' : 'missed' : ''}>{shot ? shot.goal ? 'G' : '×' : index + 1}</span>
        })}
      </div>
    </div>

    <div className={`futsal-message ${phase === 'complete' ? lastWin ? 'win' : 'loss' : ''}`} role="status">{message}</div>
    {phase === 'complete' && <div className="futsal-summary"><Trophy size={15}/><span>HADIAH GAME</span><b>{money(lastWin)}</b></div>}

    <div className="futsal-controls">
      <div className="futsal-bet">
        <small>TARUHAN</small>
        <div><button type="button" aria-label="Kurangi taruhan" disabled={phase === 'playing'||bet<=500} onClick={()=>adjustBet(-500)}>−</button><b>{money(bet)}</b><button type="button" aria-label="Tambah taruhan" disabled={phase === 'playing'||bet>=MAX_GAME_BET} onClick={()=>adjustBet(5000)}>+</button>{bet<MAX_GAME_BET&&<button type="button" className="bet-max" disabled={phase==='playing'} onClick={()=>setBet(MAX_GAME_BET)}>MAX</button>}</div>
      </div>
      {phase === 'playing'
        ? <div className="futsal-shoot-controls">{DIRECTIONS.map((direction,index)=><button type="button" key={direction} onClick={()=>shoot(index)}><Goal size={15}/>{direction}</button>)}</div>
        : <button className="futsal-start" type="button" onClick={begin}>{phase === 'complete' ? <><RotateCcw size={15}/> MAIN LAGI</> : 'MULAI PERTANDINGAN'}</button>}
      <button className={`futsal-auto ${autoSpin?'active':''}`} type="button" onClick={()=>{const next=!autoSpin;setAutoSpin(next);if(next&&phase==='ready')begin()}}>{autoSpin?'HENTIKAN AUTO':'AUTO SPIN'}</button>
    </div>
    <div className="futsal-footnote">{isAdmin ? `Pengali admin x${activeQaMultiplier} · ` : ''}RTP pemain {activeRtp}% · Hadiah maks x5 taruhan · Taruhan maks {money(MAX_GAME_BET)} · Demo lokal.</div>
    <GameHistory title="FUTSAL" entries={history} storageError={storageError} resultCounts={resultCounts}/>
  </section>
}
