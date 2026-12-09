import { ownBadge } from '../../lib/profileBadge'
import { useState } from 'react'
import { roleInk } from '../../lib/accentContrast'
import { ProfileEffect, PROFILE_EFFECTS } from '../ProfileEffect'
import { AvatarDecoration, AVATAR_DECORATIONS } from '../AvatarDecoration'
import { GameLogo, getGameBrandColor } from '../GameLogos'
import { playSoundboardEffect } from '../../lib/soundEffects'
import { copyToClipboard } from '../../lib/clipboard'
import { formatGameDuration } from '../../lib/formatters'
import {
  CrownIcon,
  MicIcon,
  UserPlusIcon,
  UserCheckIcon,
  ZapIcon,
  CopyIcon,
  MessageSquareIcon,
  VolumeIcon,
  LockIcon,
  ClockIcon,
  BanIcon
} from '../icons'
import { CommunityBadge } from '../CommunityBadge'
import { useUIStore } from '../../stores/useUIStore'
import { useNameFontStore } from '../../stores/useNameFontStore'
import { nameFontStyle, readStoredNameFont } from '../../lib/nameFonts'
import { BatMascot } from '../icons/EchoLogo'
import type { MemberProfileModalProps } from '../../types'

export function MemberProfileModal({
  inspectedMember,
  onClose,
  currentUser,
  isOnline,
  userPresenceStatus,
  validCustomStatus,
  memberClanTag,
  memberClanTagColor,
  activeGame,
  activeGameStartedAt,
  isVoiceUser,
  voiceChannelName,
  isServerOwner,
  avatarDecoration,
  profileEffect,
  bannerCustom,
  onOpenDM,
  onAdjustVolume,
  voicePeer,
  showToast,
  friendships = [],
  onAddFriend,
  onAcceptFriend,
  onBlockUser,
  onUnblockUser,
  blockedUserIds,
  setPage
}: MemberProfileModalProps) {
  const [pokeCount, setPokeCount] = useState(0)
  const [isPoking, setIsPoking] = useState(false)
  const [copiedHandle, setCopiedHandle] = useState(false)
  const myNameFont = useNameFontStore((s) => s.fontId)

  const memberId = inspectedMember.user.id
  const isMe = currentUser?.id === memberId
  const friendship = friendships.find(f => f.user.id === memberId)
  const noteStorageKey = `echo-member-note-${memberId}`
  const [personalNote, setPersonalNote] = useState<string>(() => {
    return localStorage.getItem(noteStorageKey) || ''
  })
  const [isNoteOpen, setIsNoteOpen] = useState<boolean>(() => {
    return Boolean(localStorage.getItem(noteStorageKey)?.trim())
  })

  const gameBrandColor = activeGame ? getGameBrandColor(activeGame) : '#4ade80'

  const memberBadge = isMe
    ? ownBadge(currentUser?.id || '', localStorage, isServerOwner)
    : ((inspectedMember as any).badge || (inspectedMember.user as any)?.badge || localStorage.getItem(`echo-badge-${memberId}`) || (isServerOwner ? 'owner' : null))

  const activeEffectMeta = profileEffect && profileEffect !== 'none'
    ? PROFILE_EFFECTS.find(e => e.id === profileEffect)
    : null

  const activeDecorationMeta = avatarDecoration && avatarDecoration !== 'none'
    ? AVATAR_DECORATIONS.find(d => d.id === avatarDecoration)
    : null

  const handleNoteChange = (val: string) => {
    setPersonalNote(val)
    localStorage.setItem(noteStorageKey, val)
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

  const handlePoke = () => {
    const nextCount = pokeCount + 1
    setPokeCount(nextCount)
    setIsPoking(true)
    setTimeout(() => setIsPoking(false), 450)

    try {
      if (nextCount >= 5) {
        playSoundboardEffect('levelup', 0.5)
      } else {
        playSoundboardEffect('ping', 0.5)
      }
    } catch {
      // AudioContext fallback
    }

    const name = inspectedMember.user.display_name
    if (nextCount === 1) {
      showToast('⚡ Cutucada enviada!', `Você cutucou ${name}!`, 'info')
    } else if (nextCount === 2) {
      showToast('⚡ Cutucou de novo!', `${name} recebeu o aviso!`, 'info')
    } else if (nextCount === 3) {
      showToast('💥 Combo Triplo!', `${name} recebeu 3 cutucadas seguidas!`, 'friend')
    } else if (nextCount >= 5) {
      showToast(`🔥 Super Combo (x${nextCount})!`, `Deixe ${name} respirar um pouco! 😂`, 'message')
    }
  }

  const handleCopyHandle = () => {
    const handle = `@${inspectedMember.user.display_name.toLowerCase().replace(/\s+/g, '')}`
    copyToClipboard(handle)
    setCopiedHandle(true)
    showToast('Nome Copiado!', `${handle} copiado para a área de transferência.`, 'info')
    setTimeout(() => setCopiedHandle(false), 2000)
  }

  const handleName = inspectedMember.user.display_name.toLowerCase().replace(/\s+/g, '')

  const presenceLabel =
    userPresenceStatus === 'online'
      ? 'Online agora'
      : userPresenceStatus === 'idle'
        ? 'Ausente'
        : userPresenceStatus === 'dnd'
          ? 'Não perturbe'
          : isOnline
            ? 'Online'
            : 'Offline'

  const isBlocked = Boolean(!isMe && blockedUserIds?.has(memberId))

  const bannerPill = activeEffectMeta
    ? `✨ ${isMe ? 'Efeito' : 'Usa'}: ${activeEffectMeta.name}`
    : activeDecorationMeta
      ? `✨ ${isMe ? 'Moldura' : 'Usa'}: ${activeDecorationMeta.name}`
      : isMe
        ? '✨ Personalizar Cartão'
        : null

  return (
    <div className="dj-overlay top" onClick={onClose}>
      <div className={`dj-window dj-card ${activeEffectMeta ? 'has-effect' : ''}`} onClick={(e) => e.stopPropagation()}>
        <ProfileEffect effectId={profileEffect} />

        {/* Banner próprio quando existe; sem ele, a faixa coral com o morcego */}
        <div
          className={`dj-cover ${bannerCustom ? 'has-custom-banner' : ''}`}
          style={bannerCustom ? { backgroundImage: `url(${bannerCustom})` } : undefined}
        >
          {!bannerCustom && <span className="dj-band-mascot"><BatMascot size={72} ear="#FFF6EF" /></span>}
          {bannerPill && (
            <button type="button" className="dj-cover-pill" onClick={handleOpenEchoShop} title="Abrir a EchoShop">
              {bannerPill}
            </button>
          )}
          <button type="button" className="dj-close" onClick={onClose} title="Fechar perfil" aria-label="Fechar perfil">×</button>
        </div>

        <div className="dj-card-body">
          <div className="dj-card-top">
            <div className={`dj-photo ${isPoking ? 'poke' : ''}`}>
              {inspectedMember.user.avatar_url ? (
                <img src={inspectedMember.user.avatar_url} alt={inspectedMember.user.display_name} />
              ) : (
                inspectedMember.user.display_name.slice(0, 1).toUpperCase()
              )}
              {avatarDecoration && avatarDecoration !== 'none' && (
                <AvatarDecoration decorationId={avatarDecoration} />
              )}
              <span className={`dj-status ${userPresenceStatus}`} />
            </div>

            <div className="dj-actions">
              {isMe ? (
                <button type="button" className="dj-btn small" onClick={handleOpenProfileSettings} title="Editar perfil, avatar e status">
                  Editar Perfil
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    className="dj-btn dj-icon"
                    onClick={handlePoke}
                    aria-label="Cutucar"
                    title={pokeCount > 0 ? `Cutucar novamente (x${pokeCount})` : 'Cutucar com efeito sonoro ⚡'}
                  >
                    <ZapIcon style={{ width: '16px', height: '16px' }} />
                    {pokeCount > 0 && <span className="dj-count">x{pokeCount}</span>}
                  </button>
                  {onAddFriend && !friendship && (
                    <button type="button" className="dj-btn dj-icon" onClick={() => onAddFriend(inspectedMember.user.id, inspectedMember.user.display_name)} aria-label="Adicionar aos amigos" title="Adicionar aos amigos">
                      <UserPlusIcon style={{ width: '16px', height: '16px' }} />
                    </button>
                  )}
                  {friendship?.status === 'pending' && friendship.initiatorId === currentUser?.id && (
                    <button type="button" className="dj-btn dj-icon" disabled aria-label="Solicitação de amizade enviada" title="Solicitação de amizade enviada">
                      <ClockIcon style={{ width: '16px', height: '16px' }} />
                    </button>
                  )}
                  {friendship?.status === 'pending' && friendship.initiatorId !== currentUser?.id && onAcceptFriend && (
                    <button type="button" className="dj-btn dj-icon green" onClick={() => onAcceptFriend(friendship.id)} aria-label="Aceitar pedido de amizade" title="Aceitar pedido de amizade">
                      <UserCheckIcon style={{ width: '16px', height: '16px' }} />
                    </button>
                  )}
                  {friendship?.status === 'accepted' && (
                    <button type="button" className="dj-btn dj-icon" disabled aria-label="Vocês são amigos no Echo" title="Vocês são amigos no Echo">
                      <UserCheckIcon style={{ width: '16px', height: '16px' }} />
                    </button>
                  )}
                  {voicePeer && onAdjustVolume && (
                    <button type="button" className="dj-btn dj-icon" onClick={() => onAdjustVolume(voicePeer)} aria-label="Ajustar volume individual" title="Ajustar volume individual na chamada">
                      <VolumeIcon style={{ width: '16px', height: '16px' }} />
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="dj-name-line">
            <h3 className="dj-name" style={nameFontStyle(isMe ? myNameFont : readStoredNameFont(memberId))}>{inspectedMember.user.display_name}</h3>
            {memberClanTag && (
              <span className="dj-clan" style={{ color: roleInk(memberClanTagColor), borderColor: `${memberClanTagColor}88` }}>
                [{memberClanTag}]
              </span>
            )}
            {(memberBadge && memberBadge !== 'none') || activeEffectMeta || activeDecorationMeta ? (
              <div className="dj-badges" title="Insígnias e Coleção">
                {memberBadge && memberBadge !== 'none' && <CommunityBadge badgeId={memberBadge} size={18} showLabel={false} />}
                {activeEffectMeta && <span className="dj-mini" title={`Efeito: ${activeEffectMeta.name}`}>🌸</span>}
                {activeDecorationMeta && <span className="dj-mini" title={`Moldura: ${activeDecorationMeta.name}`}>💎</span>}
              </div>
            ) : null}
          </div>

          <div className="dj-handle">
            <button type="button" onClick={handleCopyHandle} title="Clique para copiar menção @">
              <span>@{handleName}</span>
              {copiedHandle ? <span>✓ Copiado</span> : <><CopyIcon style={{ width: '12px', height: '12px' }} /><span>Copiar</span></>}
            </button>
            <span className="dj-presence">● {presenceLabel}</span>
          </div>

          {validCustomStatus && (
            <div
              className="dj-bubble"
              onClick={isMe ? handleOpenProfileSettings : undefined}
              style={{ cursor: isMe ? 'pointer' : 'default' }}
              title={isMe ? 'Clique para alterar seu status personalizado' : undefined}
            >
              {validCustomStatus}
            </div>
          )}

          {activeGame ? (
            <div className="dj-activity">
              <span className="dj-activity-icon"><GameLogo gameName={activeGame} size={24} /></span>
              <div className="dj-activity-text">
                Jogando agora
                <strong style={{ color: '#1b1524' }}>{activeGame}</strong>
                {activeGameStartedAt ? formatGameDuration(activeGameStartedAt) : 'Em partida'}
              </div>
              <span className="dj-live" style={{ boxShadow: `0 0 0 2px ${gameBrandColor}` }}>AO VIVO</span>
            </div>
          ) : isVoiceUser ? (
            <div className="dj-activity voice">
              <span className="dj-activity-icon"><MicIcon style={{ width: '18px', height: '18px' }} /></span>
              <div className="dj-activity-text">
                Em canal de voz
                <strong style={{ color: '#1b1524' }}>{voiceChannelName || 'Sala de Áudio'}</strong>
              </div>
            </div>
          ) : null}

          {isMe && (
            <div className="dj-section">
              <div className="dj-row">
                <span className="dj-label">Cosméticos equipados</span>
                <span className="dj-spacer" />
                <button type="button" className="dj-link" onClick={handleOpenEchoShop}>Abrir EchoShop →</button>
              </div>
              <div className="dj-row" style={{ flexWrap: 'nowrap' }}>
                <button type="button" className="dj-loadout" onClick={handleOpenEchoShop} title="Trocar Efeito de Perfil na EchoShop">
                  Efeito de Perfil
                  <strong>{activeEffectMeta ? activeEffectMeta.name : 'Escolher na Loja'}</strong>
                </button>
                <button type="button" className="dj-loadout" onClick={handleOpenEchoShop} title="Trocar Moldura de Avatar na EchoShop">
                  Moldura
                  <strong>{activeDecorationMeta ? activeDecorationMeta.name : 'Escolher na Loja'}</strong>
                </button>
              </div>
            </div>
          )}

          <div className="dj-section">
            <span className="dj-label">Cargos no espaço</span>
            <div className="dj-row">
              {inspectedMember.roles && inspectedMember.roles.length > 0 ? (
                inspectedMember.roles.map(r => {
                  const isOwnerRole = r.name.toLowerCase().includes('dono') || isServerOwner
                  const cleanRoleName = r.name.replace(/^[\p{Emoji}\s]+/gu, '').trim() || r.name
                  return (
                    <span key={r.id} className="dj-role" style={{ color: roleInk(r.color) }}>
                      <i style={{ background: r.color }} />
                      {isOwnerRole && <CrownIcon style={{ width: '11px', height: '11px' }} />}
                      <span>{cleanRoleName}</span>
                    </span>
                  )
                })
              ) : (
                <span className="dj-role">
                  <i style={{ background: '#8a8296' }} />
                  {isServerOwner && <CrownIcon style={{ width: '11px', height: '11px' }} />}
                  <span>{inspectedMember.roleName?.replace(/^[\p{Emoji}\s]+/gu, '').trim() || 'Membro'}</span>
                </span>
              )}
            </div>
          </div>

          {!isMe && (
            !isNoteOpen && !personalNote.trim() ? (
              <div className="dj-note">
                <LockIcon style={{ width: '12px', height: '12px' }} />
                <span>Nota privada sobre @{handleName}</span>
                <span className="dj-spacer" />
                <button type="button" className="dj-link" onClick={() => setIsNoteOpen(true)}>+ Adicionar</button>
              </div>
            ) : (
              <div className="dj-section">
                <label className="dj-label" htmlFor="dj-note">
                  <LockIcon style={{ width: '12px', height: '12px' }} /> Nota pessoal (só você vê)
                </label>
                <textarea
                  id="dj-note"
                  className="dj-note-input"
                  rows={2}
                  value={personalNote}
                  onChange={(e) => handleNoteChange(e.target.value)}
                  onBlur={() => { if (!personalNote.trim()) setIsNoteOpen(false) }}
                  placeholder="Adicione uma anotação privada sobre este membro..."
                />
              </div>
            )
          )}

          {isMe ? (
            <button type="button" className="dj-btn coral wide" onClick={handleOpenEchoShop}>
              Personalizar Cartão na EchoShop
            </button>
          ) : (
            <button type="button" className="dj-btn coral wide" onClick={() => onOpenDM(inspectedMember.user.id)}>
              <MessageSquareIcon />
              <span>Conversar no Privado</span>
            </button>
          )}

          {!isMe && onBlockUser && onUnblockUser && (
            <div className="dj-row">
              <span className="dj-spacer" />
              <button
                type="button"
                className="dj-link"
                onClick={() =>
                  isBlocked
                    ? onUnblockUser(memberId, inspectedMember.user.display_name)
                    : onBlockUser(memberId, inspectedMember.user.display_name)
                }
              >
                <BanIcon style={{ width: '11px', height: '11px' }} /> {isBlocked ? 'Desbloquear' : 'Bloquear'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
