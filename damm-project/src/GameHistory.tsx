import { useState } from 'react'
import { History, X } from 'lucide-react'
import type { GameHistoryEntry, GameResultCounts } from './gameHistoryStore.js'
import './GameHistory.css'

type Props = {
  title: string
  entries: GameHistoryEntry[]
  storageError: boolean
  resultCounts: GameResultCounts
}

const money = (amount: number) => `Rp ${Math.max(0, Math.round(amount)).toLocaleString('id-ID')}`

export default function GameHistory({ title, entries, storageError, resultCounts }: Props) {
  const [open, setOpen] = useState(false)
  return <section className="game-history-panel">
    <button className="game-history-toggle" type="button" aria-label={`${open?'Tutup':'Buka'} riwayat ${title}`} aria-expanded={open} aria-controls={`history-${title.replace(/\W+/g,'-').toLowerCase()}`} onClick={()=>setOpen(current=>!current)}>
      <History size={17}/><span className="game-history-badge">{entries.length}</span>
    </button>
    {open&&<div className="game-history-popover" id={`history-${title.replace(/\W+/g,'-').toLowerCase()}`}>
      <header><div><b>RIWAYAT {title}</b><small>{entries.length} ronde tersimpan · Total menang {resultCounts.wins} · kalah {resultCounts.losses}{resultCounts.pushes?` · seri ${resultCounts.pushes}`:''}</small></div><button className="game-history-close" type="button" aria-label="Tutup riwayat" onClick={()=>setOpen(false)}><X size={14}/></button></header>
      {storageError && <p className="game-history-warning">Penyimpanan browser tidak tersedia; riwayat sesi ini mungkin tidak tersimpan.</p>}
      {entries.length === 0
        ? <div className="game-history-empty">Belum ada riwayat taruhan.</div>
        : <div className="game-history-list">{entries.map(entry=><article className={`game-history-row ${entry.outcome}`} key={entry.id}>
          <div className="game-history-result"><b>{entry.outcome === 'win' ? 'MENANG' : entry.outcome === 'push' ? 'BALIK MODAL' : 'KALAH'}</b><span>{entry.summary}</span></div>
          <div className="game-history-amounts"><small>{entry.bet ? `Taruhan ${money(entry.bet)}` : 'Putaran gratis'}</small><b>{entry.payout ? `Hadiah ${money(entry.payout)}` : 'Tanpa hadiah'}</b></div>
          <time>{entry.time}</time>
        </article>)}</div>}
    </div>}
  </section>
}
