import { ownBadge } from '../../lib/profileBadge'
import React from 'react'
import { roleInk, contrastRatio, parseHex } from '../../lib/accentContrast'
import type { User } from '@supabase/supabase-js'
import type { Space, Channel, ServerRole } from '../../types'
import { UserPlusIcon, CrownIcon, VolumeIcon, SearchIcon, ShieldIcon } from '../icons'
import { GameLogo, gameIconOf, getGameBrandColor } from '../GameLogos'
import { AvatarDecoration } from '../AvatarDecoration'
import { formatGameDuration } from '../../lib/formatters'
import { nameFontStyle, resolveNameFontId } from '../../lib/nameFonts'
import { useNameFontStore } from '../../stores/useNameFontStore'
import { CommunityBadge } from '../CommunityBadge'
import { useSpacesStore } from '../../stores/useSpacesStore'
import { getHoistedRole, sortRoles } from '../../lib/permissions'
import { SideCallCard, type SideCall } from './SideCallCard'
import { BatMascot } from '../icons/EchoLogo'
import { StatusGlyph } from '../StatusGlyph'
import { avatarColor } from '../../views/friends/avatarColor'

/** Offline: quantos nomes aparecem antes do "Mostrar mais" (com até 2 a mais, mostra todos de uma vez) */
export const OFFLINE_PREVIEW_COUNT = 6

/** Quem do offline aparece agora: os primeiros, a não ser que a lista seja curta, esteja aberta ou haja busca */
export function visibleOfflineMembers<T>(list: T[], expanded: boolean, searching: boolean): T[] {
  if (expanded || searching || list.length <= OFFLINE_PREVIEW_COUNT + 2) return list
  return list.slice(0, OFFLINE_PREVIEW_COUNT)
}

/** Texto da etiqueta do cargo: tinta escura ou branco, o que ler melhor sobre a cor escolhida */
function tagInk(color?: string): string {
  const rgb = color ? parseHex(color) : null
  if (!rgb) return '#1b1524'
  return contrastRatio(rgb, [27, 21, 36]) >= contrastRatio(rgb, [255, 255, 255]) ? '#1b1524' : '#ffffff'
}

/** Cabeçalho de grupo em etiqueta colorida; clicar recolhe (a etiqueta vira contorno) */
function GroupTag({ label, count, color, collapsed, onToggle, icon }: { label: string; count: number; color: string; collapsed: boolean; onToggle: () => void; icon?: React.ReactNode }) {
  return (
    <button type="button" className={`members-group-header calm members-tag-row${collapsed ? ' is-collapsed' : ''}`} onClick={onToggle} aria-expanded={!collapsed}>
      <span className="members-tag" style={{ '--tag': color, '--tag-ink': tagInk(color) } as React.CSSProperties}>
        {icon}
        <span className="members-group-title">{label}</span>
      </span>
      <small className="members-tag-count">{count}</small>
    </button>
  )
}

/** Duração do jogo para a linha de atividade: "há 14m" vira "14 min", "há 2h 5m" vira "2h 5min" */
export function shortGameDuration(startedAt?: number | null): string {
  if (!startedAt) return ''
  return formatGameDuration(startedAt).replace('há ', '').replace(/(\d+)m$/, '$1 min')
}

export interface MembersSidebarProps {
  isVisible: boolean
  currentSpace: Space | null
  spaceMembers?: any[]
  spaceChannels?: Record<string, Channel[]>
  activeVoiceChannelId: string | null
  participants: any[]
  spaceVoiceUsers?: Record<string, any[]>
  onlineUsers: Set<string>
  presenceData: Record<string, any>
  user: User
  presenceStatus: 'online' | 'idle' | 'dnd' | 'invisible'
  myGamePresence?: { name: string; icon: string; startedAt: number } | null
  avatarDecoration?: string | null
  nameEffect?: string | null
  serverRoles: ServerRole[]
  memberRoleMap: Record<string, string[]>
  getUserHighestRole: (spaceId: string, userId: string) => ServerRole | null
  setSpaceForAddMembers: (space: Space) => void
  setInspectedMember: (val: any) => void
  setHoveredMemberPopover: (val: any) => void
  hoverTimeoutRef: React.MutableRefObject<any>
  /** Aberta só porque o mouse está no botão de membros (espiada): flutua sobre o chat e não empurra nada */
  isPeek?: boolean
  /** Chamada em andamento neste espaço: vira o cartão coral no topo da coluna */
  sideCall?: SideCall | null
  onPeekEnter?: () => void
  onPeekLeave?: () => void
}

const MembersSidebarInner = React.memo(function MembersSidebarInner({
  currentSpace,
  spaceMembers = [],
  spaceChannels = {},
  activeVoiceChannelId,
  participants,
  spaceVoiceUsers = {},
  onlineUsers,
  presenceData,
  user,
  presenceStatus,
  myGamePresence,
  avatarDecoration,
  nameEffect,
  serverRoles,
  memberRoleMap,
  getUserHighestRole,
  setSpaceForAddMembers,
  setInspectedMember,
  setHoveredMemberPopover,
  hoverTimeoutRef,
  isPeek = false,
  sideCall = null,
  onPeekEnter,
  onPeekLeave
}: Omit<MembersSidebarProps, 'isVisible' | 'spaceMembers' | 'spaceChannels' | 'spaceVoiceUsers'> & {
  currentSpace: NonNullable<MembersSidebarProps['currentSpace']>
  spaceMembers: any[]
  spaceChannels: Record<string, Channel[]>
  spaceVoiceUsers: Record<string, any[]>
}) {

  const myNameFont = useNameFontStore((s) => s.fontId)
  const [searchQuery, setSearchQuery] = React.useState('')
  const [isSearchOpen, setIsSearchOpen] = React.useState(false)
  const searchInputRef = React.useRef<HTMLInputElement | null>(null)
  const [collapsedSections, setCollapsedSections] = React.useState<Record<string, boolean>>({})
  const [showAllOffline, setShowAllOffline] = React.useState(false)

  const handleToggleSearch = React.useCallback(() => {
    setIsSearchOpen(prev => {
      const next = !prev
      if (next) {
        setTimeout(() => searchInputRef.current?.focus(), 60)
      } else {
        setSearchQuery('')
      }
      return next
    })
  }, [])

  const toggleSection = React.useCallback((key: string) => {
    setCollapsedSections(prev => ({ ...prev, [key]: !prev[key] }))
  }, [])

  const spaceChList = spaceChannels[currentSpace.id] || []
  const isCurrentCallInThisSpace = Boolean(
    activeVoiceChannelId && spaceChList.some(c => c.id === activeVoiceChannelId)
  )

  const { onlineList, offlineList, currentSpaceVoiceUsers, voiceChannelNameOf } = React.useMemo(() => {
    const allMembersMap = new Map<string, any>()
    spaceMembers.forEach(m => {
      if (m && m.user?.id) {
        allMembersMap.set(m.user.id, m)
      }
    })

    if (isCurrentCallInThisSpace) {
      participants.forEach(p => {
        if (p && p.userId && allMembersMap.has(p.userId)) {
          const existing = allMembersMap.get(p.userId)
          if (p.displayName && (!existing.user.display_name || existing.user.display_name === 'Membro')) {
            existing.user.display_name = p.displayName
          }
        }
      })
    }

    const voiceUsers = Object.entries(spaceVoiceUsers)
      .filter(([chId]) => spaceChList.some(c => c.id === chId))
      .flatMap(([, uList]) => uList)

    const isMemberOnline = (m: any) => {
      const isMe = m.user.id === user.id
      if (isMe) {
        if (presenceStatus === 'invisible') return false
      } else {
        const pres = presenceData[m.user.id]
        if (pres?.presence_status === 'invisible') return false
        if (m.user?.presence_status === 'invisible') return false
      }
      return (
        onlineUsers.has(m.user.id) ||
        Boolean(presenceData[m.user.id]) ||
        Boolean(m.user?.current_game || m.user?.game_presence) ||
        (isCurrentCallInThisSpace && participants.some(p => p.userId === m.user.id)) ||
        voiceUsers.some(p => p.userId === m.user.id)
      )
    }

    const combinedMembers = Array.from(allMembersMap.values())
    const online = combinedMembers.filter(m => isMemberOnline(m))
    const offline = combinedMembers.filter(m => !isMemberOnline(m))

    // Em qual sala de voz cada pessoa está (para "Em chamada · bate-papo")
    const voiceChannelNameOf = new Map<string, string>()
    Object.entries(spaceVoiceUsers).forEach(([chId, uList]) => {
      const ch = spaceChList.find(c => c.id === chId)
      if (ch) uList.forEach(p => p?.userId && voiceChannelNameOf.set(p.userId, ch.name))
    })
    if (isCurrentCallInThisSpace) {
      const ch = spaceChList.find(c => c.id === activeVoiceChannelId)
      if (ch) participants.forEach(p => p?.userId && voiceChannelNameOf.set(p.userId, ch.name))
    }

    return {
      onlineList: online,
      offlineList: offline,
      currentSpaceVoiceUsers: voiceUsers,
      voiceChannelNameOf
    }
  }, [spaceMembers, isCurrentCallInThisSpace, participants, spaceVoiceUsers, spaceChList, onlineUsers, presenceStatus, presenceData, user.id, activeVoiceChannelId])

  /**
   * groupRoleId / inCreatorGroup: o grupo em que o cartão aparece. Dentro do grupo do próprio cargo (ou do Dono)
   * o cargo não se repete no cartão; fora dele vira só um escudinho (ou coroa) na cor do cargo.
   */
  const renderCard = (member: any, ctx: { groupRoleId?: string; inCreatorGroup?: boolean; offline?: boolean } = {}) => {
    const isMe = member.user.id === user.id
    const isCreator = currentSpace.creator_id === member.user.id
    const isVoiceUserRaw = (isCurrentCallInThisSpace && participants.some(p => p.userId === member.user.id)) || currentSpaceVoiceUsers.some(p => p.userId === member.user.id)
    
    // Status efetivo considerando Invisível
    let effectiveStatus: 'online' | 'idle' | 'dnd' | 'offline' | 'invisible' = 'offline'
    if (isMe) {
      effectiveStatus = presenceStatus
    } else {
      const explicitPres = presenceData[member.user.id]?.presence_status || member.user?.presence_status
      if (explicitPres && explicitPres !== 'offline') {
        effectiveStatus = explicitPres
      } else if (onlineUsers.has(member.user.id) || isVoiceUserRaw || Boolean(presenceData[member.user.id]?.current_game) || Boolean(member.user?.current_game)) {
        effectiveStatus = 'online'
      } else {
        effectiveStatus = 'offline'
      }
    }

    const isOnline = effectiveStatus !== 'invisible' && (
      onlineUsers.has(member.user.id) ||
      isVoiceUserRaw ||
      isMe ||
      Boolean(presenceData[member.user.id]) ||
      Boolean(member.user?.current_game || member.user?.game_presence)
    )
    const userPresenceStatus = isOnline ? (effectiveStatus === 'offline' ? 'online' : effectiveStatus) : 'offline'
    // Membros offline ou invisíveis NUNCA devem exibir o badge de voz "Em chamada" na barra de membros
    const isVoiceUser = isOnline && isVoiceUserRaw
    const memberRole = getUserHighestRole(currentSpace.id, member.user.id)
    const memberDeco = member.user.id === user.id ? (avatarDecoration || null) : (presenceData[member.user.id]?.avatar_decoration || member.user?.avatar_decoration || null)
    const memberEffect = member.user.id === user.id
      ? (presenceData[user.id]?.profile_effect || localStorage.getItem(`echo-profile-effect-${user.id}`) || localStorage.getItem('echo-profile-effect') || null)
      : (presenceData[member.user.id]?.profile_effect || member.user?.profile_effect || null)
    const memberNameEffect = member.user.id === user.id ? (nameEffect || 'resonance_cyan') : (presenceData[member.user.id]?.name_effect || localStorage.getItem(`echo-name-effect-${member.user.id}`) || 'none')

    const memberClanTag = localStorage.getItem(`echo-clan-tag-${member.user.id}`) || (member.user.id === user.id ? localStorage.getItem(`echo-clan-tag-${user.id}`) : null)
    const memberClanTagColor = localStorage.getItem(`echo-clan-tag-color-${member.user.id}`) || (member.user.id === user.id ? localStorage.getItem(`echo-clan-tag-color-${user.id}`) : '#00f2fe') || '#00f2fe'

    const targetMemberId = member.user?.id || member.id || member.user_id
    const activeGameObj = targetMemberId === user.id 
      ? (presenceStatus !== 'invisible' ? myGamePresence : null)
      : (presenceData[targetMemberId]?.game_presence || 
         presenceData[targetMemberId]?.current_game || 
         presenceData[member.user?.id]?.game_presence || 
         presenceData[member.user?.id]?.current_game || 
         presenceData[member.id]?.game_presence || 
         presenceData[member.id]?.current_game || 
         (member.user as any)?.game_presence || 
         (member.user as any)?.current_game || 
         null)
    const activeGame = typeof activeGameObj === 'string' ? activeGameObj : (activeGameObj?.name || null)
    const activeGameStartedAt = typeof activeGameObj === 'object' ? (activeGameObj?.startedAt || null) : null

    const rawCustomStatus = presenceData[member.user.id]?.custom_status || (member.user as any)?.custom_status
    const isSameAsName = rawCustomStatus && (rawCustomStatus.trim().toLowerCase() === member.user.display_name.trim().toLowerCase())
    const validCustomStatus = (rawCustomStatus && !isSameAsName) ? rawCustomStatus : null

    const isSelf = targetMemberId === user.id
    const memberBannerCustom = isSelf
      ? ((member.user as any)?.banner_url || localStorage.getItem(`echo-banner-custom-${user.id}`) || localStorage.getItem('echo-banner-custom') || null)
      : ((member.user as any)?.banner_url || presenceData[targetMemberId]?.banner_custom || (presenceData[targetMemberId] as any)?.banner_url || localStorage.getItem(`echo-banner-custom-${targetMemberId}`) || null)
    const memberBannerPreset = isSelf
      ? ((member.user as any)?.banner_preset || localStorage.getItem(`echo-banner-preset-${user.id}`) || 'synthwave')
      : ((member.user as any)?.banner_preset || presenceData[targetMemberId]?.banner_preset || localStorage.getItem(`echo-banner-preset-${targetMemberId}`) || 'synthwave')

    const memberBio = (member.user as any)?.bio || (presenceData[member.user.id] as any)?.bio || null
    const memberPronouns = (member.user as any)?.pronouns || (presenceData[member.user.id] as any)?.pronouns || null

    const memberBadge = isMe
      ? ownBadge(user.id, localStorage, isCreator)
      : (presenceData[member.user.id]?.badge || localStorage.getItem(`echo-badge-${member.user.id}`) || (isCreator ? 'owner' : null))

    return (
      <div
        className={`member-card calm${ctx.offline ? ' is-offline' : ''}`}
        key={member.user.id}
        onClick={() => {
          if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current)
          setHoveredMemberPopover(null)
          const memRoles = memberRoleMap[member.user.id] || []
          const matchingRoles = serverRoles.filter(r => memRoles.includes(r.id))
          setInspectedMember({
            user: member.user,
            roleName: memberRole?.name,
            roleColor: memberRole?.color,
            roles: matchingRoles,
            bannerCustom: memberBannerCustom,
            bannerPreset: memberBannerPreset
          })
        }}
        onMouseEnter={(e) => {
          if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current)
          const rect = e.currentTarget.getBoundingClientRect()
          const memRoles = memberRoleMap[member.user.id] || []
          const matchingRoles = serverRoles.filter(r => memRoles.includes(r.id))
          hoverTimeoutRef.current = setTimeout(() => {
            setHoveredMemberPopover({
              user: member.user,
              avatarDecoration: memberDeco,
              profileEffect: memberEffect,
              roleName: memberRole?.name,
              roleColor: memberRole?.color,
              roles: matchingRoles,
              isCreator,
              bio: memberBio,
              pronouns: memberPronouns,
              clanTag: memberClanTag,
              clanTagColor: memberClanTagColor,
              activeGame,
              activeGameIconUrl: gameIconOf(activeGameObj),
              activeGameStartedAt,
              isVoiceUser,
              userPresenceStatus,
              isOnline,
              customStatus: validCustomStatus,
              bannerCustom: memberBannerCustom,
              bannerPreset: memberBannerPreset,
              badge: memberBadge,
              rect: {
                top: rect.top,
                left: rect.left,
                height: rect.height,
                bottom: rect.bottom
              }
            })
          }, 200)
        }}
        onMouseLeave={() => {
          if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current)
          hoverTimeoutRef.current = setTimeout(() => {
            setHoveredMemberPopover(null)
          }, 150)
        }}
      >
        <div className="member-avatar-container" style={{ position: 'relative' }}>
          <div
            className="member-avatar"
            style={{
              background: member.user.avatar_url ? undefined : avatarColor(member.user.display_name),
              color: member.user.avatar_url ? undefined : '#1b1524'
            }}
          >
            {member.user.avatar_url ? (
              <img src={member.user.avatar_url} alt={member.user.display_name} loading="lazy" decoding="async" />
            ) : (
              member.user.display_name.slice(0, 1).toUpperCase()
            )}
          </div>
          {memberDeco && memberDeco !== 'none' && (
            <AvatarDecoration decorationId={memberDeco} />
          )}
          {ctx.offline ? (
            <span className="member-status-dot is-sleeping" aria-hidden="true">
              <BatMascot size={13} sleeping face="#6E6282" ear="#3D3350" />
            </span>
          ) : (
            <span className={`member-status-dot ${userPresenceStatus} ${isVoiceUser ? 'voice-active' : ''}`}>
              <StatusGlyph status={userPresenceStatus} size={12} inverted={userPresenceStatus !== 'invisible' && userPresenceStatus !== 'offline'} />
            </span>
          )}
        </div>
        <div className="member-info">
          <div className="member-name-row">
            <span
              className={`member-name ${memberNameEffect && memberNameEffect !== 'none' ? `name-effect-${memberNameEffect}` : ''}`}
              title={member.user.display_name}
              style={{ color: (memberNameEffect && memberNameEffect !== 'none') ? undefined : (memberRole?.color || (isCreator ? '#f59e0b' : 'var(--text-primary)')), ...nameFontStyle(resolveNameFontId(member.user.id, user.id, myNameFont, presenceData)) }}
            >
              {member.user.display_name}
            </span>

            {memberBadge && memberBadge !== 'none' && (
              <CommunityBadge badgeId={memberBadge} size={14} />
            )}


            {memberClanTag && (
              <span 
                className="member-clan-tag" 
                style={{ 
                  color: memberClanTagColor, 
                  borderColor: `${memberClanTagColor}55`, 
                  background: `${memberClanTagColor}15` 
                }}
              >
                [{memberClanTag}]
              </span>
            )}

            {/* Cargo: dentro do grupo do próprio cargo ele não se repete; fora, só um escudinho na cor do cargo */}
            {isCreator ? (
              // a moedinha de líder já mostra a coroa: não repetir
              !ctx.inCreatorGroup && memberBadge !== 'owner' && (
                <span className="member-role-mark creator" title="Dono do espaço" aria-label="Dono do espaço">
                  <CrownIcon style={{ width: '12px', height: '12px' }} />
                </span>
              )
            ) : memberRole && memberRole.id !== ctx.groupRoleId ? (
              <span
                className="member-role-mark"
                style={{ color: roleInk(memberRole.color) }}
                title={memberRole.name}
                aria-label={`Cargo: ${memberRole.name}`}
              >
                <ShieldIcon style={{ width: '12px', height: '12px' }} />
              </span>
            ) : null}
          </div>

          {/* Atividade numa linha discreta, sem caixa: o nome continua sendo o destaque */}
          {activeGame ? (
            <span
              className="member-activity"
              style={{ '--game-color': getGameBrandColor(activeGame) } as React.CSSProperties}
              title={`Jogando ${activeGame}${activeGameStartedAt ? ` • ${formatGameDuration(activeGameStartedAt)}` : ''}${isVoiceUser ? ' • em chamada' : ''}`}
            >
              <span className="member-activity-logo">
                <GameLogo gameName={activeGame} iconUrl={gameIconOf(activeGameObj)} size={12} />
              </span>
              <span className="member-activity-text">
                Jogando <strong>{activeGame}</strong>
                {activeGameStartedAt ? ` · ${shortGameDuration(activeGameStartedAt)}` : ''}
              </span>
              {isVoiceUser && (
                <span className="member-activity-voice" title="Em chamada de voz">
                  <VolumeIcon style={{ width: '11px', height: '11px' }} />
                </span>
              )}
            </span>
          ) : validCustomStatus ? (
            <span className="member-status-text custom" title={validCustomStatus}>
              {validCustomStatus}
            </span>
          ) : isVoiceUser ? (
            <span className="member-voice-pill">
              <VolumeIcon style={{ width: '11px', height: '11px', flexShrink: 0 }} />
              <span>Em chamada{voiceChannelNameOf.get(member.user.id) ? ` · ${voiceChannelNameOf.get(member.user.id)}` : ''}</span>
              {userPresenceStatus === 'idle' && <span className="member-status-sub-idle">• Ausente</span>}
              {userPresenceStatus === 'dnd' && <span className="member-status-sub-dnd">• Não perturbe</span>}
            </span>
          ) : userPresenceStatus === 'idle' ? (
            <span className="member-status-text status-idle">
              Ausente
            </span>
          ) : userPresenceStatus === 'dnd' ? (
            <span className="member-status-text status-dnd">
              Não perturbe
            </span>
          ) : null}
        </div>
      </div>
    )
  }

  // Role Hierarchy Categorization
  const { creatorOnlineMembers, roleBuckets, unassignedOnlineMembers } = React.useMemo(() => {
    const creatorOnline: any[] = []
    const buckets: { role: ServerRole; members: any[] }[] = []
    const unassigned: any[] = []

    // Como no Discord: só cargos marcados "exibir separadamente" viram grupo; o resto fica em "Online"
    const spaceRoles = sortRoles(serverRoles || []).filter(r => !r.isEveryone && r.hoist)
    spaceRoles.forEach(r => {
      buckets.push({ role: r, members: [] })
    })

    onlineList.forEach(m => {
      if (m.user.id === currentSpace.creator_id) {
        creatorOnline.push(m)
        return
      }
      const hoistedRole = getHoistedRole(serverRoles || [], memberRoleMap[m.user.id] || [])
      const targetBucket = hoistedRole ? buckets.find(b => b.role.id === hoistedRole.id) : null
      if (targetBucket) {
        targetBucket.members.push(m)
      } else {
        unassigned.push(m)
      }
    })

    return {
      creatorOnlineMembers: creatorOnline,
      roleBuckets: buckets,
      unassignedOnlineMembers: unassigned
    }
  }, [onlineList, serverRoles, memberRoleMap, currentSpace.creator_id])

  // Search Filtering
  const cleanQuery = searchQuery.trim().toLowerCase()
  const matchesSearch = React.useCallback((m: any) => {
    if (!cleanQuery) return true
    const name = (m?.user?.display_name || '').toLowerCase()
    const highestRole = getUserHighestRole(currentSpace.id, m?.user?.id)
    const roleName = (highestRole?.name || '').toLowerCase()
    return name.includes(cleanQuery) || roleName.includes(cleanQuery)
  }, [cleanQuery, currentSpace.id, getUserHighestRole])

  const filteredCreator = React.useMemo(() => creatorOnlineMembers.filter(matchesSearch), [creatorOnlineMembers, matchesSearch])
  const filteredBuckets = React.useMemo(() => roleBuckets.map(b => ({
    ...b,
    members: b.members.filter(matchesSearch)
  })).filter(b => b.members.length > 0), [roleBuckets, matchesSearch])
  const filteredUnassigned = React.useMemo(() => unassignedOnlineMembers.filter(matchesSearch), [unassignedOnlineMembers, matchesSearch])
  const filteredOffline = React.useMemo(() => offlineList.filter(matchesSearch), [offlineList, matchesSearch])

  const totalFiltered = filteredCreator.length + filteredBuckets.reduce((acc, b) => acc + b.members.length, 0) + filteredUnassigned.length + filteredOffline.length

  const hasOnlineGroups = filteredCreator.length > 0 || filteredBuckets.length > 0

  return (
    <aside
      className={`members-sidebar${isPeek ? ' is-peek' : ''}`}
      onMouseEnter={onPeekEnter}
      onMouseLeave={onPeekLeave}
    >
      {sideCall && <SideCallCard call={sideCall} />}

      {/* Sleek Top Header with Count, Search & Invite */}
      <div className="members-sidebar-top">
        <div className="members-sidebar-top-header">
          <div className="members-top-title-row">
            <span className="members-top-title">A galera</span>
            <span className="members-total-count-pill">{spaceMembers.length}</span>
          </div>
          <div className="members-top-actions">
            <button
              type="button"
              className={`members-search-toggle-btn ${isSearchOpen || searchQuery ? 'active' : ''}`}
              onClick={handleToggleSearch}
              title={isSearchOpen ? 'Fechar busca' : 'Filtrar membros'}
            >
              <SearchIcon className="members-search-icon" style={{ width: '13px', height: '13px' }} />
            </button>

            <button
              type="button"
              className="members-quick-invite-btn"
              onClick={() => setSpaceForAddMembers(currentSpace)}
              title="Convidar amigos para o espaço"
            >
              <UserPlusIcon style={{ width: '13px', height: '13px' }} />
              <span>Convidar</span>
            </button>
          </div>
        </div>

        <div className={`members-expandable-search ${(isSearchOpen || searchQuery) ? 'open' : ''}`}>
          <div className="members-search-box">
            <SearchIcon style={{ width: '12px', height: '12px' }} />
            <input
              ref={searchInputRef}
              type="text"
              className="members-search-input"
              placeholder="Filtrar membros..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Escape') {
                  setSearchQuery('')
                  setIsSearchOpen(false)
                }
              }}
            />
            {searchQuery && (
              <button
                type="button"
                className="members-search-clear"
                onClick={() => {
                  setSearchQuery('')
                  searchInputRef.current?.focus()
                }}
                title="Limpar filtro"
              >
                ✕
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="members-sidebar-inner">
        {/* Empty search result message */}
        {cleanQuery && totalFiltered === 0 && (
          <div className="members-empty-search">
            <SearchIcon style={{ width: '22px', height: '22px', opacity: 0.4 }} />
            <span>Nenhum membro encontrado para "{searchQuery}"</span>
          </div>
        )}

        {totalFiltered - filteredOffline.length > 0 && (
          <h2 className="side-mood">
            <BatMascot size={28} awake face="#FF6B52" ear="#1B1524" eye="#FFF6EF" />
            <span>Online</span>
            <small>{totalFiltered - filteredOffline.length}</small>
          </h2>
        )}

        {/* 1. Creator / Owner Group */}
        {filteredCreator.length > 0 && (
          <div className="members-group-section">
            <GroupTag label="Dono" count={filteredCreator.length} color="#ffd166" icon={<CrownIcon />} collapsed={Boolean(collapsedSections['creator']) && !cleanQuery} onToggle={() => toggleSection('creator')} />
            {(!collapsedSections['creator'] || cleanQuery) && (
              <div className="members-list">
                {filteredCreator.map(m => renderCard(m, { inCreatorGroup: true }))}
              </div>
            )}
          </div>
        )}

        {/* 2. Custom Server Roles */}
        {filteredBuckets.map(b => {
          const isCollapsed = collapsedSections[`role-${b.role.id}`] && !cleanQuery
          return (
            <div key={b.role.id} className="members-group-section">
              <GroupTag label={b.role.name} count={b.members.length} color={b.role.color || '#8fb8ff'} collapsed={Boolean(isCollapsed)} onToggle={() => toggleSection(`role-${b.role.id}`)} />
              {!isCollapsed && (
                <div className="members-list">
                  {b.members.map(m => renderCard(m, { groupRoleId: b.role.id }))}
                </div>
              )}
            </div>
          )
        })}

        {/* 3. Online Members without special role */}
        {filteredUnassigned.length > 0 && (
          <div className="members-group-section">
            {hasOnlineGroups && (
              <GroupTag label="Disponível" count={filteredUnassigned.length} color="#7bd14b" collapsed={Boolean(collapsedSections['online']) && !cleanQuery} onToggle={() => toggleSection('online')} />
            )}
            {(!hasOnlineGroups || !collapsedSections['online'] || cleanQuery) && (
              <div className="members-list">
                {filteredUnassigned.map(m => renderCard(m))}
              </div>
            )}
          </div>
        )}

        {/* 4. Offline Members */}
        {filteredOffline.length > 0 && (
          <div className="members-group-section offline">
            <div
              className="members-group-header calm"
              onClick={() => toggleSection('offline')}
            >
              <div className="members-group-header-left">
                <BatMascot size={28} sleeping face="#6E6282" ear="#3D3350" />
                <span className="members-group-title">Dormindo</span>
                <small>{filteredOffline.length}</small>
              </div>
            </div>
            {(!collapsedSections['offline'] || cleanQuery) && (() => {
              const shown = visibleOfflineMembers(filteredOffline, showAllOffline, Boolean(cleanQuery))
              const hiddenCount = filteredOffline.length - shown.length
              return (
                <div className="members-list">
                  {shown.map(m => renderCard(m, { offline: true }))}
                  {hiddenCount > 0 ? (
                    <button type="button" className="members-show-more" onClick={() => setShowAllOffline(true)} aria-label={`Mostrar mais ${hiddenCount} offline`}>
                      <span className="members-more-faces" aria-hidden="true">
                        {filteredOffline.slice(shown.length, shown.length + 5).map(m => (
                          <span key={m.user.id} style={{ background: avatarColor(m.user.display_name) }}>
                            {m.user.avatar_url ? <img src={m.user.avatar_url} alt="" loading="lazy" decoding="async" /> : m.user.display_name.slice(0, 1).toUpperCase()}
                          </span>
                        ))}
                      </span>
                      <span className="members-more-count">+{hiddenCount}</span>
                      <span className="members-more-link">ver todos</span>
                    </button>
                  ) : showAllOffline && !cleanQuery && filteredOffline.length > OFFLINE_PREVIEW_COUNT + 2 ? (
                    <button type="button" className="members-show-more" onClick={() => setShowAllOffline(false)}>
                      Mostrar menos
                    </button>
                  ) : null}
                </div>
              )
            })()}
          </div>
        )}

        {spaceMembers.length === 0 && (
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', padding: '16px 8px', textAlign: 'center' }}>
            Nenhum membro encontrado.
          </div>
        )}
      </div>
    </aside>
  )
})

export const MembersSidebar = React.memo(function MembersSidebar(props: MembersSidebarProps) {
  const storeSpaceMembers = useSpacesStore((s) => s.spaceMembers)
  const storeSpaceChannels = useSpacesStore((s) => s.spaceChannels)
  const storeSpaceVoiceUsers = useSpacesStore((s) => s.spaceVoiceUsers)

  if (!props.isVisible || !props.currentSpace) return null

  const spaceMembers = props.spaceMembers ?? storeSpaceMembers
  const spaceChannels = props.spaceChannels ?? storeSpaceChannels
  const spaceVoiceUsers = props.spaceVoiceUsers ?? storeSpaceVoiceUsers

  return (
    <MembersSidebarInner
      {...props}
      currentSpace={props.currentSpace}
      spaceMembers={spaceMembers}
      spaceChannels={spaceChannels}
      spaceVoiceUsers={spaceVoiceUsers}
    />
  )
})
