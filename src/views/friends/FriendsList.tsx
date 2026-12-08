import { memo } from 'react'
import { formatGameDuration } from '../../lib/formatters'
import { AvatarDecoration } from '../../components/AvatarDecoration'
import { gameIconOf } from '../../components/GameLogos'
import { BatMascot } from '../../components/icons/EchoLogo'
import { useVoiceStore } from '../../stores/useVoiceStore'
import {
  UserPlusIcon,
  MessageSquareIcon,
  PhoneIcon,
  UserIcon,
  BanIcon
} from '../../components/icons'
import { avatarColor } from './avatarColor'

export interface FriendsListProps {
  /** Amigos aceitos, já filtrados pela busca */
  friendsList: Array<{
    id: string
    user: {
      id: string
      display_name: string
      avatar_url?: string
    }
  }>
  isSearching: boolean
  onAddFriendClick: () => void
  onlineUsers: Set<string>
  presenceData: Record<string, any>
  unreadDMs: Record<string, number>
  onOpenDM: (userId: string) => void
  onStartCall?: (userId: string, displayName: string, avatarUrl?: string) => void
  onInspectMember?: (member: any) => void
  onBlockUser?: (userId: string, displayName: string) => void
  removeFriendship: (friendshipId: string) => void
}

type FriendItem = FriendsListProps['friendsList'][number]

/** O que a pessoa está fazendo agora, já separado (antes era um texto só, que o cartão tentava cortar) */
export type FriendActivity =
  | { kind: 'game'; name: string; iconUrl: string | null; since: string }
  | { kind: 'voice' }
  | { kind: 'custom'; text: string }
  | { kind: 'status'; status: 'online' | 'idle' | 'dnd' | 'offline'; text: string }

const STATUS_TEXT: Record<string, string> = { online: 'Disponível', idle: 'Ausente', dnd: 'Não perturbe', offline: 'Offline' }

/**
 * Atividade mostrada no cartão do amigo, por prioridade: jogando > em chamada > status personalizado > estado
 * (Disponível, Ausente, Não perturbe, Offline). Offline nunca mostra jogo nem chamada.
 */
export function friendActivity(pres: any, isOnline: boolean): FriendActivity {
  if (!isOnline) return { kind: 'status', status: 'offline', text: STATUS_TEXT.offline }
  const game = pres?.current_game || pres?.game_presence
  if (game?.name) {
    return {
      kind: 'game',
      name: String(game.name),
      iconUrl: gameIconOf(game),
      since: game.startedAt ? formatGameDuration(game.startedAt).replace('há ', '').replace(/(\d+)m$/, '$1 min') : ''
    }
  }
  if (pres?.voice_channel_id) return { kind: 'voice' }
  const custom = typeof pres?.custom_status === 'string' ? pres.custom_status.trim() : ''
  if (custom) return { kind: 'custom', text: custom }
  const status = pres?.presence_status === 'idle' || pres?.presence_status === 'dnd' ? pres.presence_status : 'online'
  return { kind: 'status', status, text: STATUS_TEXT[status] }
}

/** Cor da etiqueta do jogo (todas passam de 4,5:1 com texto branco) */
const GAME_COLORS: Array<[RegExp, string]> = [
  [/valorant/i, '#B3263A'],
  [/roblox/i, '#2B3BE0'],
  [/league/i, '#0E6B75'],
  [/minecraft/i, '#2F6B2F'],
  [/counter|cs2/i, '#8A5A00'],
  [/fortnite/i, '#6A2FB8']
]
const gameColor = (name: string) => GAME_COLORS.find(([pattern]) => pattern.test(name))?.[1] ?? '#55486B'

type ActionProps = Pick<FriendsListProps, 'onInspectMember' | 'onBlockUser' | 'removeFriendship'> & { friend: FriendItem }

/** Perfil, bloquear e desfazer amizade: aparecem ao passar o mouse (ou focar com o teclado) */
function MoreActions({ friend, onInspectMember, onBlockUser, removeFriendship }: ActionProps) {
  return (
    <span className="sala-more" onClick={e => e.stopPropagation()}>
      {onInspectMember && (
        <button type="button" onClick={() => onInspectMember({ user: friend.user, role: 'Amigo' })} title="Ver perfil" aria-label="Ver perfil">
          <UserIcon style={{ width: 14, height: 14 }} />
        </button>
      )}
      {onBlockUser && (
        <button
          type="button"
          onClick={() => {
            if (window.confirm(`Tem certeza que deseja bloquear @${friend.user.display_name}?`)) {
              onBlockUser(friend.user.id, friend.user.display_name)
            }
          }}
          title="Bloquear"
          aria-label="Bloquear"
        >
          <BanIcon style={{ width: 14, height: 14 }} />
        </button>
      )}
      <button type="button" onClick={() => removeFriendship(friend.id)} title="Desfazer amizade" aria-label="Desfazer amizade">✕</button>
    </span>
  )
}

function Face({ friend, decoration }: { friend: FriendItem; decoration: string | null }) {
  return (
    <span className="sala-avatar" style={friend.user.avatar_url ? undefined : { background: avatarColor(friend.user.display_name), color: '#1b1524' }}>
      {friend.user.avatar_url ? (
        <img src={friend.user.avatar_url} alt="" loading="lazy" decoding="async" />
      ) : (
        friend.user.display_name.slice(0, 1).toUpperCase()
      )}
      {decoration && decoration !== 'none' && <AvatarDecoration decorationId={decoration} />}
    </span>
  )
}

function Unread({ count }: { count: number }) {
  if (count <= 0) return null
  return <span className="sala-unread" title={`${count} ${count === 1 ? 'mensagem nova' : 'mensagens novas'}`}>{count}</span>
}

export const FriendsList = memo(function FriendsList({
  friendsList,
  isSearching,
  onAddFriendClick,
  onlineUsers,
  presenceData,
  unreadDMs,
  onOpenDM,
  onStartCall,
  onInspectMember,
  onBlockUser,
  removeFriendship
}: FriendsListProps) {
  // Quem está na mesma chamada que eu (texto "na call com você")
  const inMyCall = useVoiceStore((s) => s.participants.map(p => p.userId).join('|'))
  const callIds = new Set(inMyCall.split('|'))

  if (friendsList.length === 0) {
    return (
      <div className="sala-empty">
        <BatMascot size={96} sleeping face="#6E6282" ear="#3D3350" />
        <h2>{isSearching ? 'Ninguém com esse nome' : 'Seu poleiro está vazio'}</h2>
        <p>{isSearching ? 'Tente buscar de outro jeito.' : 'Adicione amigos para conversar, fazer chamadas e jogar juntos.'}</p>
        {!isSearching && (
          <button type="button" className="sala-btn primary" onClick={onAddFriendClick}>
            <UserPlusIcon style={{ width: 16, height: 16 }} />
            <span>Adicionar amigo</span>
          </button>
        )}
      </div>
    )
  }

  const people = friendsList.map(friend => {
    const pres = presenceData[friend.user.id]
    const isOnline = onlineUsers.has(friend.user.id)
    return {
      friend,
      activity: friendActivity(pres, isOnline),
      isOnline,
      presence: pres?.presence_status as string | undefined,
      decoration: (pres?.avatar_decoration || (friend.user as any).avatar_decoration || null) as string | null,
      unread: unreadDMs[friend.user.id] || 0
    }
  })
  // Quem está jogando vem primeiro
  const online = people
    .filter(p => p.isOnline)
    .sort((a, b) => Number(b.activity.kind === 'game') - Number(a.activity.kind === 'game'))
  const asleep = people.filter(p => !p.isOnline)

  const note = (p: (typeof people)[number]) => {
    if (callIds.has(p.friend.user.id)) return 'na call com você'
    if (p.presence === 'idle') return 'ausente'
    if (p.presence === 'dnd') return 'não perturbe'
    if (p.activity.kind === 'game') return p.activity.since ? `há ${p.activity.since}` : ''
    if (p.activity.kind === 'voice') return 'em chamada'
    if (p.activity.kind === 'custom') return p.activity.text
    return 'disponível'
  }

  const renderCard = (p: (typeof people)[number]) => (
    <div key={p.friend.id} className="sala-card" onClick={() => onOpenDM(p.friend.user.id)}>
      <Face friend={p.friend} decoration={p.decoration} />
      <span className="sala-card-text">
        <strong title={p.friend.user.display_name}>{p.friend.user.display_name}</strong>
        <span className="sala-card-line">
          {p.activity.kind === 'game' && (
            <span className="sala-game" style={{ background: gameColor(p.activity.name) }} title={`Jogando ${p.activity.name}`}>
              {p.activity.name}
            </span>
          )}
          <span className="sala-note">{note(p)}</span>
        </span>
      </span>
      <Unread count={p.unread} />
      <span className="sala-card-actions" onClick={e => e.stopPropagation()}>
        <button type="button" className="sala-icon-btn" onClick={() => onOpenDM(p.friend.user.id)} title="Enviar mensagem" aria-label={`Mensagem para ${p.friend.user.display_name}`}>
          <MessageSquareIcon style={{ width: 18, height: 18 }} />
        </button>
        <button
          type="button"
          className="sala-icon-btn call"
          onClick={() => (onStartCall ? onStartCall(p.friend.user.id, p.friend.user.display_name, p.friend.user.avatar_url) : onOpenDM(p.friend.user.id))}
          title="Iniciar chamada"
          aria-label={`Chamar ${p.friend.user.display_name}`}
        >
          <PhoneIcon style={{ width: 18, height: 18 }} />
        </button>
      </span>
      <MoreActions friend={p.friend} onInspectMember={onInspectMember} onBlockUser={onBlockUser} removeFriendship={removeFriendship} />
    </div>
  )

  return (
    <>
      {online.length > 0 && (
        <section aria-label="Online">
          <h2 className="sala-title">
            <BatMascot size={32} awake face="#FF6B52" ear="#1B1524" eye="#FFF6EF" />
            <span>Online</span>
            <small>{online.length}</small>
          </h2>
          <div className="sala-cards">{online.map(renderCard)}</div>
        </section>
      )}

      {asleep.length > 0 && (
        <section aria-label="Offline">
          <h2 className="sala-title sala-title-asleep">
            <BatMascot size={32} sleeping face="#6E6282" ear="#3D3350" />
            <span>Dormindo</span>
            <small>{asleep.length}</small>
          </h2>
          <div className="sala-sleepers">
            {asleep.map(p => (
              <div key={p.friend.id} className="sala-sleeper" onClick={() => onOpenDM(p.friend.user.id)} title={p.friend.user.display_name}>
                <Face friend={p.friend} decoration={p.decoration} />
                <span className="sala-sleeper-name">{p.friend.user.display_name}</span>
                <Unread count={p.unread} />
                <MoreActions friend={p.friend} onInspectMember={onInspectMember} onBlockUser={onBlockUser} removeFriendship={removeFriendship} />
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  )
})
