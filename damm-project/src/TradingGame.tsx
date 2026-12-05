import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { ChartCandlestick, Wallet } from 'lucide-react'
import { clampGameBet, MAX_GAME_BET } from './betLimits.js'
import { crashMultiplier, effectiveQaMultiplier, isCashoutAvailable, risingMultiplier } from './arcadeMath.js'
import { capPayoutToBet, playerRtp } from './gameEconomy.js'
import { useGameAudio } from './useGameAudio'
import GameAudioControl from './GameAudioControl'
import GameHistory from './GameHistory'
import { useGameHistory } from './useGameHistory'
import { MAX_CANDLE_COUNT, makeCandle, TRADING_GAME_ID } from './tradingMath.js'
import type { Candle } from './tradingMath.js'
import './ArcadeGame.css'
import './TradingGame.css'

type Props = {
  balance: number
  setBalance: (balance: number | ((previous: number) => number)) => void
  forceMode: string
  qa: { multiplier: number; simulatedRtp: number }
  isAdmin: boolean
  onGameLog: (message: string) => void
}

const money = (amount: number) => `Rp ${Math.max(0, Math.round(amount)).toLocaleString('id-ID')}`
const AUTO_CASHOUTS = [0, 1.25, 1.5, 2, 3, 5]

function initialCandles(): Candle[] {
  const candles: Candle[] = []
  let price = 100
  for (let index = 0; index < MAX_CANDLE_COUNT; index++) {
    const candle = makeCandle(price, 0.35 + (index % 7) * 0.05)
    candles.push(candle)
    price = candle.close
  }
  return candles
}

export function isTradingGameId(gameId: number): gameId is typeof TRADING_GAME_ID {
  return gameId === TRADING_GAME_ID
}

export default function TradingGame({ balance, setBalance, forceMode, qa, isAdmin, onGameLog }: Props) {
  const { history, recordGame, storageError, resultCounts } = useGameHistory(TRADING_GAME_ID)
  const { enabled, error, toggle, play } = useGameAudio(TRADING_GAME_ID)
  const [candles, setCandles] = useState(initialCandles)
  const [bet, setBet] = useState(1000)
  const [autoCashout, setAutoCashout] = useState(2)
  const [multiplier, setMultiplier] = useState(1)
  const [phase, setPhase] = useState<'idle' | 'running' | 'bust'>('idle')
  const [autoSpin, setAutoSpin] = useState(false)
  const [lastWin, setLastWin] = useState(0)
  const [message, setMessage] = useState('Atur taruhan lalu mulai simulasi candle.')
  const frameRef = useRef<number | null>(null)
  const autoSpinRef = useRef(false)
  const phaseRef = useRef<'idle' | 'running' | 'bust'>('idle')
  const multiplierRef = useRef(1)
  const candlesRef = useRef(candles)
  const lastPriceRef = useRef(candles[candles.length - 1]?.close ?? 100)
  const lastPayoutRef = useRef(0)
  const cashoutMultiplierRef = useRef(0)
  const cashedOutRef = useRef(false)
  const activeQaMultiplier = effectiveQaMultiplier(qa.multiplier, isAdmin)
  const activeRtp = isAdmin ? qa.simulatedRtp : playerRtp(qa.simulatedRtp)
  const payout = (cashoutAt: number) => {
    const amount = Math.round(bet * cashoutAt * activeQaMultiplier)
    return isAdmin ? amount : capPayoutToBet(amount, bet)
  }
  const setRoundPhase = (next: 'idle' | 'running' | 'bust') => {
    phaseRef.current = next
    setPhase(next)
  }
  const cashOut = (cashoutAt = multiplierRef.current, automatic = false) => {
    if (phaseRef.current !== 'running' || cashedOutRef.current || !isCashoutAvailable(cashoutAt)) return
    const amount = payout(cashoutAt)
    cashedOutRef.current = true
    lastPayoutRef.current = amount
    cashoutMultiplierRef.current = cashoutAt
    setLastWin(amount)
    setBalance(previous => previous + amount)
    play('win')
    setMessage(`${automatic ? 'Auto-cashout' : 'Posisi diamankan'} di x${cashoutAt.toFixed(2)} · ${money(amount)}.`)
  }
  const begin = () => {
    if (phaseRef.current === 'running') return
    if (balance < bet) {
      setMessage(`Saldo game tidak cukup untuk taruhan ${money(bet)}.`)
      autoSpinRef.current = false
      setAutoSpin(false)
      return
    }
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current)
    frameRef.current = null
    setBalance(previous => Math.max(0, previous - bet))
    setRoundPhase('running')
    multiplierRef.current = 1
    setMultiplier(1)
    setLastWin(0)
    cashedOutRef.current = false
    lastPayoutRef.current = 0
    cashoutMultiplierRef.current = 0
    play('spin')
    setMessage('Pasar simulasi bergerak · amankan posisi sebelum candle berakhir.')
    onGameLog(`Candle Trading Rush: posisi dibuka dengan taruhan ${money(bet)}.`)
    const forced = isAdmin ? 'Normal' : forceMode
    const crashAt = forced === 'Force Win (QA)' ? 100 : forced === 'Force Lose (QA)' ? 1.01 : crashMultiplier(Math.random(), activeRtp)
    const startedAt = performance.now()
    let candleIndex = 0
    const animate = (now: number) => {
      if (phaseRef.current !== 'running') return
      const elapsedSeconds = (now - startedAt) / 1000
      const nextMultiplier = risingMultiplier(elapsedSeconds)
      multiplierRef.current = nextMultiplier
      setMultiplier(nextMultiplier)
      if (autoCashout > 0 && !cashedOutRef.current && nextMultiplier >= autoCashout && autoCashout < crashAt) {
        cashOut(autoCashout, true)
      }
      if (elapsedSeconds - candleIndex >= 0.45) {
        candleIndex = elapsedSeconds
        const candle = makeCandle(lastPriceRef.current, Math.random())
        lastPriceRef.current = candle.close
        const nextCandles = [...candlesRef.current, candle].slice(-MAX_CANDLE_COUNT)
        candlesRef.current = nextCandles
        setCandles(nextCandles)
      }
      if (nextMultiplier >= crashAt) {
        const finalMultiplier = Math.min(nextMultiplier, crashAt)
        multiplierRef.current = finalMultiplier
        setMultiplier(finalMultiplier)
        setRoundPhase('bust')
        const finalPayout = cashedOutRef.current ? lastPayoutRef.current : 0
        recordGame({
          bet,
          payout: finalPayout,
          summary: `Candle berakhir di x${finalMultiplier.toFixed(2)}${cashedOutRef.current ? ` · posisi diamankan x${cashoutMultiplierRef.current.toFixed(2)}` : ''}`,
          outcome: finalPayout > 0 ? 'win' : 'loss',
        })
        play(finalPayout > 0 ? 'win' : 'lose')
        setMessage(cashedOutRef.current ? `Candle berakhir di x${finalMultiplier.toFixed(2)}. Posisi sudah diamankan.` : `Candle berbalik di x${finalMultiplier.toFixed(2)}. Posisi tidak sempat diamankan.`)
        onGameLog(`Candle Trading Rush: ronde berakhir x${finalMultiplier.toFixed(2)}.`)
        return
      }
      frameRef.current = requestAnimationFrame(animate)
    }
    frameRef.current = requestAnimationFrame(animate)
  }

  useEffect(() => {
    if (phase !== 'bust' || !autoSpin) return
    const timer = window.setTimeout(() => {
      if (autoSpinRef.current) begin()
    }, 850)
    return () => window.clearTimeout(timer)
  }, [phase, autoSpin])

  useEffect(() => () => {
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current)
    autoSpinRef.current = false
  }, [])

  const minPrice = Math.min(...candles.map(candle => candle.low))
  const maxPrice = Math.max(...candles.map(candle => candle.high))
  const priceRange = Math.max(0.01, maxPrice - minPrice)
  const chartY = (price: number) => 440 - (price - minPrice) / priceRange * 365
  const candleWidth = 1000 / candles.length
  const active = phase === 'running'
  const cashoutAmount = payout(multiplier)

  return <section className="arcade-engine trading-engine" style={{ '--arcade-accent': '#65e6b2' } as CSSProperties}>
    <header className="arcade-heading">
      <div><span className="arcade-eyebrow"><span/> ARCADE TRADING · SIMULASI LOKAL</span><h2>CANDLE TRADING RUSH</h2><p>Candlestick sintetis dan pengali cashout progresif; bukan harga pasar nyata.</p></div>
      <div className="arcade-heading-actions"><GameAudioControl enabled={enabled} error={error} toggle={toggle}/><div className="arcade-wallet"><Wallet size={16}/><small>SALDO</small><b>{money(balance)}</b></div></div>
    </header>

    <div className={`arcade-scene trading-scene ${active ? 'is-running' : ''} ${phase === 'bust' ? 'is-finished' : ''}`}>
      <svg className="trading-candle-chart" viewBox="0 0 1000 500" preserveAspectRatio="none" role="img" aria-label="Grafik candlestick simulasi">
        <defs>
          <linearGradient id="trading-chart-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#65e6b2" stopOpacity=".22"/><stop offset="1" stopColor="#65e6b2" stopOpacity="0"/></linearGradient>
        </defs>
        {[110, 200, 290, 380].map(y => <line key={y} x1="0" x2="1000" y1={y} y2={y} className="trading-grid-line"/>)}
        {candles.map((candle, index) => {
          const x = (index + 0.5) * candleWidth
          const yOpen = chartY(candle.open)
          const yClose = chartY(candle.close)
          const yHigh = chartY(candle.high)
          const yLow = chartY(candle.low)
          const rising = candle.close >= candle.open
          return <g key={`${index}-${candle.close.toFixed(4)}`} className={rising ? 'candle-up' : 'candle-down'}>
            <line x1={x} x2={x} y1={yHigh} y2={yLow} className="candle-wick"/>
            <rect x={x - candleWidth * .28} y={Math.min(yOpen, yClose)} width={candleWidth * .56} height={Math.max(3, Math.abs(yOpen - yClose))} rx="2" className="candle-body"/>
          </g>
        })}
        <polyline points={candles.map((candle, index) => `${(index + .5) * candleWidth},${chartY(candle.close)}`).join(' ')} className="trading-close-line"/>
      </svg>
      <div className="arcade-multiplier trading-multiplier"><small>{active ? 'PENGALI SAAT INI' : phase === 'bust' ? 'RONDE BERAKHIR' : 'PENGALI'}</small><strong className={phase === 'bust' ? 'busted' : ''}>x{multiplier.toFixed(2)}</strong></div>
      <span className="trading-price-tag">SIMULASI {lastPriceRef.current.toFixed(2)}</span>
      <span className="arcade-scene-label">CANDLE CHART · TICK 450 MS</span>
    </div>

    <div className={`arcade-message ${phase === 'bust' ? 'loss' : lastWin > 0 ? 'win' : ''}`} role="status">{message}</div>
    {lastWin > 0 && <div className="arcade-last-win">HADIAH GAME <b>{money(lastWin)}</b></div>}

    <div className="trading-controls">
      <label className="bet-slot-field"><small>TARUHAN · MAKS {money(MAX_GAME_BET)}</small><input type="number" min="500" max={MAX_GAME_BET} step="500" value={bet} disabled={active} onChange={event => setBet(clampGameBet(Number(event.target.value)||500))}/></label>
      <label className="bet-slot-field"><small>AUTO-CASHOUT</small><select value={autoCashout} disabled={active} onChange={event => setAutoCashout(Number(event.target.value))}>{AUTO_CASHOUTS.map(value => <option value={value} key={value}>{value === 0 ? 'Manual' : `Otomatis x${value.toFixed(2)}`}</option>)}</select></label>
      <div className="trading-actions">
        {active
          ? <button className="arcade-primary collect" type="button" disabled={!isCashoutAvailable(multiplier)} onClick={() => cashOut()}>{cashedOutRef.current ? 'POSISI DIAMANKAN' : `AMANKAN ${money(cashoutAmount)}`}</button>
          : <button className="arcade-primary" type="button" onClick={begin}>{phase === 'idle' ? 'MULAI TRADING' : 'TRADING LAGI'}</button>}
        <button className={`arcade-auto ${autoSpin ? 'active' : ''}`} type="button" onClick={() => { const next = !autoSpin; autoSpinRef.current = next; setAutoSpin(next); if (next && !active && phase !== 'bust') begin() }}>{autoSpin ? 'HENTIKAN AUTO' : 'AUTO SPIN'}</button>
        <span>RTP pemain maks {activeRtp}% · hadiah maks x5 taruhan</span>
      </div>
    </div>
    <p className="arcade-disclaimer">Candle, pengali, taruhan, dan hadiah hanya simulasi lokal; tidak terhubung ke bursa.</p>
    <GameHistory title="Candle Trading Rush" entries={history} storageError={storageError} resultCounts={resultCounts}/>
  </section>
}
