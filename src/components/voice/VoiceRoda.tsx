import { useRef, useState, type CSSProperties, type ReactNode } from 'react'
import type { VoiceParticipant } from '../../lib/useVoiceChannel'
import { arrangeRoda, rodaPosition, RODA_SEATS } from '../../lib/rodaSeats'
import { avatarColor } from '../../views/friends/avatarColor'
import { HeadsetBat } from '../icons/EchoLogo'
import { HeadphonesOffIcon, MicOffIcon, PlayIcon } from '../icons'
import { StillAvatarImage } from './StillAvatarImage'

interface VoiceRodaProps {
  /** Pessoas na sala (sem o bot de música) */
  people: VoiceParticipant[]
  myId: string
  /** Clique na pessoa: assistir à tela dela ou ajustar o volume */
  onSelect: (person: VoiceParticipant) => void
  onWatch: (userId: string) => void
  nameStyle: (userId: string) => CSSProperties | undefined
  /** O vídeo da câmera de quem está com ela ligada */
  renderCamera: (person: VoiceParticipant) => ReactNode
  /** Cartão do bot de música, quando ele está na sala */
  bot?: ReactNode
}

const isSharing = (p: VoiceParticipant) => Boolean(p.isScreenSharing || (p.screenStream && p.screenStream.getVideoTracks().length > 0))

const hasCamera = (p: VoiceParticipant) => Boolean(p.isCameraOn && p.cameraStream)

function speakingCaption(people: VoiceParticipant[]): string {
  const talking = people.filter((p) => p.isSpeaking)
  if (talking.length === 1) return `${talking[0].displayName} está falando`
  if (talking.length === 2) return `${talking[0].displayName} e ${talking[1].displayName} estão falando`
  if (talking.length > 2) return `${talking.length} pessoas falando`
  return `${people.length} na call`
}

/**
 * A sala de voz em roda: a galera em volta do morcego de fone. Cabem 8 na roda; com mais gente, o resto fica
 * na plateia embaixo e quem fala sobe para a roda. A câmera aparece dentro do círculo da própria pessoa (e abre
 * inteira no botão de ampliar). Fora o vídeo, tudo é desenho parado: nada aqui anima sem parar.
 */
export function VoiceRoda({ people, myId, onSelect, onWatch, nameStyle, renderCamera, bot }: VoiceRodaProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const ringRef = useRef<string[]>([])
  const lastSpokeRef = useRef(new Map<string, number>())
  const turnRef = useRef(0)

  const speaking = new Set(people.filter((p) => p.isSpeaking).map((p) => p.userId))
  turnRef.current += 1
  speaking.forEach((id) => lastSpokeRef.current.set(id, turnRef.current))
  ringRef.current = arrangeRoda(
    ringRef.current, people.map((p) => p.userId), speaking, lastSpokeRef.current, RODA_SEATS,
    new Set(people.filter(hasCamera).map((p) => p.userId))
  )

  const byId = new Map(people.map((p) => [p.userId, p]))
  const ring = ringRef.current.map((id) => byId.get(id)!)
  const rest = people.filter((p) => !ringRef.current.includes(p.userId))

  // Se a pessoa desligar a câmera ou sair, o vídeo ampliado fecha sozinho
  const expanded = people.find((p) => p.userId === expandedId && hasCamera(p))

  const seat = (p: VoiceParticipant, style?: CSSProperties) => {
    const camera = hasCamera(p)
    const sharer = isSharing(p)
    const me = p.userId === myId
    const note = p.isSpeaking ? 'falando' : p.isDeafened ? 'sem áudio' : p.isMuted ? 'no mudo' : 'ouvindo'
    return (
      <div
        key={p.userId}
        className={`roda-seat${p.isSpeaking ? ' speaking' : ''}${p.isMuted ? ' is-muted' : ''}${sharer ? ' has-live-screen' : ''}${camera ? ' has-camera' : ''}`}
        style={style}
        onClick={() => onSelect(p)}
        title={sharer ? `Clique para assistir a tela de ${p.displayName}` : me ? p.displayName : `Ajustar volume de ${p.displayName}`}
      >
        <span className="roda-face">
          <span className="roda-photo" style={camera || p.avatarUrl ? undefined : { background: avatarColor(p.displayName) }}>
            {camera && p.userId !== expandedId
              ? renderCamera(p)
              : p.avatarUrl
              ? <StillAvatarImage src={p.avatarUrl} alt={p.displayName} maxSize={192} />
              : <span aria-hidden="true">{p.displayName.slice(0, 1).toUpperCase()}</span>}
          </span>
          {camera && (
            <button
              type="button"
              className="roda-expand"
              onClick={(e) => { e.stopPropagation(); setExpandedId(p.userId) }}
              title={`Ampliar a câmera de ${me ? 'você' : p.displayName}`}
              aria-label={`Ampliar a câmera de ${me ? 'você' : p.displayName}`}
            >
              ⤢
            </button>
          )}
          {(p.isDeafened || p.isMuted) && (
            <span
              className="roda-badge"
              role="img"
              aria-label={p.isDeafened ? `${p.displayName} está sem áudio (ensurdecido)` : `${p.displayName} está com o microfone desligado`}
            >
              {p.isDeafened ? <HeadphonesOffIcon style={{ width: 13, height: 13 }} /> : <MicOffIcon style={{ width: 13, height: 13 }} />}
            </span>
          )}
        </span>
        <span className="roda-name" style={nameStyle(p.userId)}>{p.displayName}{me ? ' (Você)' : ''}</span>
        {sharer ? (
          <button
            type="button"
            className="roda-watch"
            onClick={(e) => { e.stopPropagation(); onWatch(p.userId) }}
            title={`Assistir transmissão de ${p.displayName}`}
          >
            <PlayIcon style={{ width: 10, height: 10 }} /> Assistir ao vivo
          </button>
        ) : (
          <span className="roda-note">{note}</span>
        )}
      </div>
    )
  }

  return (
    <div className={`roda${rest.length > 0 ? ' has-rest' : ''}`}>
      <div className="roda-stage">
        <div className="roda-circle" aria-hidden="true" />
        <div className="roda-center">
          <span className="roda-disc"><HeadsetBat accent="#A78BFA" size={150} /></span>
          <span className="roda-caption">{speakingCaption(people)}</span>
        </div>
        {ring.map((p, index) => seat(p, rodaPosition(index, ring.length)))}
        {bot && <div className="roda-bot">{bot}</div>}
        {expanded && (
          <div className="roda-expanded">
            {renderCamera(expanded)}
            <span>{expanded.displayName}{expanded.userId === myId ? ' (Você)' : ''}</span>
            <button type="button" onClick={() => setExpandedId(null)}>Voltar para a roda</button>
          </div>
        )}
      </div>
      {rest.length > 0 && (
        <div className="roda-rest" role="group" aria-label={`Mais ${rest.length} na call`}>
          {rest.map((p) => seat(p))}
        </div>
      )}
    </div>
  )
}
