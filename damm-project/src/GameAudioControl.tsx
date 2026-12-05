import { Volume2, VolumeX } from 'lucide-react'
import './GameAudioControl.css'

type Props = {
  enabled: boolean
  error: string
  toggle: () => void
}

export default function GameAudioControl({ enabled, error, toggle }: Props) {
  return <div className="game-audio-control">
    <button type="button" className={enabled ? 'enabled' : ''} onClick={toggle} aria-pressed={enabled} aria-label={enabled ? 'Matikan musik dan efek suara' : 'Nyalakan musik dan efek suara'}>
      {enabled ? <Volume2 size={15}/> : <VolumeX size={15}/>}<span>{enabled ? 'AUDIO ON' : 'AUDIO OFF'}</span>
    </button>
    {error&&<small role="alert">{error}</small>}
  </div>
}
