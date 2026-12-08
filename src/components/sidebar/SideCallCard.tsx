import { BatMascot } from '../icons/EchoLogo'
import { avatarColor } from '../../views/friends/avatarColor'

export interface SideCall {
  channelName: string
  people: Array<{ userId: string; displayName: string; avatarUrl?: string | null }>
  /** A própria pessoa já está conectada nessa chamada */
  isInCall: boolean
  detail?: string | null
  onJoin: () => void
}

const MAX_AVATARS = 5

/** A chamada em andamento no topo da coluna direita do chat */
export function SideCallCard({ call }: { call: SideCall }) {
  const shown = call.people.slice(0, MAX_AVATARS)
  const extra = call.people.length - shown.length

  return (
    <section className="side-call" aria-label="Chamada em andamento">
      <BatMascot className="side-call-bat" size={76} />
      <div className="side-call-titles">
        <span>{call.isInCall ? 'Você está na call' : 'Call rolando'}</span>
        <strong title={call.channelName}>{call.channelName}</strong>
        {call.detail && <span title={call.detail}>{call.detail}</span>}
      </div>
      <div className="side-call-people" aria-label={`${call.people.length} ${call.people.length === 1 ? 'pessoa' : 'pessoas'} na call`}>
        {shown.map((p) => (
          <span key={p.userId} title={p.displayName} style={p.avatarUrl ? undefined : { background: avatarColor(p.displayName || '?') }}>
            {p.avatarUrl ? <img src={p.avatarUrl} alt="" /> : (p.displayName || '?').slice(0, 1).toUpperCase()}
          </span>
        ))}
        {extra > 0 && <span>+{extra}</span>}
      </div>
      <button type="button" onClick={call.onJoin}>{call.isInCall ? 'Abrir a call' : 'Entrar na call'}</button>
    </section>
  )
}
