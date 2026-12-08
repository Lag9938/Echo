import { HeadphonesIcon, HeadphonesOffIcon, MicIcon, MicOffIcon, PhoneOffIcon } from '../../components/icons'
import { BatMascot } from '../../components/icons/EchoLogo'
import { CallElapsed } from '../../components/voice/CallHeaderMeta'
import { StillAvatarImage } from '../../components/voice/StillAvatarImage'
import { useVoiceStore } from '../../stores/useVoiceStore'
import { avatarColor } from './avatarColor'

export interface HomeVoiceCall {
  channelName: string
  spaceName?: string
  onReturn: () => void
  onToggleMute: () => void
  onToggleDeafen: () => void
  onLeave: () => void
}

const MAX_AVATARS = 6

/**
 * A chamada em andamento no topo da tela inicial. Enquanto ele está à vista o painel flutuante some (App.tsx):
 * os dois mostrariam os mesmos botões.
 */
export function CallHero({ call }: { call: HomeVoiceCall }) {
  const participants = useVoiceStore((s) => s.participants)
  const isMuted = useVoiceStore((s) => s.isMuted)
  const isDeafened = useVoiceStore((s) => s.isDeafened)
  // Ninguém muda de lugar ao falar (só o contorno acende). Em sala cheia, quem está falando entra na frente.
  const shown = participants.length <= MAX_AVATARS
    ? participants
    : [...participants].sort((a, b) => Number(b.isSpeaking) - Number(a.isSpeaking)).slice(0, MAX_AVATARS)
  const extra = participants.length - shown.length

  return (
    <section className="sala-call" aria-label="Chamada de voz em andamento">
      <BatMascot className="sala-call-bat" size={190} />
      <div className="sala-call-titles">
        <span>Você está na call · <CallElapsed /></span>
        <strong title={call.channelName}>{call.channelName}</strong>
        {call.spaceName && <span>{call.spaceName}</span>}
      </div>
      <div className="sala-call-row">
        <div className="sala-call-people" aria-label={`${participants.length} pessoas na chamada`}>
          {shown.map((p) => (
            <span key={p.userId} className={`sala-call-avatar ${p.isSpeaking && !p.isMuted ? 'is-speaking' : ''}`} title={p.displayName} style={p.avatarUrl ? undefined : { background: avatarColor(p.displayName || '?') }}>
              {p.avatarUrl ? <StillAvatarImage src={p.avatarUrl} maxSize={88} /> : (p.displayName || '?').slice(0, 1).toUpperCase()}
            </span>
          ))}
          {extra > 0 && <span className="sala-call-avatar">+{extra}</span>}
        </div>
        <button type="button" className="sala-call-return" onClick={call.onReturn}>Voltar à chamada</button>
        <button
          type="button"
          className={`sala-call-btn ${isMuted ? 'is-off' : ''}`}
          onClick={call.onToggleMute}
          aria-label={isMuted ? 'Desmutar microfone' : 'Mutar microfone'}
          aria-pressed={isMuted}
          title={isMuted ? 'Desmutar microfone' : 'Mutar microfone'}
        >
          {isMuted ? <MicOffIcon style={{ width: 18, height: 18 }} /> : <MicIcon style={{ width: 18, height: 18 }} />}
        </button>
        <button
          type="button"
          className={`sala-call-btn ${isDeafened ? 'is-off' : ''}`}
          onClick={call.onToggleDeafen}
          aria-label={isDeafened ? 'Voltar a ouvir a chamada' : 'Parar de ouvir a chamada'}
          aria-pressed={isDeafened}
          title={isDeafened ? 'Voltar a ouvir' : 'Ensurdecer'}
        >
          {isDeafened ? <HeadphonesOffIcon style={{ width: 18, height: 18 }} /> : <HeadphonesIcon style={{ width: 18, height: 18 }} />}
        </button>
        <button type="button" className="sala-call-btn is-leave" onClick={call.onLeave} aria-label="Sair da chamada" title="Sair da chamada">
          <PhoneOffIcon style={{ width: 18, height: 18 }} />
        </button>
      </div>
    </section>
  )
}
