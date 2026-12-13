import { useState, type FormEvent } from 'react'
import { AvatarDecoration } from '../AvatarDecoration'
import { GameLogo } from '../GameLogos'
import { copyToClipboard } from '../../lib/clipboard'
import { formatGameDuration } from '../../lib/formatters'
import { supabase } from '../../lib/supabase'
import { useUIStore } from '../../stores/useUIStore'
import { useVoiceStore } from '../../stores/useVoiceStore'
import { useNameFontStore } from '../../stores/useNameFontStore'
import { nameFontStyle, readStoredNameFont } from '../../lib/nameFonts'
import type { MemberProfileModalProps } from '../../types'

const QUICK_REPLIES = ['Oi!', 'Bora jogar?', 'Entra na call'] as const
const BADGE_PALETTE = ['#ff6b52', '#a78bfa', '#ffd166', '#f7a8d8', '#6fe0d2', '#8fb8ff']

function readStoredPeerVolume(memberId: string): number {
  try {
    const raw = localStorage.getItem('echo-user-volumes')
    if (!raw) return 100
    const parsed = JSON.parse(raw)
    const val = Number(parsed?.[memberId])
    return Number.isFinite(val) ? Math.max(0, Math.min(200, val)) : 100
  } catch {
    return 100
  }
}

export function MemberProfileModal({
  inspectedMember,
  onClose,
  currentUser,
  isOnline,
  userPresenceStatus,
  validCustomStatus,
  activeGame,
  activeGameStartedAt,
  isVoiceUser,
  voiceChannelName,
  isServerOwner,
  avatarDecoration,
  bannerCustom,
  onOpenDM,
  onAdjustVolume,
  voicePeer,
  showToast,
  friendships = [],
  spaces = [],
  onAddFriend,
  onAcceptFriend,
  onBlockUser,
  onUnblockUser,
  blockedUserIds,
  setPage
}: MemberProfileModalProps) {
  const myNameFont = useNameFontStore((s) => s.fontId)
  const memberId = inspectedMember.user.id
  const isMe = currentUser?.id === memberId
  const displayName = inspectedMember.user.display_name || 'Membro'
  const firstName = displayName.split(' ')[0] || displayName
  const handleName = displayName.toLowerCase().replace(/\s+/g, '')
  const pronouns = (inspectedMember.user as any)?.pronouns || null
  const bio = (inspectedMember.user as any)?.bio || null

  const friendship = friendships.find(f => f.user.id === memberId)
  const acceptedFriends = friendships.filter(f => f.status === 'accepted')

  const noteStorageKey = `echo-member-note-${memberId}`
  const [personalNote, setPersonalNote] = useState<string>(() => localStorage.getItem(noteStorageKey) || '')
  const [peerVolume, setPeerVolume] = useState<number>(() => readStoredPeerVolume(memberId))
  const [quickMessage, setQuickMessage] = useState('')
  const [sendingQuick, setSendingQuick] = useState(false)
  const [copiedHandle, setCopiedHandle] = useState(false)

  const handleNoteChange = (val: string) => {
    setPersonalNote(val)
    localStorage.setItem(noteStorageKey, val)
  }

  const handleVolumeChange = (nextVol: number) => {
    setPeerVolume(nextVol)
    try {
      const raw = localStorage.getItem('echo-user-volumes')
      const map = raw ? JSON.parse(raw) : {}
      map[memberId] = nextVol
      localStorage.setItem('echo-user-volumes', JSON.stringify(map))
    } catch {
      // ignore storage errors
    }
    useVoiceStore.getState().changePeerVolume(memberId, nextVol / 100)
  }

  const handleCopyHandle = () => {
    const handle = `@${handleName}`
    copyToClipboard(handle)
    setCopiedHandle(true)
    showToast('Nome copiado!', `${handle} copiado para a área de transferência.`, 'info')
    setTimeout(() => setCopiedHandle(false), 1800)
  }

  const sendQuickDM = async (textToSend: string) => {
    const body = textToSend.trim()
    if (!body || isMe || sendingQuick) return
    if (!supabase || !currentUser) {
      onOpenDM(memberId)
      onClose()
      return
    }
    setSendingQuick(true)
    try {
      const { error } = await supabase.from('direct_messages').insert({
        sender_id: currentUser.id,
        receiver_id: memberId,
        body
      })
      if (error) throw error
      setQuickMessage('')
      showToast('Mensagem enviada!', `Enviado para ${displayName}.`, 'message')
    } catch {
      showToast('Erro ao enviar', 'Não foi possível enviar a mensagem agora.', 'info')
    } finally {
      setSendingQuick(false)
    }
  }

  const handleQuickSubmit = (e: FormEvent) => {
    e.preventDefault()
    void sendQuickDM(quickMessage)
  }

  const handleOpenEchoShop = () => {
    setPage?.('Loja')
    useUIStore.getState().setPage('Loja')
    onClose()
  }

  const handleOpenProfileSettings = () => {
    setPage?.('Configurações')
    useUIStore.getState().setPage('Configurações')
    onClose()
  }

  const statusKey =
    userPresenceStatus === 'online' || userPresenceStatus === 'idle' || userPresenceStatus === 'dnd'
      ? userPresenceStatus
      : isOnline
        ? 'online'
        : 'offline'

  const statusLabel =
    statusKey === 'online'
      ? 'Online'
      : statusKey === 'idle'
        ? 'Ausente'
        : statusKey === 'dnd'
          ? 'Não perturbe'
          : 'Offline'

  const primaryRoleName =
    inspectedMember.roles && inspectedMember.roles.length > 0
      ? (inspectedMember.roles[0].name.replace(/^[\p{Emoji}\s]+/gu, '').trim() || inspectedMember.roles[0].name)
      : isServerOwner
        ? 'Dono'
        : (inspectedMember.roleName?.replace(/^[\p{Emoji}\s]+/gu, '').trim() || 'Membro')

  const isBlocked = Boolean(!isMe && blockedUserIds?.has(memberId))
  const quoteText = validCustomStatus || bio || null

  const nowElapsed = activeGameStartedAt ? `há ${formatGameDuration(activeGameStartedAt)}` : (isVoiceUser ? 'ao vivo' : '')
  const nowTitle = activeGame
    ? `Jogando ${activeGame}`
    : isVoiceUser
      ? `Em ${voiceChannelName || 'chamada de voz'}`
      : isOnline
        ? `${firstName} está ${statusLabel.toLowerCase()}`
        : `${firstName} está offline`
  const nowSub = activeGame && isVoiceUser
    ? `na ${voiceChannelName || 'sala de voz'}`
    : isVoiceUser
      ? 'Conectado na sala de voz'
      : activeGame
        ? 'Em partida agora'
        : quoteText || 'Pronto para conversar no Echo'

  const volumeFillPct = Math.round((peerVolume / 200) * 100)

  return (
    <div className="mp-overlay" onClick={onClose}>
      <div className="mp-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={`Perfil de ${displayName}`}>
        <button type="button" className="mp-close-btn" onClick={onClose} title="Fechar perfil" aria-label="Fechar perfil">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
            <line x1="6" y1="6" x2="18" y2="18" />
            <line x1="18" y1="6" x2="6" y2="18" />
          </svg>
        </button>

        {/* COLUNA ESQUERDA: Banner + Identidade + Ações */}
        <aside className="mp-left">
          <div
            className={`mp-banner${bannerCustom ? ' has-image' : ''}`}
            style={bannerCustom ? { backgroundImage: `url(${bannerCustom})` } : undefined}
          />

          <div className="mp-left-body">
            <div className="mp-avatar-wrap">
              <div className="mp-avatar">
                {inspectedMember.user.avatar_url ? (
                  <img src={inspectedMember.user.avatar_url} alt={displayName} />
                ) : (
                  <span>{displayName.slice(0, 1).toUpperCase()}</span>
                )}
              </div>
              {avatarDecoration && avatarDecoration !== 'none' && (
                <AvatarDecoration decorationId={avatarDecoration} />
              )}
            </div>

            <h3
              className="mp-name"
              style={nameFontStyle(isMe ? myNameFont : readStoredNameFont(memberId))}
            >
              {displayName}
            </h3>

            <button
              type="button"
              className="mp-handle-btn"
              onClick={handleCopyHandle}
              title="Clique para copiar @"
            >
              {copiedHandle ? '✓ @ copiado' : `@${handleName}${pronouns ? ` · ${pronouns}` : ''}`}
            </button>

            <div className="mp-pills">
              <span className={`mp-pill-status is-${statusKey}`}>{statusLabel}</span>
              <span className="mp-pill-role">{primaryRoleName}</span>
            </div>

            {quoteText && (
              <p className="mp-quote">“{quoteText}”</p>
            )}

            <div className="mp-left-actions">
              {isMe ? (
                <>
                  <button type="button" className="mp-btn mp-btn-dark" onClick={handleOpenProfileSettings}>
                    Editar perfil
                  </button>
                  <button type="button" className="mp-btn mp-btn-cream" onClick={handleOpenEchoShop}>
                    EchoShop
                  </button>
                  <button type="button" className="mp-btn mp-btn-outline" onClick={onClose}>
                    Fechar
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="mp-btn mp-btn-dark"
                    onClick={() => {
                      onOpenDM(memberId)
                      onClose()
                    }}
                  >
                    Abrir conversa
                  </button>

                  {friendship?.status === 'pending' && friendship.initiatorId !== currentUser?.id && onAcceptFriend ? (
                    <button
                      type="button"
                      className="mp-btn mp-btn-cream"
                      onClick={() => onAcceptFriend(friendship.id)}
                    >
                      Aceitar amizade
                    </button>
                  ) : !friendship && onAddFriend ? (
                    <button
                      type="button"
                      className="mp-btn mp-btn-cream"
                      onClick={() => onAddFriend(memberId, displayName)}
                    >
                      Adicionar amigo
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="mp-btn mp-btn-cream"
                      onClick={() => {
                        onOpenDM(memberId)
                        onClose()
                      }}
                    >
                      Chamar pra call
                    </button>
                  )}

                  {onBlockUser && onUnblockUser && (
                    <button
                      type="button"
                      className="mp-btn mp-btn-outline"
                      onClick={() =>
                        isBlocked
                          ? onUnblockUser(memberId, displayName)
                          : onBlockUser(memberId, displayName)
                      }
                    >
                      {isBlocked ? 'Desbloquear' : 'Bloquear'}
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </aside>

        {/* COLUNA DIREITA: Agora + Volume + Em comum + Nota + Mensagem rápida */}
        <section className="mp-right">
          {/* Bloco AGORA (menta) */}
          <div className="mp-now-card">
            <div className="mp-now-top">
              <span className="mp-now-kicker">AGORA</span>
              {nowElapsed && <span className="mp-now-time">{nowElapsed}</span>}
            </div>

            <div className="mp-now-main">
              <div className="mp-now-icon">
                {activeGame ? (
                  <GameLogo gameName={activeGame} size={20} />
                ) : (
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="2" y="6" width="20" height="12" rx="6" />
                    <path d="M6 12h4M8 10v4" />
                    <circle cx="15.5" cy="11" r="1" fill="currentColor" />
                    <circle cx="17.5" cy="13" r="1" fill="currentColor" />
                  </svg>
                )}
              </div>
              <div className="mp-now-copy">
                <strong>{nowTitle}</strong>
                <span>{nowSub}</span>
              </div>
            </div>

            {!isMe && (
              <button
                type="button"
                className="mp-now-cta"
                onClick={() => {
                  if (voicePeer && onAdjustVolume) {
                    onAdjustVolume(voicePeer)
                  } else {
                    onOpenDM(memberId)
                    onClose()
                  }
                }}
              >
                {isVoiceUser ? 'Entrar na call' : 'Chamar pra call'}
              </button>
            )}
          </div>

          {/* Volume individual */}
          {!isMe && (
            <div className="mp-volume-block">
              <div className="mp-volume-head">
                <span>VOLUME DE {firstName.toUpperCase()} PARA VOCÊ</span>
                <strong>{peerVolume}%</strong>
              </div>
              <input
                type="range"
                min={0}
                max={200}
                step={5}
                value={peerVolume}
                onChange={(e) => handleVolumeChange(Number(e.target.value))}
                className="mp-volume-slider"
                style={{ '--mp-vol': `${volumeFillPct}%` } as React.CSSProperties}
                aria-label={`Volume de ${displayName} para você`}
              />
            </div>
          )}

          {/* Em comum */}
          <div className="mp-common-block">
            <span className="mp-section-kicker">EM COMUM</span>
            <div className="mp-common-row">
              <div className="mp-common-group">
                <span className="mp-mini-stack" aria-hidden="true">
                  {(spaces.length > 0 ? spaces.slice(0, 2) : [{ id: 's1', name: 'E' }]).map((sp, i) => (
                    <span
                      key={sp.id}
                      className="mp-mini-dot"
                      style={{ background: BADGE_PALETTE[i % BADGE_PALETTE.length] }}
                    >
                      {sp.name.slice(0, 1).toUpperCase()}
                    </span>
                  ))}
                </span>
                <span className="mp-common-label">
                  {spaces.length} {spaces.length === 1 ? 'espaço' : 'espaços'}
                </span>
              </div>

              <div className="mp-common-group">
                <span className="mp-mini-stack is-overlap" aria-hidden="true">
                  {(acceptedFriends.length > 0 ? acceptedFriends.slice(0, 2) : [{ id: 'f1', user: { display_name: 'A' } }]).map((fr, i) => (
                    <span
                      key={fr.id}
                      className="mp-mini-dot"
                      style={{ background: BADGE_PALETTE[(i + 2) % BADGE_PALETTE.length] }}
                    >
                      {(fr.user?.display_name || 'A').slice(0, 1).toUpperCase()}
                    </span>
                  ))}
                </span>
                <span className="mp-common-label">
                  {acceptedFriends.length} {acceptedFriends.length === 1 ? 'amigo' : 'amigos'}
                </span>
              </div>
            </div>
          </div>

          {/* Nota privada amarela */}
          {!isMe && (
            <div className="mp-note-card">
              <label className="mp-note-kicker" htmlFor="mp-note-textarea">
                SUA NOTA · SÓ VOCÊ VÊ
              </label>
              <textarea
                id="mp-note-textarea"
                className="mp-note-input"
                rows={2}
                value={personalNote}
                onChange={(e) => handleNoteChange(e.target.value)}
                placeholder={`Anote algo privado sobre ${firstName}...`}
              />
            </div>
          )}

          {/* Mensagem rápida + chips */}
          {!isMe && (
            <div className="mp-quick-block">
              <form className="mp-quick-form" onSubmit={handleQuickSubmit}>
                <input
                  type="text"
                  value={quickMessage}
                  onChange={(e) => setQuickMessage(e.target.value)}
                  placeholder={`Mensagem para ${firstName}`}
                  disabled={sendingQuick}
                />
                <button
                  type="submit"
                  className="mp-quick-send"
                  disabled={!quickMessage.trim() || sendingQuick}
                  aria-label={`Enviar mensagem para ${displayName}`}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <line x1="22" y1="2" x2="11" y2="13" />
                    <polygon points="22 2 15 22 11 13 2 9 22 2" />
                  </svg>
                </button>
              </form>

              <div className="mp-quick-chips">
                {QUICK_REPLIES.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    className="mp-quick-chip"
                    disabled={sendingQuick}
                    onClick={() => void sendQuickDM(chip)}
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
