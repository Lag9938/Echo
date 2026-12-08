import { useState } from 'react'
import { copyToClipboard } from '../../lib/clipboard'
import { useSpaceInviteLink } from '../../hooks/useSpaceInviteLink'
import { useVoiceStore } from '../../stores/useVoiceStore'
import { SearchIcon, CloseXIcon, CheckIcon, CopyIcon, KeyIcon, MessageSquareIcon } from '../icons'
import { BatMascot, HeadsetBat } from '../icons/EchoLogo'
import { avatarColor } from '../../views/friends/avatarColor'
import type { Channel, Space, FriendshipRequest } from '../../types'

export interface ChannelInviteModalProps {
  channel: Channel
  space: Space
  onClose: () => void
  friendships: FriendshipRequest[]
  /** Quem está online agora (para o status de cada amigo); sem isso, todos aparecem como offline */
  onlineUsers?: Set<string>
  onSendDMInvite: (friendUserId: string, inviteMessage: string) => Promise<void>
  showToast: (title: string, message: string, type?: 'info' | 'message' | 'friend') => void
}

/** Quem já está nesta sala de voz (a chamada em que você está e o que o espaço informa das outras) */
function useUsersInRoom(channelId: string): Set<string> {
  const activeVoiceChannelId = useVoiceStore((s) => s.activeVoiceChannelId)
  const participants = useVoiceStore((s) => s.participants)
  const roomUsers = useVoiceStore((s) => s.spaceVoiceUsers[channelId])
  const ids = new Set<string>()
  if (activeVoiceChannelId === channelId) participants.forEach(p => p?.userId && ids.add(p.userId))
  ;(roomUsers || []).forEach((p: any) => p?.userId && ids.add(p.userId))
  return ids
}

/**
 * Convidar para uma chamada (ou canal de texto): o cabeçalho roxo com o morcego de fone, os amigos separados em
 * quem está online e quem está dormindo, e o link embaixo.
 */
export function ChannelInviteModal({
  channel,
  space,
  onClose,
  friendships,
  onlineUsers,
  onSendDMInvite,
  showToast
}: ChannelInviteModalProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [copiedLink, setCopiedLink] = useState(false)
  const [copiedCode, setCopiedCode] = useState(false)
  const [copiedMessage, setCopiedMessage] = useState(false)
  const [invitedFriends, setInvitedFriends] = useState<Record<string, boolean>>({})

  const isVoice = channel.type === 'voice'
  const inRoom = useUsersInRoom(channel.id)
  const { code: inviteCode, url: inviteLink, loading: inviteLoading, error: inviteError } = useSpaceInviteLink(space.id, channel.id)
  const inviteReady = Boolean(inviteCode && inviteLink)
  const formattedInviteMsg = isVoice
    ? `Bora pra chamada "${channel.name}" no espaço "${space.name}" no Echo!\n🔗 ${inviteLink}\n🔑 Código: ${inviteCode}`
    : `Vem pro canal #${channel.name} do espaço "${space.name}" no Echo!\n🔗 ${inviteLink}\n🔑 Código: ${inviteCode}`

  const flash = (set: (v: boolean) => void) => {
    set(true)
    setTimeout(() => set(false), 2500)
  }

  const handleCopyLink = () => {
    if (!inviteReady) return
    copyToClipboard(inviteLink)
    flash(setCopiedLink)
    showToast('Link copiado', `Link direto para ${isVoice ? 'a chamada' : 'o canal'} ${channel.name}.`, 'info')
  }

  const handleCopyCode = () => {
    if (!inviteCode) return
    copyToClipboard(inviteCode)
    flash(setCopiedCode)
    showToast('Código copiado', 'Cole no botão "+" do Echo.', 'info')
  }

  const handleCopyMessage = () => {
    if (!inviteReady) return
    copyToClipboard(formattedInviteMsg)
    flash(setCopiedMessage)
    showToast('Mensagem copiada', 'Texto de convite com link e código.', 'info')
  }

  const handleInviteFriend = async (friend: FriendshipRequest) => {
    if (!inviteReady) return
    try {
      setInvitedFriends(prev => ({ ...prev, [friend.user.id]: true }))
      const msg = isVoice
        ? `🔊 Entre na chamada "${channel.name}" comigo no espaço "${space.name}"!\nClique para entrar: ${inviteLink}\nOu cole o código: ${inviteCode}`
        : `💬 Participe do canal #${channel.name} no espaço "${space.name}"!\nClique para entrar: ${inviteLink}\nOu cole o código: ${inviteCode}`
      await onSendDMInvite(friend.user.id, msg)
      showToast('Convite enviado', `Convite enviado para @${friend.user.display_name}.`, 'friend')
    } catch {
      setInvitedFriends(prev => ({ ...prev, [friend.user.id]: false }))
      showToast('Erro ao enviar', 'Não foi possível enviar o convite no chat privado.', 'info')
    }
  }

  const acceptedFriends = friendships.filter(f => f.status === 'accepted')
  const query = searchQuery.trim().toLowerCase()
  const filteredFriends = acceptedFriends.filter(f => (f.user.display_name || '').toLowerCase().includes(query))
  const isAwake = (id: string) => inRoom.has(id) || Boolean(onlineUsers?.has(id))
  // Quem já está na sala vai para o fim: os primeiros da lista são os que dá para chamar
  const awake = filteredFriends.filter(f => isAwake(f.user.id)).sort((a, b) => Number(inRoom.has(a.user.id)) - Number(inRoom.has(b.user.id)))
  const asleep = filteredFriends.filter(f => !isAwake(f.user.id))
  const inRoomCount = inRoom.size

  const subtitle = isVoice
    ? `${channel.name}${inRoomCount > 0 ? ` · ${inRoomCount} na call` : ''}`
    : `#${channel.name} · ${space.name}`

  const row = (friend: FriendshipRequest, sleeping: boolean) => {
    const isInRoom = inRoom.has(friend.user.id)
    const name = friend.user.display_name || 'Amigo'
    return (
      <div key={friend.id} className={`call-invite-friend${sleeping ? ' is-asleep' : ''}`}>
        <span className="call-invite-avatar" style={friend.user.avatar_url ? undefined : { background: avatarColor(name) }} aria-hidden="true">
          {friend.user.avatar_url ? <img src={friend.user.avatar_url} alt="" /> : name.slice(0, 1).toUpperCase()}
        </span>
        <span className="call-invite-who">
          <span className="call-invite-name">{name}</span>
          {!sleeping && <small>{isInRoom ? (isVoice ? 'Na call' : 'Na sala') : 'Online'}</small>}
        </span>
        {isInRoom && isVoice ? (
          <span className="call-invite-in">já está aí</span>
        ) : invitedFriends[friend.user.id] ? (
          <span className="call-invite-sent"><CheckIcon style={{ width: '12px', height: '12px' }} /> Enviado</span>
        ) : (
          <button type="button" className="call-invite-act" disabled={!inviteReady} onClick={() => handleInviteFriend(friend)}>
            {isVoice ? 'Chamar' : 'Convidar'}
          </button>
        )}
      </div>
    )
  }

  const linkLabel = copiedLink
    ? 'Copiado'
    : inviteReady
      ? (isVoice ? 'Copiar link da call' : 'Copiar link do canal')
      : inviteLoading ? 'Gerando link…' : 'Link indisponível'

  return (
    <div className="invite-backdrop" onClick={onClose}>
      <div
        className="call-invite"
        role="dialog"
        aria-modal="true"
        aria-label={isVoice ? `Chamar amigos para ${channel.name}` : `Convidar amigos para #${channel.name}`}
        onClick={e => e.stopPropagation()}
      >
        <header className="call-invite-header">
          <div className="call-invite-titles">
            <h3>Chama a galera</h3>
            <p>{subtitle}</p>
          </div>
          <HeadsetBat className="call-invite-bat" accent="#A78BFA" />
          <button type="button" className="call-invite-close" onClick={onClose} aria-label="Fechar">
            <CloseXIcon style={{ width: '14px', height: '14px' }} />
          </button>
        </header>

        <div className="call-invite-body">
          {acceptedFriends.length > 0 && (
            <label className="call-invite-search">
              <SearchIcon style={{ width: '15px', height: '15px' }} />
              <input type="text" placeholder="Buscar amigo" aria-label="Buscar amigo" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
            </label>
          )}

          <div className="call-invite-list">
            {acceptedFriends.length === 0 ? (
              <p className="call-invite-empty"><strong>Nenhum amigo adicionado ainda</strong>Mande o link abaixo para chamar alguém.</p>
            ) : filteredFriends.length === 0 ? (
              <p className="call-invite-empty">Nenhum amigo encontrado para "{searchQuery}".</p>
            ) : (
              <>
                {awake.length > 0 && (
                  <>
                    <h4><BatMascot size={24} awake face="#FF6B52" ear="#1B1524" />Online <small>{awake.length}</small></h4>
                    {awake.map(f => row(f, false))}
                  </>
                )}
                {asleep.length > 0 && (
                  <>
                    <h4><BatMascot size={24} sleeping face="#6E6282" ear="#3D3350" />Dormindo <small>{asleep.length}</small></h4>
                    {asleep.map(f => row(f, true))}
                  </>
                )}
              </>
            )}
          </div>
        </div>

        <footer className="call-invite-footer">
          {inviteError && !inviteReady && <p role="alert">{inviteError}</p>}
          <button type="button" className="call-invite-link" onClick={handleCopyLink} disabled={!inviteReady}>
            {copiedLink ? <CheckIcon style={{ width: '14px', height: '14px' }} /> : <CopyIcon style={{ width: '14px', height: '14px' }} />}
            <span>{linkLabel}</span>
          </button>
          <button type="button" className="call-invite-extra" onClick={handleCopyCode} disabled={!inviteCode} title={inviteCode ? `Copiar o código ${inviteCode}` : 'Código'}>
            {copiedCode ? <CheckIcon style={{ width: '14px', height: '14px' }} /> : <KeyIcon style={{ width: '14px', height: '14px' }} />}
            <span>Código</span>
          </button>
          <button type="button" className="call-invite-extra" onClick={handleCopyMessage} disabled={!inviteReady} title="Copiar mensagem pronta" aria-label="Copiar mensagem pronta">
            {copiedMessage ? <CheckIcon style={{ width: '14px', height: '14px' }} /> : <MessageSquareIcon style={{ width: '14px', height: '14px' }} />}
          </button>
        </footer>
      </div>
    </div>
  )
}
