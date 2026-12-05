import { useState } from 'react'
import { Crown, Fish, Play, RotateCcw, Shield, Sparkles, Wallet } from 'lucide-react'
import type { CollectionKind } from './collectionCatalog'
import { getCollectionGame } from './collectionCatalog'
import { collectionPayout, randomIndex } from './collectionMath.js'
import { shouldForceLossForGame } from './gameHistoryStore.js'
import { playerRtp } from './gameEconomy.js'
import GameAudioControl from './GameAudioControl'
import GameHistory from './GameHistory'
import { useGameAudio } from './useGameAudio'
import { useGameHistory } from './useGameHistory'
import { MAX_GAME_BET } from './betLimits.js'
import './CollectionGame.css'

type Props = {
  gameId: number
  balance: number
  setBalance: (balance: number | ((previous: number) => number)) => void
  forceMode: string
  qa: { multiplier: number; simulatedRtp: number }
  isAdmin: boolean
  onGameLog: (message: string) => void
}

type Result = { headline: string; detail: string; payout: number; won: boolean }
const money = (amount: number) => `Rp ${Math.max(0, Math.round(amount)).toLocaleString('id-ID')}`
const CARD_CHOICES = ['Hit', 'Stand']
const RACE_CHOICES = ['Aurora', 'Comet', 'Nova', 'Blaze']
const FOOTBALL_CHOICES = ['Tuan rumah', 'Seri', 'Tandang']

function getChoices(gameId: number, kind: CollectionKind) {
  if (kind === 'cards') {
    if (gameId === 27) return CARD_CHOICES
    if (gameId === 28) return ['Player', 'Banker', 'Seri']
    if (gameId === 30) return ['Tinggi', 'Rendah']
    if (gameId === 31) return ['Merah', 'Hitam']
    return ['Pair', 'Three of a kind', 'Straight', 'Flush']
  }
  if (kind === 'running') return RACE_CHOICES
  if (kind === 'crypto') return ['Naik', 'Turun']
  if (kind === 'football') return FOOTBALL_CHOICES
  if (kind === 'lottery') return gameId === 55 ? ['Ganjil', 'Genap'] : []
  if (kind === 'oriental') {
    if (gameId === 62) return ['Naga', 'Giok', 'Phoenix']
    if (gameId === 63) return ['Lampion', 'Naga', 'Koin']
    if (gameId === 64) return ['Lotus', 'Merak', 'Bulan']
    if (gameId === 65) return ['Pagoda', 'Emas', 'Bambu']
    return ['Kelinci', 'Bulan', 'Persik']
  }
  return []
}

export function isCollectionGameId(gameId: number): boolean {
  return gameId >= 27 && gameId <= 66
}

export default function CollectionGame({ gameId, balance, setBalance, forceMode, qa, isAdmin, onGameLog }: Props) {
  const { history, recordGame, storageError, resultCounts } = useGameHistory(gameId)
  const { enabled: audioEnabled, error: audioError, toggle: toggleAudio, play: playAudio } = useGameAudio(gameId)
  const game = getCollectionGame(gameId)
  const [bet, setBet] = useState(1000)
  const [choice, setChoice] = useState('')
  const [lotteryNumber, setLotteryNumber] = useState('')
  const [result, setResult] = useState<Result | null>(null)
  const [fishing, setFishing] = useState<{ casts: number; totalMultiplier: number; bet: number } | null>(null)
  const [fishCaught, setFishCaught] = useState<string[]>([])
  const [chart, setChart] = useState<number[]>([])
  const [busy, setBusy] = useState(false)

  if (!game) return <div className="collection-game"><p>Game tidak ditemukan.</p></div>
  const choices = getChoices(gameId, game.kind)
  const balanceLossPending = !isAdmin && forceMode === 'Normal' && shouldForceLossForGame(gameId, resultCounts)
  const payoutRtp = isAdmin ? qa.simulatedRtp : playerRtp(qa.simulatedRtp)
  const activeChoice = choice || choices[0] || ''
  const canPlay = !busy && !fishing && bet > 0 && bet <= balance && (choices.length === 0 || Boolean(activeChoice)) &&
    (game.kind !== 'lottery' || gameId === 55 || /^\d+$/.test(lotteryNumber) && lotteryNumber.length === (gameId === 52 ? 2 : gameId === 53 ? 3 : 4))

  const settle = (wager: number, won: boolean, multiplier: number, headline: string, detail: string, cap = 25) => {
    const balancedLoss = won && balanceLossPending
    const payout = collectionPayout(wager, won && !balancedLoss, multiplier, payoutRtp, game.defaultRtp, cap)
    const resultHeadline = balancedLoss ? `${headline} · KALAH PENYEIMBANG` : headline
    const resultDetail = balancedLoss ? `${detail} Kekalahan penyeimbang diterapkan karena kemenangan sebelumnya lebih banyak.` : detail
    playAudio(payout > 0 ? 'win' : 'lose')
    if (payout) {
      setBalance(previous => previous + payout)
    }
    recordGame({ bet: wager, payout, summary: resultHeadline, outcome: payout > 0 ? 'win' : 'loss' })
    const next = { headline: resultHeadline, detail: resultDetail, payout, won: payout > 0 }
    setResult(next)
    onGameLog(`${game.title}: ${resultHeadline}; taruhan ${money(wager)}, hasil ${money(payout)}.`)
  }

  const startRound = () => {
    if (!canPlay) return
    setBusy(true)
    setBalance(previous => Math.max(0, previous - bet))
    playAudio('spin')
    setResult(null)
    setChart([])

    if (game.kind === 'fishing') {
      setFishCaught([])
      setFishing({ casts: 0, totalMultiplier: 0, bet })
      setBusy(false)
      return
    }

    const winOverride = isAdmin && forceMode === 'Force Win (QA)'
    const loseOverride = isAdmin && forceMode === 'Force Lose (QA)'

    if (game.kind === 'crypto') {
      const points = [100]
      for (let i = 0; i < 8; i++) points.push(Math.max(60, points[points.length - 1] + Math.random() * 18 - 8))
      const finalPrice = points[points.length - 1]
      const wentUp = finalPrice > points[0]
      setChart(points)
      const won = winOverride || (!loseOverride && (activeChoice === 'Naik') === wentUp)
      settle(bet, won, 1.9, won ? `Grafik ${wentUp ? 'naik' : 'turun'} — prediksi tepat` : `Grafik ${wentUp ? 'naik' : 'turun'} — prediksi meleset`, `Simulasi lokal, bukan harga pasar. Nilai akhir: ${finalPrice.toFixed(1)}.`)
    } else if (game.kind === 'football') {
      const home = randomIndex(Math.random(), 5)
      const away = randomIndex(Math.random(), 5)
      const outcome = home === away ? 'Seri' : home > away ? 'Tuan rumah' : 'Tandang'
      const won = winOverride || (!loseOverride && activeChoice === outcome)
      settle(bet, won, 2.7, won ? 'Prediksi tepat!' : 'Prediksi belum tepat', `Skor fiksi: Jakarta ${home}–${away} Surabaya.`, 8)
    } else if (game.kind === 'running') {
      const winner = RACE_CHOICES[randomIndex(Math.random(), RACE_CHOICES.length)]
      const won = winOverride || (!loseOverride && activeChoice === winner)
      settle(bet, won, 3.4, won ? `${winner} menang!` : `${winner} finis lebih dulu`, 'Lomba ini dibuat acak sepenuhnya di perangkat.', 8)
    } else if (game.kind === 'lottery') {
      let drawn: string
      let won: boolean
      let payoutMultiplier = 9
      if (gameId === 55) {
        drawn = String(randomIndex(Math.random(), 10))
        const parity = Number(drawn) % 2 === 0 ? 'Genap' : 'Ganjil'
        won = winOverride || (!loseOverride && activeChoice === parity)
        payoutMultiplier = 1.85
      } else {
        const digits = gameId === 52 ? 2 : gameId === 53 ? 3 : 4
        drawn = String(randomIndex(Math.random(), 10 ** digits)).padStart(digits, '0')
        won = winOverride || (!loseOverride && lotteryNumber === drawn)
        payoutMultiplier = digits === 2 ? 18 : digits === 3 ? 22 : 25
      }
      settle(bet, won, payoutMultiplier, won ? `Nomor ${drawn} cocok!` : `Nomor keluar: ${drawn}`, 'Undian acak untuk hiburan; tidak terhubung ke undian resmi.', 25)
    } else if (game.kind === 'jackpot') {
      const roll = randomIndex(Math.random(), 1000)
      const tier = roll < 10 ? { name: 'JACKPOT UTAMA', multiplier: 25 } : roll < 70 ? { name: 'JACKPOT MINI', multiplier: 5 } : roll < 270 ? { name: 'HADIAH KECIL', multiplier: 1.5 } : null
      const won = winOverride || (!loseOverride && Boolean(tier))
      const resultTier = winOverride ? { name: 'JACKPOT UTAMA · QA', multiplier: 25 } : loseOverride ? null : tier
      settle(bet, won, resultTier?.multiplier ?? 0, resultTier?.name ?? 'Belum kena jackpot', 'Hadiah jackpot berupa kredit game lokal dan tidak progresif.', 25)
    } else if (game.kind === 'oriental') {
      const symbols = getChoices(gameId, game.kind)
      const drawn = symbols[randomIndex(Math.random(), symbols.length)]
      const won = winOverride || (!loseOverride && activeChoice === drawn)
      settle(bet, won, 2.8, won ? `Simbol cocok: ${drawn}` : `Simbol keluar: ${drawn}`, 'Permainan simbol dan hadiah hanya simulasi lokal.', 8)
    } else if (gameId === 27) {
      const playerScore = 12 + randomIndex(Math.random(), 10)
      const dealerScore = 17 + randomIndex(Math.random(), 5)
      const finalScore = activeChoice === 'Hit' ? playerScore + 2 + randomIndex(Math.random(), 10) : playerScore
      const won = winOverride || (!loseOverride && finalScore <= 21 && (finalScore > dealerScore || dealerScore > 21))
      settle(bet, won, 2, `Skor kamu ${finalScore} · dealer ${dealerScore}`, activeChoice === 'Hit' && finalScore > 21 ? 'Bust! Nilai kartu melewati 21.' : 'Blackjack versi singkat dengan kartu simulasi.')
    } else {
      const cardValue = randomIndex(Math.random(), 13) + 1
      let outcome = ''
      let won = false
      let payoutMultiplier = 1.9
      if (gameId === 28) {
        const draw = Math.random()
        outcome = draw < 0.45 ? 'Player' : draw < 0.9 ? 'Banker' : 'Seri'
        won = activeChoice === outcome
        payoutMultiplier = outcome === 'Seri' ? 9 : 2
      } else if (gameId === 30) {
        outcome = cardValue >= 7 ? 'Tinggi' : 'Rendah'
        won = activeChoice === outcome
      } else if (gameId === 31) {
        outcome = Math.random() < 0.5 ? 'Merah' : 'Hitam'
        won = activeChoice === outcome
      } else {
        const hand = ['Pair', 'Three of a kind', 'Straight', 'Flush'][randomIndex(Math.random(), 4)]
        outcome = hand
        won = activeChoice === hand
        payoutMultiplier = 3.6
      }
      if (winOverride) won = true
      if (loseOverride) won = false
      settle(bet, won, payoutMultiplier, won ? `Tebakan tepat: ${outcome}` : `Hasil: ${outcome}`, gameId === 30 ? `Kartu bernilai ${cardValue}.` : 'Hasil dibangkitkan secara acak di simulator.', 10)
    }
    setBusy(false)
  }

  const castLine = () => {
    if (!fishing) return
    const catchRoll = Math.random()
    const fishName = catchRoll < 0.25 ? 'Kosong' : catchRoll < 0.65 ? 'Ikan kecil' : catchRoll < 0.9 ? 'Ikan karang' : 'Ikan langka'
    playAudio(fishName === 'Kosong' ? 'lose' : 'win')
    const value = fishName === 'Ikan kecil' ? 0.15 : fishName === 'Ikan karang' ? 0.3 : fishName === 'Ikan langka' ? 0.8 : 0
    const totalMultiplier = fishing.totalMultiplier + value
    const casts = fishing.casts + 1
    const caught = [...fishCaught, fishName]
    setFishCaught(caught)
    if (casts === 3) {
      setFishing(null)
      settle(fishing.bet, totalMultiplier > 0, totalMultiplier, totalMultiplier ? `Dapat ${caught.filter(item => item !== 'Kosong').length} tangkapan` : 'Belum ada tangkapan', `${caught.join(' · ')}. Nilai tangkapan ${totalMultiplier.toFixed(2)}x taruhan.`, 8)
    } else {
      setFishing({ ...fishing, casts, totalMultiplier })
    }
  }

  const setBetAmount = (value: number) => setBet(Math.max(100, Math.min(MAX_GAME_BET, Math.round(value / 100) * 100)))
  const lotteryDigits = gameId === 52 ? 2 : gameId === 53 ? 3 : 4

  return <section className={`collection-engine collection-${game.kind}`}>
    <header className="collection-heading">
      <div><div className="collection-eyebrow"><span/> GAME LOKAL · KREDIT GAME</div><h2>{game.title}</h2><p>{game.description}</p></div>
      <div className="collection-heading-actions"><GameAudioControl enabled={audioEnabled} error={audioError} toggle={toggleAudio}/><div className="collection-wallet"><Wallet size={16}/><small>SALDO</small><b>{money(balance)}</b></div></div>
    </header>
    <div className="collection-notice"><Shield size={14}/> Tidak ada uang sungguhan, pasar crypto, pertandingan, atau undian resmi.</div>
    <div className="collection-stage">
      {game.kind === 'crypto' && <div className="collection-chart" aria-label="Grafik harga simulasi"><div className="chart-caption">{game.short} · SIMULASI</div>{chart.length > 1 ? <svg viewBox="0 0 400 150" preserveAspectRatio="none"><polyline points={chart.map((point,index)=>`${index*50},${150-(point-60)*1.5}`).join(' ')} fill="none" stroke="#55edc4" strokeWidth="4" vectorEffect="non-scaling-stroke"/></svg> : <div className="chart-placeholder">Grafik bergerak setelah mulai</div>}</div>}
      {game.kind === 'football' && <div className="collection-match"><span>JAKARTA</span><strong>{result?.detail.match(/\d+–\d+/)?.[0] ?? '— : —'}</strong><span>SURABAYA</span></div>}
      {game.kind === 'running' && <div className="collection-runners">{RACE_CHOICES.map((runner,index)=><div className="collection-runner" key={runner}><span>{index+1}</span><b>{runner}</b><div><i style={{width:result?.headline.includes(runner)?'100%':`${40+index*9}%`}}/></div></div>)}</div>}
      {game.kind === 'cards' && <div className="collection-card-display"><span>♠</span><strong>{gameId === 27 ? result?.headline.match(/Skor kamu \d+/)?.[0] ?? '21' : result?.headline.replace('Tebakan tepat: ','') ?? 'DEAL'}</strong><span>♥</span></div>}
      {game.kind === 'fishing' && <div className="collection-fishing-scene"><Fish size={45}/><strong>{fishing ? `LEMPARAN ${fishing.casts + 1} / 3` : result?.headline ?? 'SIAP MEMANCING'}</strong><span>{fishCaught.join(' · ') || 'Laut simulasi, tangkapan acak'}</span></div>}
      {game.kind === 'jackpot' && <div className="collection-jackpot-scene"><Crown size={48}/><strong>{result?.headline ?? 'JACKPOT GAME'}</strong><span>Hadiah lokal · tidak progresif</span></div>}
      {game.kind === 'oriental' && <div className="collection-oriental-scene"><div><span>龍</span><span>福</span><span>玉</span></div><strong>{result?.headline ?? 'PILIH SIMBOL'}</strong></div>}
      {game.kind === 'lottery' && <div className="collection-lottery-number">{result?.headline.match(/(?:Nomor keluar: |Nomor )(\d+)/)?.[1] ?? '—'.repeat(gameId === 55 ? 1 : lotteryDigits)}</div>}
      {result && <div className={`collection-result ${result.won ? 'is-win' : 'is-loss'}`}><strong>{result.headline}</strong><span>{result.detail}</span><b>{result.won ? `MENANG ${money(result.payout)}` : 'COBA LAGI'}</b></div>}
    </div>
    <div className="collection-controls">
      <label className="collection-bet-label">TARUHAN <strong>{money(bet)}</strong></label>
      <div className="collection-bet-controls"><button onClick={()=>setBetAmount(bet/2)} disabled={Boolean(fishing)||busy}>½</button><input type="number" min="100" max={MAX_GAME_BET} step="100" value={bet} onChange={event=>setBetAmount(Number(event.target.value)||100)} disabled={Boolean(fishing)||busy} aria-label="Jumlah taruhan"/><button onClick={()=>setBetAmount(bet*2)} disabled={Boolean(fishing)||busy}>2×</button><button onClick={()=>setBetAmount(MAX_GAME_BET)} disabled={Boolean(fishing)||busy}>MAX</button></div>
      {choices.length>0&&<div className="collection-choices">{choices.map(option=><button key={option} className={activeChoice===option?'selected':''} onClick={()=>setChoice(option)} disabled={Boolean(fishing)||busy}>{option}</button>)}</div>}
      {game.kind === 'lottery' && gameId !== 55 && <label className="collection-number-entry">PILIH {lotteryDigits} DIGIT<input inputMode="numeric" maxLength={lotteryDigits} value={lotteryNumber} onChange={event=>setLotteryNumber(event.target.value.replace(/\D/g,'').slice(0,lotteryDigits))} placeholder={'0'.repeat(lotteryDigits)}/></label>}
      {fishing ? <button className="collection-play" onClick={castLine}><Fish size={16}/> LEMPAR PANCING · {3-fishing.casts} LAGI</button> : <button className="collection-play" onClick={startRound} disabled={!canPlay}><Play size={16}/> {busy?'MEMPROSES…':'MULAI · '+money(bet)}</button>}
      {result && <button className="collection-reset" onClick={()=>{setResult(null);setChart([])}}><RotateCcw size={13}/> Putaran baru</button>}
      <p className="collection-footnote"><Sparkles size={12}/> RTP pemain maksimal {payoutRtp}% · Hadiah maksimal x5 taruhan · Batas taruhan {money(MAX_GAME_BET)}.</p>
    </div>
    <GameHistory title={game.title} entries={history} storageError={storageError} resultCounts={resultCounts}/>
  </section>
}
