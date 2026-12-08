import { memo } from 'react'
import type { CallSummary } from '../../lib/voiceActivity'
import { useMusicBotStore } from '../../stores/useMusicBotStore'
import { BatMascot } from '../icons/EchoLogo'

interface CallStripProps {
  summary: CallSummary
  /** A própria pessoa já está conectada nessa chamada */
  isInCall: boolean
  onJoin: (channelId: string) => void
}

/** Pílula no topo do chat de texto com a chamada em andamento. Quem está nela e o que fazem aparece ao passar o mouse. */
export const CallStrip = memo(function CallStrip({ summary, isInCall, onJoin }: CallStripProps) {
  const musicTitle = useMusicBotStore((s) => (isInCall && s.state?.status === 'playing' ? s.state.current?.title ?? null : null))
  const names = summary.people.map((person) => person.displayName).filter(Boolean).join(', ')
  const detail = summary.activityText ?? (musicTitle ? `Tocando: ${musicTitle}` : null)

  return (
    <div className="call-pill" role="region" aria-label="Chamada em andamento" title={[names, detail].filter(Boolean).join(' · ') || undefined}>
      <BatMascot size={24} awake face="#FF6B52" ear="#1B1524" />
      <b>{summary.people.length} na call em {summary.channelName}</b>
      <button type="button" onClick={() => onJoin(summary.channelId)}>
        {isInCall ? 'Abrir' : 'Entrar'}
      </button>
    </div>
  )
})
