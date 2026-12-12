import React, { memo } from 'react'
import { createPortal } from 'react-dom'
import type { FormEvent } from 'react'
import type { User } from '@supabase/supabase-js'
import type { VoiceParticipant } from '../../lib/useVoiceChannel'
import type { Space, Channel, Page, RolePermissions, ServerRole } from '../../types'
import { UnifiedUserProfileFooter } from './UnifiedUserProfileFooter'
import { useSpacesStore } from '../../stores/useSpacesStore'
import { useUIStore } from '../../stores/useUIStore'
import { useVoiceStore } from '../../stores/useVoiceStore'
import { SPACE_SETTINGS_PERMISSIONS } from '../../lib/permissions'
import { isMusicBotIdentity, isMusicBotIdle } from '../../lib/musicBotState'
import { useMusicBotStore } from '../../stores/useMusicBotStore'
import { SERVER_BANNER_PRESETS } from '../../lib/formatters'
import { MusicBotMiniPlayer } from './MusicBotMiniPlayer'
import { useHoverPeek } from '../../hooks/useHoverPeek'
import { PanelLeftCloseIcon } from '../icons'
import {
  BellIcon,
  BellOffIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CrownIcon,
  HashtagIcon,
  MegaphoneIcon,
  HeadphonesOffIcon,
  LogOutIcon,
  MessageSquareIcon,
  MicOffIcon,
  PhoneOffIcon,
  PlusIcon,
  ScreenIcon,
  SearchIcon,
  UserIcon,
  UserPlusIcon,
  SlidersIcon,
  PlayIcon,
  UsersIcon,
  VolumeIcon
} from '../icons'
import { AvatarDecoration } from '../AvatarDecoration'
import { nameFontStyle, resolveNameFontId } from '../../lib/nameFonts'
import { useNameFontStore } from '../../stores/useNameFontStore'
import { CallElapsed } from '../voice/CallHeaderMeta'
import { BatMascot } from '../icons/EchoLogo'
import { pttKeyLabel } from '../../lib/pttKey'

/**
 * Quantos membros do espaço estão por aí agora (para o "25 membros · 3 online" do topo): você, se não estiver
 * invisível, e quem tem presença ativa e não está invisível.
 */
/** O morcego dos títulos da lista: de olhos abertos nas salas de voz, piscando nos outros */
function TitleBat({ awake = false }: { awake?: boolean }) {
  return <BatMascot className="title-bat" size={24} awake={awake} face="#FF6B52" ear="#1B1524" eye={awake ? '#FFF6EF' : '#1B1524'} />
}

export function countOnlineMembers(members: any[], presenceData: Record<string, any> | undefined, myId: string): number {
  let count = 0
  for (const m of members) {
    const id = m?.user?.id || m?.id
    if (!id) continue
    const pres = presenceData?.[id]
    if (id === myId) {
      if (pres?.presence_status !== 'invisible') count++
    } else if (pres && pres.presence_status !== 'invisible' && pres.presence_status !== 'offline') {
      count++
    }
  }
  return count
}

export interface ChannelsSidebarProps {
  spaces?: Space[]
  expandedSpace?: string | null
  user: User
  profileDisplayName: string
  profileAvatarUrl: string
  presenceStatus: 'online' | 'idle' | 'dnd' | 'invisible'
  showStatusMenu: boolean
  setShowStatusMenu: (val: boolean) => void
  updatePresenceStatus: (val: 'online' | 'idle' | 'dnd' | 'invisible') => void
  theme: string
  toggleTheme: () => void
  setPage: (page: Page) => void
  /** A tela dos espaços está à mostra? Em outra tela (Configurações, Amigos…) a barra fica oculta, mas montada. */
  isActive?: boolean
  setShowWhatsNewModal: (val: boolean) => void
  onSignOut: () => void
  myGamePresence?: { name: string; icon: string; startedAt: number } | null
  avatarDecoration?: string | null
  setAddSpaceModalTab: (tab: 'options' | 'create' | 'join') => void
  setShowAddSpaceModal: (val: boolean) => void
  showServerDropdown: boolean
  setShowServerDropdown: React.Dispatch<React.SetStateAction<boolean>>
  openSpaceSettings: (space: Space) => void
  setChannelForInvite: (val: { channel: Channel; space: Space } | null) => void
  setSpaceForAddMembers: (space: Space) => void
  showNewChannel: string | null
  setShowNewChannel: (spaceId: string | null) => void
  newChannelName: string
  setNewChannelName: (name: string) => void
  newChannelType: 'text' | 'voice'
  setNewChannelType: (type: 'text' | 'voice') => void
  newChannelCategory: string
  setNewChannelCategory: (cat: string) => void
  createChannel: (e: FormEvent, spaceId: string) => void
  mutedSpaces: Set<string>
  toggleMuteSpace: (spaceId: string) => void
  handleLeaveSpace: (space: Space) => void
  channelSearchQuery: string
  setChannelSearchQuery: (q: string) => void
  channelSearchInputRef?: React.RefObject<HTMLInputElement | null>
  collapsedCategories: Set<string>
  toggleCategoryCollapse: (spaceId: string, category: string) => void
  spaceChannels?: Record<string, Channel[]>
  unreadChannels?: Set<string>
  selectedChannel?: Channel | null
  setSelectedChannel?: (ch: Channel | null) => void
  spaceVoiceUsers?: Record<string, any[]>
  activeVoiceChannelId?: string | null
  participants?: VoiceParticipant[]
  handleJoinVoice?: (channelId: string, spaceId: string) => void
  handleLeaveVoice?: () => void
  isPttMode?: boolean
  pttKey?: string
  isPttActive?: boolean
  isVoiceReconnecting?: boolean
  activeVoiceChannel?: Channel | null
  currentSpace: Space | null
  rtcStats?: any
  isMuted?: boolean
  handleToggleMute?: () => void
  isDeafened?: boolean
  handleToggleDeafen?: () => void
  setShowSoundboardModal?: (val: boolean) => void
  isRecordingCall?: boolean
  startCallRecording?: () => void
  stopCallRecording?: () => void
  recordingDuration?: number
  canUserDo: (spaceId: string, userId: string, perm: keyof RolePermissions) => boolean
  canViewChannel?: (channel: Channel, userId: string) => boolean
  setVolumeControlUser: (user: any) => void
  /** Volume que só eu ouço, por pessoa (0 a 200) */
  userVolumes?: Record<string, number>
  setUserVolumes?: (v: Record<string, number>) => void
  spaceMembers?: any[]
  isConnected: boolean
  showToast: (title: string, message: string, type?: any) => void
  newChannelIsPrivate?: boolean
  setNewChannelIsPrivate?: (isPrivate: boolean) => void
  newChannelAllowedRoles?: string[]
  setNewChannelAllowedRoles?: React.Dispatch<React.SetStateAction<string[]>>
  newChannelIsWelcome?: boolean
  setNewChannelIsWelcome?: (isWelcome: boolean) => void
  serverRoles?: ServerRole[]
  memberRoleMap?: Record<string, string[]>
  onWatchStream?: (channel: Channel, userId: string) => void
  onInspectMember?: (member: any) => void
  onOpenDM?: (userId: string) => void
  presenceData?: Record<string, any>
  moveParticipant?: (userId: string, targetChannelId: string, targetChannelName?: string) => Promise<boolean>
  serverMuteParticipant?: (userId: string) => Promise<boolean>
  disconnectParticipant?: (userId: string) => Promise<boolean>
  isPiPActive?: boolean
  setIsPiPActive?: (val: boolean) => void
  activeScreenSharers?: VoiceParticipant[]
  sidebarLayout?: 'glass' | 'classic'
}

export const ChannelsSidebar = memo(function ChannelsSidebar(props: ChannelsSidebarProps) {
  const myNameFont = useNameFontStore((s) => s.fontId)
  const botIdle = useMusicBotStore((s) => isMusicBotIdle(s.state))
  const storeSpaces = useSpacesStore((s) => s.spaces)
  const storeExpandedSpace = useSpacesStore((s) => s.expandedSpace)
  const storeSpaceChannels = useSpacesStore((s) => s.spaceChannels)
  const storeSelectedChannel = useSpacesStore((s) => s.selectedChannel)
  const storeSetSelectedChannel = useSpacesStore((s) => s.setSelectedChannel)
  const storeUnreadChannels = useSpacesStore((s) => s.unreadChannels)
  const storeSpaceVoiceUsers = useSpacesStore((s) => s.spaceVoiceUsers)
  const storeSpaceMembers = useSpacesStore((s) => s.spaceMembers)

  const spaces = props.spaces ?? storeSpaces
  const expandedSpace = props.expandedSpace !== undefined ? props.expandedSpace : storeExpandedSpace
  const spaceChannels = props.spaceChannels ?? storeSpaceChannels
  const selectedChannel = props.selectedChannel !== undefined ? props.selectedChannel : storeSelectedChannel
  const setSelectedChannel = props.setSelectedChannel ?? storeSetSelectedChannel
  const unreadChannels = props.unreadChannels ?? storeUnreadChannels
  const spaceVoiceUsers = props.spaceVoiceUsers ?? storeSpaceVoiceUsers
  const spaceMembers = props.spaceMembers ?? storeSpaceMembers
  const sidebarLayout = props.sidebarLayout || 'glass'

  const {
    user,
    profileDisplayName,
    profileAvatarUrl,
    presenceStatus,
    showStatusMenu,
    setShowStatusMenu,
    updatePresenceStatus,
    theme,
    toggleTheme,
    setPage,
    isActive = true,
    setShowWhatsNewModal,
    onSignOut,
    myGamePresence,
    avatarDecoration,
    setAddSpaceModalTab,
    setShowAddSpaceModal,
    showServerDropdown,
    setShowServerDropdown,
    openSpaceSettings,
    setChannelForInvite,
    setSpaceForAddMembers,
    showNewChannel,
    setShowNewChannel,
    newChannelName,
    setNewChannelName,
    newChannelType,
    setNewChannelType,
    newChannelCategory,
    setNewChannelCategory,
    createChannel,
    mutedSpaces,
    toggleMuteSpace,
    handleLeaveSpace,
    channelSearchQuery,
    setChannelSearchQuery,
    channelSearchInputRef,
    collapsedCategories,
    toggleCategoryCollapse,
    activeVoiceChannelId: propActiveVoiceChannelId,
    participants: propParticipants,
    handleJoinVoice: propHandleJoinVoice,
    handleLeaveVoice: propHandleLeaveVoice,
    isPttMode = false,
    pttKey = '',
    isPttActive: propIsPttActive,
    isVoiceReconnecting: propIsVoiceReconnecting,
    activeVoiceChannel: propActiveVoiceChannel,
    currentSpace: _currentSpace,
    rtcStats: propRtcStats,
    isMuted: propIsMuted,
    handleToggleMute: propHandleToggleMute,
    isDeafened: propIsDeafened,
    handleToggleDeafen: propHandleToggleDeafen,
    setShowSoundboardModal,
    canUserDo,
    setVolumeControlUser,
    userVolumes = {},
    setUserVolumes,
    isConnected,
    showToast,
    newChannelIsPrivate,
    setNewChannelIsPrivate,
    newChannelAllowedRoles,
    setNewChannelAllowedRoles,
    newChannelIsWelcome,
    setNewChannelIsWelcome,
    serverRoles,
    canViewChannel,
    onWatchStream,
    onInspectMember,
    onOpenDM,
    presenceData,
    moveParticipant,
    serverMuteParticipant,
    disconnectParticipant,
    isPiPActive,
    setIsPiPActive,
    activeScreenSharers
  } = props
  const storeParticipants = useVoiceStore((s) => s.participants)
  const storeActiveVoiceChannelId = useVoiceStore((s) => s.activeVoiceChannelId)
  const storeActiveVoiceChannel = useVoiceStore((s) => s.activeVoiceChannel)
  const storeMuted = useVoiceStore((s) => s.isMuted)
  const storeDeafened = useVoiceStore((s) => s.isDeafened)
  const storePttActive = useVoiceStore((s) => s.isPttActive)
  const storeRtcStats = useVoiceStore((s) => s.rtcStats)
  const storeReconnecting = useVoiceStore((s) => s.isVoiceReconnecting || s.isVoiceNetworkUnstable)
  const storeToggleMute = useVoiceStore((s) => s.handleToggleMute)
  const storeToggleDeafen = useVoiceStore((s) => s.handleToggleDeafen)
  const storeJoinVoice = useVoiceStore((s) => s.handleJoinVoice)
  const storeLeaveVoice = useVoiceStore((s) => s.handleLeaveVoice)

  const participants = propParticipants ?? storeParticipants
  const activeVoiceChannelId = propActiveVoiceChannelId ?? storeActiveVoiceChannelId
  const activeVoiceChannel = propActiveVoiceChannel ?? storeActiveVoiceChannel
  const isMuted = propIsMuted ?? storeMuted
  const isDeafened = propIsDeafened ?? storeDeafened
  const isPttActive = propIsPttActive ?? storePttActive
  const rtcStats = propRtcStats ?? storeRtcStats
  const isVoiceReconnecting = propIsVoiceReconnecting ?? storeReconnecting
  const handleToggleMute = propHandleToggleMute ?? storeToggleMute
  const handleToggleDeafen = propHandleToggleDeafen ?? storeToggleDeafen
  const handleJoinVoice = propHandleJoinVoice ?? storeJoinVoice
  const handleLeaveVoice = propHandleLeaveVoice ?? storeLeaveVoice
  const [voiceUserMenu, setVoiceUserMenu] = React.useState<{
    participant: any
    channel: Channel
    isSharer: boolean
    x: number
    y: number
  } | null>(null)
  const [dragOverVoiceChannelId, setDragOverVoiceChannelId] = React.useState<string | null>(null)
  const [isMoveSubmenuOpen, setIsMoveSubmenuOpen] = React.useState(false)

  React.useEffect(() => {
    setIsMoveSubmenuOpen(false)
  }, [voiceUserMenu])

  // O menu é desenhado em document.body: ao sair da tela dos espaços a barra some, mas ele ficaria na tela
  React.useEffect(() => {
    if (!isActive) setVoiceUserMenu(null)
  }, [isActive])

  React.useEffect(() => {
    if (!voiceUserMenu) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setVoiceUserMenu(null)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [voiceUserMenu])

  const serverHeaderRef = React.useRef<HTMLDivElement | null>(null)

  React.useEffect(() => {
    if (!showServerDropdown) return
    const handleClickOutside = (e: MouseEvent) => {
      if (serverHeaderRef.current && !serverHeaderRef.current.contains(e.target as Node)) {
        setShowServerDropdown(false)
      }
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowServerDropdown(false)
    }
    window.addEventListener('mousedown', handleClickOutside)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('mousedown', handleClickOutside)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [showServerDropdown, setShowServerDropdown])
  const [sidebarWidth, setSidebarWidth] = React.useState<number>(() => {
    const saved = localStorage.getItem('echo-channels-sidebar-width')
    if (saved) {
      const parsed = parseInt(saved, 10)
      if (!isNaN(parsed) && parsed >= 190 && parsed <= 400) {
        return parsed
      }
    }
    return 240
  })

  const [isResizing, setIsResizing] = React.useState(false)
  // Recolher a barra de canais: sobra uma tirinha na borda. Passar o mouse nela espia a barra
  // (flutuando sobre o chat) e clicar fixa de novo. A escolha fica salva.
  const collapsed = useUIStore((s) => s.channelsSidebarCollapsed)
  // O App passa a própria ref (atalho Ctrl+K); sem ela, a busca ainda abre pelo menu
  const ownSearchRef = React.useRef<HTMLInputElement | null>(null)
  const searchInputRef = channelSearchInputRef ?? ownSearchRef
  const setChannelsSidebarCollapsed = useUIStore((s) => s.setChannelsSidebarCollapsed)
  const setSidebarOpen = React.useCallback((open: boolean) => {
    setChannelsSidebarCollapsed(!open)
  }, [setChannelsSidebarCollapsed])
  const railPeek = useHoverPeek(!collapsed, setSidebarOpen, { openDelay: 120, closeDelay: 500 })

  const handleMouseDownResize = React.useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    setIsResizing(true)
    const startX = e.clientX
    const startWidth = sidebarWidth

    const onMouseMove = (moveEvent: MouseEvent) => {
      const delta = moveEvent.clientX - startX
      const newWidth = Math.max(190, Math.min(400, startWidth + delta))
      setSidebarWidth(newWidth)
      document.body.style.cursor = 'col-resize'
      document.body.style.userSelect = 'none'
    }

    const onMouseUp = (upEvent: MouseEvent) => {
      const delta = upEvent.clientX - startX
      const finalWidth = Math.max(190, Math.min(400, startWidth + delta))
      setSidebarWidth(finalWidth)
      localStorage.setItem('echo-channels-sidebar-width', String(finalWidth))
      setIsResizing(false)
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', onMouseUp)
    }

    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', onMouseUp)
  }, [sidebarWidth])

  const handleDoubleClickReset = React.useCallback(() => {
    setSidebarWidth(240)
    localStorage.setItem('echo-channels-sidebar-width', '240')
  }, [])

  const activeSpace = spaces.find(s => s.id === expandedSpace) || spaces[0] || null

  if (!activeSpace) {
    return (
      <aside 
        className={`sidebar channels-sidebar ${sidebarLayout === 'classic' ? 'echo-layout-classic' : 'echo-layout-glass'} channels-sidebar-empty ${isResizing ? 'is-resizing' : ''}`}
        style={{ width: `${sidebarWidth}px`, minWidth: `${sidebarWidth}px`, maxWidth: `${sidebarWidth}px` }}
      >
                <div className="empty-servers-prompt">
                  <div className="empty-servers-icon">
                    <UsersIcon style={{ width: '40px', height: '40px', color: 'var(--text-muted)', opacity: 0.6 }} />
                  </div>
                  <h3>Nenhum espaço encontrado</h3>
                  <p>Crie sua própria comunidade gamer ou explore espaços públicos.</p>
                  <button 
                    type="button" 
                    className="empty-create-server-btn"
                    onClick={() => { setAddSpaceModalTab('options'); setShowAddSpaceModal(true) }}
                  >
                    ＋ Criar um Espaço
                  </button>
                </div>
                <UnifiedUserProfileFooter
                  displayName={profileDisplayName}
                  avatarUrl={profileAvatarUrl}
                  presenceStatus={presenceStatus}
                  showStatusMenu={showStatusMenu}
                  setShowStatusMenu={setShowStatusMenu}
                  updatePresenceStatus={updatePresenceStatus}
                  theme={theme}
                  toggleTheme={toggleTheme}
                  onOpenSettings={() => setPage('Configurações')}
                  onOpenWhatsNew={() => setShowWhatsNewModal(true)}
                  onSignOut={onSignOut}
                  myGamePresence={myGamePresence}
                  avatarDecoration={avatarDecoration}
                />
                <div
                  className={`channels-sidebar-resizer ${isResizing ? 'active' : ''}`}
                  onMouseDown={handleMouseDownResize}
                  onDoubleClick={handleDoubleClickReset}
                  title="Arraste para redimensionar a barra lateral (Duplo clique para redefinir)"
                />
              </aside>
            )
          }

          const channels = spaceChannels[activeSpace.id] ?? []
          // canUserDo já considera dono, administrador e o @everyone
          const canMove = canUserDo(activeSpace.id, user.id, 'moveMembers')
          const canMute = canUserDo(activeSpace.id, user.id, 'muteMembers')
          const canDisconnect = canUserDo(activeSpace.id, user.id, 'disconnectMembers')
          const canOpenSpaceSettings = SPACE_SETTINGS_PERMISSIONS.some(p => canUserDo(activeSpace.id, user.id, p))
          const canCreateInvite = canUserDo(activeSpace.id, user.id, 'createInvite')

          // Mesma regra do banco: Ver Canais + cargos liberados nos privados (o banco já nem devolve os outros)
          const visibleChannels = channels.filter(ch => canViewChannel ? canViewChannel(ch, user.id) : true)

          const voiceChannels = visibleChannels.filter(ch => ch.type === 'voice')

          const filteredChannels = visibleChannels.filter(ch => !channelSearchQuery.trim() || ch.name.toLowerCase().includes(channelSearchQuery.toLowerCase()))

          const isViewingActiveVoiceChannel = Boolean(
            activeVoiceChannelId &&
            selectedChannel &&
            selectedChannel.id === activeVoiceChannelId &&
            selectedChannel.type === 'voice'
          )

          // Grouping channels
          const categoriesMap: Record<string, Channel[]> = {}
          const uncategorizedText: Channel[] = []
          const uncategorizedVoice: Channel[] = []

          filteredChannels.forEach(ch => {
            if (ch.category && ch.category.trim()) {
              const cat = ch.category.trim()
              if (!categoriesMap[cat]) categoriesMap[cat] = []
              categoriesMap[cat].push(ch)
            } else if (ch.type === 'text') {
              uncategorizedText.push(ch)
            } else {
              uncategorizedVoice.push(ch)
            }
          })

          const categoryEntries = Object.entries(categoriesMap)

          const renderChannelNode = (ch: Channel) => {
            if (ch.type === 'text') {
              return (
                <button 
                  key={ch.id} 
                  type="button"
                  className={`channel-item ${selectedChannel?.id === ch.id ? 'active' : ''} ${unreadChannels.has(ch.id) ? 'unread' : ''}`} 
                  onClick={() => setSelectedChannel(ch)}
                >
                  <span className="ch-icon" title={ch.is_private ? "Canal Privado" : undefined}>
                    {!ch.is_private && (ch.is_announcement ? <MegaphoneIcon style={{ color: 'var(--accent-color)' }} /> : <HashtagIcon />)}
                    {ch.is_private && (
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.8 }}>
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                        <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                      </svg>
                    )}
                  </span>
                  <span className="channel-item-name">{ch.name}</span>
                  {ch.is_announcement && <span className="channel-badge-pill">Avisos</span>}
                  {unreadChannels.has(ch.id) && <span className="channel-unread-dot" />}
                  <span
                    className="channel-action-btn invite-btn"
                    title={`Convidar amigos para #${ch.name}`}
                    onClick={(e) => {
                      e.stopPropagation()
                      setChannelForInvite({ channel: ch, space: activeSpace })
                    }}
                  >
                    <UserPlusIcon style={{ width: '13px', height: '13px' }} />
                  </span>
                </button>
              )
            }

            const isActive = activeVoiceChannelId === ch.id
            let channelVoiceUsers: VoiceParticipant[]
            if (isActive) {
              const map = new Map<string, VoiceParticipant>()
              participants.forEach(p => map.set(p.userId, p))
              const spUsers = spaceVoiceUsers[ch.id] || []
              spUsers.forEach(p => {
                if (!map.has(p.userId)) map.set(p.userId, p)
              })
              channelVoiceUsers = Array.from(map.values())
            } else {
              const map = new Map<string, VoiceParticipant>()
              const spUsers = spaceVoiceUsers[ch.id] || []
              spUsers.forEach(p => {
                if (p.userId && (!user?.id || p.userId !== user.id)) {
                  map.set(p.userId, p)
                }
              })
              if (presenceData) {
                Object.values(presenceData).forEach((pres: any) => {
                  if (pres && pres.voice_channel_id === ch.id && pres.user_id && (!user?.id || pres.user_id !== user.id)) {
                    if (!map.has(pres.user_id)) {
                      map.set(pres.user_id, {
                        userId: pres.user_id,
                        displayName: pres.display_name || 'Membro',
                        avatarUrl: pres.avatar_url,
                        isSpeaking: false,
                        isMuted: !!pres.voice_is_muted,
                        isDeafened: !!pres.voice_is_deafened,
                        screenStream: undefined,
                        isScreenSharing: !!pres.voice_has_screen
                      })
                    }
                  }
                })
              }
              channelVoiceUsers = Array.from(map.values())
            }
            // O bot de música parado na sala (sem música nem fila) não aparece: só quando alguém pede uma música
            if (botIdle) channelVoiceUsers = channelVoiceUsers.filter(p => !isMusicBotIdentity(p.userId))

            return (
              <div 
                key={ch.id} 
                className={`voice-channel-node ${channelVoiceUsers.length > 0 ? 'has-users' : ''} ${isActive ? 'is-active-call' : ''} ${dragOverVoiceChannelId === ch.id ? 'drag-over-target' : ''}`}
                onDragOver={(e) => {
                  if (canMove) {
                    e.preventDefault()
                    e.dataTransfer.dropEffect = 'move'
                    if (dragOverVoiceChannelId !== ch.id) {
                      setDragOverVoiceChannelId(ch.id)
                    }
                  }
                }}
                onDragLeave={(e) => {
                  if (e.currentTarget.contains(e.relatedTarget as Node)) return
                  if (dragOverVoiceChannelId === ch.id) {
                    setDragOverVoiceChannelId(null)
                  }
                }}
                onDrop={(e) => {
                  if (!canMove) return
                  e.preventDefault()
                  setDragOverVoiceChannelId(null)
                  try {
                    const raw = e.dataTransfer.getData('text/echo-move-user')
                    if (!raw) return
                    const data = JSON.parse(raw)
                    if (!data.userId || data.fromChannelId === ch.id) return
                    moveParticipant?.(data.userId, ch.id, ch.name).then(ok => {
                      if (ok) showToast('Membro Movido', `${data.displayName} foi movido para o canal #${ch.name}.`, 'info')
                    })
                  } catch (error) { console.warn('[Voz] Falha ao mover o membro arrastado:', error) }
                }}
              >
                <button 
                  type="button"
                  className={`channel-item voice-item ${selectedChannel?.id === ch.id ? 'active' : ''} ${isActive ? 'in-voice' : ''}`} 
                  onClick={() => {
                    setSelectedChannel(ch)
                    if (activeVoiceChannelId !== ch.id || !isConnected) {
                      handleJoinVoice(ch.id, ch.space_id)
                    }
                  }}
                >
                  <span className="ch-icon" style={{ display: 'flex', alignItems: 'center', gap: '3px' }} title={ch.is_private ? "Canal de Voz Privado" : undefined}>
                    <VolumeIcon />
                    {ch.is_private && (
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.8 }}>
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                        <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                      </svg>
                    )}
                  </span>
                  <span className="channel-item-name">{ch.name}</span>
                  {/* Na sala em que você está: há quanto tempo você está na chamada */}
                  {isActive && isConnected && (
                    <span className="voice-room-elapsed" title="Tempo nesta chamada"><CallElapsed /></span>
                  )}
                  {(() => {
                    // Só a contagem: quem transmite já aparece com "● ao vivo" na própria linha
                    const count = channelVoiceUsers.length
                    const limit = ch.user_limit && ch.user_limit > 0 ? ch.user_limit : 0
                    if (!limit && count === 0) return null
                    return (
                      <span className={`voice-channel-limit-badge${count > 0 ? ' occupied' : ''}`}>
                        {limit ? `${count}/${limit}` : count}
                      </span>
                    )
                  })()}
                  <span
                    className="channel-action-btn invite-btn"
                    title={`Convidar amigos para a chamada ${ch.name}`}
                    onClick={(e) => {
                      e.stopPropagation()
                      setChannelForInvite({ channel: ch, space: activeSpace })
                    }}
                  >
                    <UserPlusIcon style={{ width: '13px', height: '13px' }} />
                  </span>
                </button>
                {channelVoiceUsers.length > 0 && (
                  <div className="sidebar-voice-users">
                    {channelVoiceUsers.map(p => {
                      // O bot de música aparece como mini player (o que toca, progresso, tocar/pausar e pular)
                      if (isMusicBotIdentity(p.userId) && user?.id) {
                        return <MusicBotMiniPlayer key={p.userId} channelId={ch.id} userId={user.id} />
                      }
                      const isSharer = Boolean(p.isScreenSharing || (p.screenStream && p.screenStream.getVideoTracks().length > 0))

                      const handleUserClick = (e: React.MouseEvent) => {
                        e.stopPropagation()
                        const target = e.currentTarget as HTMLElement
                        const rect = target.getBoundingClientRect()
                        const x = Math.min(window.innerWidth - 245, rect.right + 6)
                        const y = Math.min(window.innerHeight - 260, Math.max(8, rect.top - 6))
                        setVoiceUserMenu({
                          participant: p,
                          channel: ch,
                          isSharer,
                          x,
                          y
                        })
                      }

                      return (
                        <div 
                          key={p.userId} 
                          draggable={canMove}
                          onDragStart={(e) => {
                            if (!canMove) return
                            e.dataTransfer.setData('text/echo-move-user', JSON.stringify({
                              userId: p.userId,
                              displayName: p.displayName,
                              fromChannelId: ch.id
                            }))
                            e.dataTransfer.effectAllowed = 'move'
                          }}
                          className={`sidebar-voice-user ${p.isSpeaking ? 'speaking' : ''} ${isSharer ? 'has-sharer' : ''}`}
                          onClick={handleUserClick}
                          onContextMenu={(e) => {
                            e.preventDefault()
                            handleUserClick(e)
                          }}
                          style={{ cursor: canMove ? 'grab' : 'pointer' }}
                          title={isSharer ? `${p.displayName} (Transmitindo tela - Clique para opções ou assistir)` : `${p.displayName} (Clique para opções)`}
                        >
                          <div className={`sidebar-voice-avatar ${p.isSpeaking ? 'speaking-wave' : ''}`}>
                            {p.avatarUrl ? (
                              <img src={p.avatarUrl} alt={p.displayName} className="sidebar-avatar-img" />
                            ) : (
                              p.displayName.slice(0, 1).toUpperCase()
                            )}
                          </div>
                          {/* Quem transmite: "● ao vivo" embaixo do nome, sem selo; "Assistir" aparece ao passar o mouse */}
                          <span className="sidebar-voice-namestack">
                            <span className="sidebar-voice-name" style={nameFontStyle(resolveNameFontId(p.userId, user?.id ?? '', myNameFont, props.presenceData))}>{p.displayName}</span>
                            {isSharer && (
                              <span className="sidebar-voice-live"><i aria-hidden="true" />ao vivo</span>
                            )}
                          </span>
                          <div className="sidebar-voice-user-icons">
                            {isSharer && (
                              <button
                                type="button"
                                className="sidebar-watch-link"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  onWatchStream?.(ch, p.userId)
                                }}
                                title={`Assistir transmissão ao vivo de ${p.displayName}`}
                              >
                                <PlayIcon style={{ width: 13, height: 13 }} />
                                <span>Assistir</span>
                              </button>
                            )}
                            {p.isMuted && (
                              <span title="Microfone Silenciado" style={{ color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center' }}>
                                <MicOffIcon style={{ width: '13px', height: '13px' }} />
                              </span>
                            )}
                            {p.isDeafened && (
                              <span title="Áudio Silenciado (Ensurdecido)" style={{ color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center' }}>
                                <HeadphonesOffIcon style={{ width: '13px', height: '13px' }} />
                              </span>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          }

          const spaceBannerUrl = activeSpace.banner_url || (() => {
            try {
              const meta = JSON.parse(localStorage.getItem('echo-spaces-metadata') || '{}')
              return meta[activeSpace.id]?.banner_url || ''
            } catch {
              return ''
            }
          })()

          const spaceBannerTheme = activeSpace.banner_theme || (() => {
            try {
              const meta = JSON.parse(localStorage.getItem('echo-spaces-metadata') || '{}')
              return meta[activeSpace.id]?.banner_theme || (meta[activeSpace.id] as any)?.banner_preset || ''
            } catch {
              return ''
            }
          })() || (activeSpace as any).banner_preset || ''

          const bannerPreset = SERVER_BANNER_PRESETS.find(p => p.id === spaceBannerTheme)

          let spaceBannerBg: string | undefined = undefined
          let hasBanner = false

          if (spaceBannerUrl) {
            hasBanner = true
            spaceBannerBg = `url(${spaceBannerUrl})`
          } else if (bannerPreset) {
            hasBanner = true
            spaceBannerBg = bannerPreset.style
          } else if (spaceBannerTheme && spaceBannerTheme !== 'none') {
            if (spaceBannerTheme.startsWith('linear-gradient') || spaceBannerTheme.startsWith('radial-gradient')) {
              hasBanner = true
              spaceBannerBg = spaceBannerTheme
            } else if (spaceBannerTheme.startsWith('http') || spaceBannerTheme.startsWith('data:')) {
              hasBanner = true
              spaceBannerBg = `url(${spaceBannerTheme})`
            }
          }

          return (
            <>
            {collapsed && (
              <div
                className={`channels-rail${railPeek.peek ? ' is-active' : ''}`}
                aria-label="Canais do espaço (barra recolhida)"
                onMouseEnter={railPeek.triggerProps.onMouseEnter}
                onMouseLeave={railPeek.triggerProps.onMouseLeave}
                onClick={railPeek.triggerProps.onClick}
              >
                {/* A seta fica sempre à vista: passar o mouse nela mostra "Fixar", clicar traz a barra de volta */}
                <button
                  type="button"
                  className="channels-rail-pin"
                  onClick={(e) => { e.stopPropagation(); railPeek.triggerProps.onClick() }}
                  title="Fixar a barra de canais"
                  aria-label="Fixar a barra de canais"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polyline points="9 6 15 12 9 18" />
                  </svg>
                </button>
                <span className="channels-rail-divider" />

                {/* Os canais do espaço em miniatura: voz primeiro, depois texto */}
                <div className="channels-rail-list">
                  {[...visibleChannels.filter(c => c.type === 'voice'), ...visibleChannels.filter(c => c.type !== 'voice')].map((ch, i, all) => {
                    const isVoice = ch.type === 'voice'
                    const isSelected = selectedChannel?.id === ch.id
                    const isUnread = !isVoice && unreadChannels.has(ch.id)
                    const voiceCount = isVoice ? (spaceVoiceUsers[ch.id]?.length ?? 0) : 0
                    const inCall = isVoice && activeVoiceChannelId === ch.id
                    const hue = Array.from(ch.name).reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 17)
                    const initials = ch.name.replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || '#'
                    const startsText = !isVoice && i > 0 && all[i - 1].type === 'voice'
                    return (
                      <React.Fragment key={ch.id}>
                        {startsText && <span className="channels-rail-divider" />}
                        <button
                          type="button"
                          className={`channels-rail-tile${isSelected ? ' selected' : ''}${isVoice ? ' voice' : ''}${voiceCount > 0 ? ' has-users' : ''}${inCall ? ' in-call' : ''}`}
                          style={{ '--hue': hue } as React.CSSProperties}
                          title={`${isVoice ? 'Sala de voz' : 'Canal'}: ${ch.name}${voiceCount > 0 ? ` · ${voiceCount} na sala` : ''}`}
                          aria-label={ch.name}
                          onClick={(e) => {
                            e.stopPropagation()
                            setSelectedChannel(ch)
                            if (isVoice && (activeVoiceChannelId !== ch.id || !isConnected)) handleJoinVoice(ch.id, ch.space_id)
                          }}
                        >
                          <span className="channels-rail-tile-face">{initials}</span>
                          <span className="channels-rail-tile-type">{isVoice ? <VolumeIcon style={{ width: '9px', height: '9px' }} /> : '#'}</span>
                          {isUnread && <span className="channels-rail-tile-unread" />}
                          {voiceCount > 0 && <span className="channels-rail-tile-count">{voiceCount}</span>}
                        </button>
                      </React.Fragment>
                    )
                  })}
                </div>
              </div>
            )}            {railPeek.visible && (
            <aside
              className={`sidebar channels-sidebar cozy-rooms ${sidebarLayout === 'classic' ? 'echo-layout-classic' : 'echo-layout-glass'} ${isResizing ? 'is-resizing' : ''}${collapsed ? ' is-collapsed' : ''}${railPeek.peek ? ' is-peek' : ''}`}
              style={{ width: `${sidebarWidth}px`, minWidth: `${sidebarWidth}px`, maxWidth: `${sidebarWidth}px` }}
              {...(railPeek.peek ? railPeek.panelProps : {})}
            >
              {/* Server Header Card with Dropdown Menu */}
              <div 
                ref={serverHeaderRef}
                className={`server-header-card ${hasBanner ? 'has-banner' : ''} ${bannerPreset ? `banner-preset-${bannerPreset.id}` : ''}`} 
                onClick={() => setShowServerDropdown(prev => !prev)}
                style={{
                  backgroundImage: spaceBannerBg,
                  backgroundPosition: spaceBannerUrl ? 'center' : undefined,
                  backgroundSize: spaceBannerUrl ? 'cover' : undefined,
                  backgroundRepeat: spaceBannerUrl ? 'no-repeat' : undefined
                }}
              >
                <div className="server-header-card-content" style={{ display: 'flex', alignItems: 'center', gap: '10px', width: '100%' }}>
                  <div 
                    className="server-avatar-squircle"
                    style={{
                      background: activeSpace.icon_url ? 'transparent' : undefined,
                      overflow: 'hidden'
                    }}
                  >
                    {activeSpace.icon_url ? (
                      <img 
                        src={activeSpace.icon_url} 
                        alt={activeSpace.name} 
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', borderRadius: 'inherit' }} 
                        onError={(e) => {
                          e.currentTarget.style.display = 'none'
                          if (e.currentTarget.parentElement) {
                            e.currentTarget.parentElement.style.background = ''
                          }
                        }}
                      />
                    ) : (
                      activeSpace.name.slice(0, 1).toUpperCase()
                    )}
                  </div>
                  <div className="server-header-info" style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '1px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
                      <h3 className="server-title" title={activeSpace.name} style={{ margin: 0, fontSize: '15px', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {activeSpace.name}
                      </h3>
                      {activeSpace.creator_id === user.id && (
                        <span className="server-crown-badge" title="Você é o Dono do Espaço" style={{ flexShrink: 0, display: 'inline-flex', alignItems: 'center' }}>
                          <CrownIcon style={{ width: '13px', height: '13px', color: '#f59e0b' }} />
                        </span>
                      )}
                    </div>
                    {/* Quantos são e quantos estão por aí agora */}
                    <span className="server-header-sub">
                      {spaceMembers.length} {spaceMembers.length === 1 ? 'membro' : 'membros'} · {countOnlineMembers(spaceMembers, presenceData, user.id)} online
                    </span>
                  </div>
                  <ChevronDownIcon className={`server-dropdown-chevron ${showServerDropdown ? 'open' : ''}`} style={{ width: '13px', height: '13px', transition: 'transform 0.2s ease', transform: showServerDropdown ? 'rotate(180deg)' : 'none', color: 'var(--text-muted)', flexShrink: 0 }} />
                </div>

                {/* Echo Server Command Hub */}
                {showServerDropdown && (
                  <div className="server-dropdown-menu" onClick={e => e.stopPropagation()}>
                    <div className="server-hub-banner">
                      <div className="server-hub-title-row">
                        <span className="server-hub-title">{activeSpace.name}</span>
                        {activeSpace.creator_id === user.id && (
                          <span className="server-owner-chip" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <CrownIcon style={{ width: '11px', height: '11px', color: '#f59e0b' }} /> Dono
                          </span>
                        )}
                      </div>
                      <div className="server-hub-meta-stats">
                        <span className="server-stat-chip channels" title={`${channels.length} canais neste espaço`}>
                          <HashtagIcon style={{ width: '12px', height: '12px' }} />
                          <span><strong>{channels.length}</strong> canais</span>
                        </span>
                        <span className="server-stat-chip members" title={`${spaceMembers.length} membros neste espaço`}>
                          <UsersIcon style={{ width: '12px', height: '12px' }} />
                          <span><strong>{spaceMembers.length}</strong> membros</span>
                        </span>
                      </div>
                    </div>

                    {canOpenSpaceSettings && (
                      <button 
                        type="button" 
                        className="server-dropdown-item" 
                        onClick={() => { setShowServerDropdown(false); openSpaceSettings(activeSpace); }}
                      >
                        <SlidersIcon />
                        <span title="Configurações do Espaço">Ajustes</span>
                      </button>
                    )}
                    {canCreateInvite && (
                      <button
                        type="button"
                        className="server-dropdown-item"
                        onClick={() => {
                          setShowServerDropdown(false)
                          setSpaceForAddMembers(activeSpace)
                        }}
                        style={{ color: 'var(--accent-color, #00f2fe)', fontWeight: 600 }}
                      >
                        <UserPlusIcon style={{ width: '15px', height: '15px', color: 'var(--accent-color, #00f2fe)' }} />
                        <span title="Convidar Pessoas">Convidar</span>
                      </button>
                    )}
                    {canUserDo(activeSpace.id, user.id, 'manageChannels') && (
                      <button 
                        type="button" 
                        className="server-dropdown-item" 
                        onClick={() => { setShowServerDropdown(false); setShowNewChannel(activeSpace.id); setNewChannelCategory(''); }}
                      >
                        <PlusIcon style={{ width: '15px', height: '15px', color: '#38bdf8' }} />
                        <span>Novo Canal</span>
                      </button>
                    )}
                    <div className="server-dropdown-divider" />
                    <button
                      type="button"
                      className="server-dropdown-item"
                      onClick={() => {
                        setShowServerDropdown(false)
                        // espera o menu fechar para o foco não voltar para ele
                        setTimeout(() => searchInputRef.current?.focus(), 0)
                      }}
                    >
                      <SearchIcon />
                      <span title="Buscar canal">Buscar</span>
                    </button>
                    {!collapsed && (
                      <button
                        type="button"
                        className="server-dropdown-item"
                        onClick={() => { setShowServerDropdown(false); setSidebarOpen(false) }}
                      >
                        <PanelLeftCloseIcon />
                        <span title="Ocultar barra de canais">Ocultar</span>
                      </button>
                    )}
                    <button 
                      type="button" 
                      className="server-dropdown-item" 
                      onClick={() => { setShowServerDropdown(false); toggleMuteSpace(activeSpace.id); }}
                    >
                      {mutedSpaces.has(activeSpace.id) ? <BellIcon /> : <BellOffIcon />}
                      <span title={mutedSpaces.has(activeSpace.id) ? 'Ativar Notificações' : 'Silenciar Espaço'}>{mutedSpaces.has(activeSpace.id) ? 'Ativar' : 'Silenciar'}</span>
                    </button>
                    {activeSpace.creator_id !== user.id && (
                      <button 
                        type="button" 
                        className="server-dropdown-item danger" 
                        onClick={() => { setShowServerDropdown(false); handleLeaveSpace(activeSpace); }}
                      >
                        <LogOutIcon />
                        <span>Sair do Espaço</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Quick Channel Search Input */}
              {/* Fica escondida até ser chamada (Ctrl+K ou o menu do espaço) */}
              <div className={`channels-search-wrap${channelSearchQuery ? ' has-query' : ''}`}>
                <div className="channels-search-box" onClick={() => searchInputRef.current?.focus()}>
                  <SearchIcon className="channels-search-icon" style={{ width: '12px', height: '12px' }} />
                  <input 
                    ref={searchInputRef}
                    type="text" 
                    className="channels-search-input" 
                    placeholder="Filtrar canais..." 
                    value={channelSearchQuery} 
                    onChange={e => setChannelSearchQuery(e.target.value)} 
                  />
                  {channelSearchQuery && (
                    <button 
                      type="button"
                      className="channels-search-clear" 
                      onClick={(e) => { e.stopPropagation(); setChannelSearchQuery(''); }}
                      title="Limpar busca"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>

              {/* Scrollable Channels Area */}
              <div className="sidebar-scrollable custom-scrollbar">
                <div className="channels-tree">
                  {/* Canais de voz primeiro: são o que as pessoas procuram para entrar numa conversa ao vivo */}
                  {uncategorizedVoice.length > 0 && (
                    <div className="channel-group channel-group-voice">
                      <div className="channel-category-header-wrap">
                        <button
                          type="button"
                          className="channel-category-header"
                          onClick={() => toggleCategoryCollapse(activeSpace.id, '__voice__')}
                        >
                          <span className="category-chevron">
                            {collapsedCategories.has(`${activeSpace.id}::__voice__`) ? (
                              <ChevronRightIcon style={{ width: '10px', height: '10px' }} />
                            ) : (
                              <ChevronDownIcon style={{ width: '10px', height: '10px' }} />
                            )}
                          </span>
                          <TitleBat awake />
                          <span className="category-name">Salas de voz</span>
                        </button>
                        {(canUserDo(activeSpace.id, user.id, 'manageChannels') || activeSpace.creator_id === user.id) && (
                          <button 
                            type="button" 
                            onClick={() => { setShowNewChannel(activeSpace.id); setNewChannelCategory(''); setNewChannelType('voice'); }} 
                            title="Criar canal de voz" 
                            className="category-add-channel-btn"
                          >
                            <PlusIcon style={{ width: '12px', height: '12px' }} />
                          </button>
                        )}
                      </div>
                      {!collapsedCategories.has(`${activeSpace.id}::__voice__`) && (
                        <div className="category-channels-list">
                          {uncategorizedVoice.map(renderChannelNode)}
                        </div>
                      )}
                    </div>
                  )}

                  {uncategorizedText.length > 0 && (
                    <div className="channel-group channel-group-text">
                      <div className="channel-category-header-wrap">
                        <button
                          type="button"
                          className="channel-category-header"
                          onClick={() => toggleCategoryCollapse(activeSpace.id, '__text__')}
                        >
                          <span className="category-chevron">
                            {collapsedCategories.has(`${activeSpace.id}::__text__`) ? (
                              <ChevronRightIcon style={{ width: '10px', height: '10px' }} />
                            ) : (
                              <ChevronDownIcon style={{ width: '10px', height: '10px' }} />
                            )}
                          </span>
                          <TitleBat />
                          <span className="category-name">Canais de texto</span>
                        </button>
                        {(canUserDo(activeSpace.id, user.id, 'manageChannels') || activeSpace.creator_id === user.id) && (
                          <button 
                            type="button" 
                            onClick={() => { setShowNewChannel(activeSpace.id); setNewChannelCategory(''); setNewChannelType('text'); }} 
                            title="Criar canal de texto" 
                            className="category-add-channel-btn"
                          >
                            <PlusIcon style={{ width: '12px', height: '12px' }} />
                          </button>
                        )}
                      </div>
                      {!collapsedCategories.has(`${activeSpace.id}::__text__`) && (
                        <div className="category-channels-list">
                          {uncategorizedText.map(renderChannelNode)}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Custom Categories */}
                  {categoryEntries.map(([catName, catChannels]) => {
                    const isCatCollapsed = collapsedCategories.has(`${activeSpace.id}::${catName}`)
                    return (
                      <div key={catName} className="channel-category-group">
                        <div className="channel-category-header-wrap">
                          <button 
                            type="button" 
                            className="channel-category-header" 
                            onClick={() => toggleCategoryCollapse(activeSpace.id, catName)}
                          >
                            <span className="category-chevron">
                              {isCatCollapsed ? <ChevronRightIcon style={{ width: '10px', height: '10px' }} /> : <ChevronDownIcon style={{ width: '10px', height: '10px' }} />}
                            </span>
                            <TitleBat />
                            <span className="category-name">{catName.toUpperCase()}</span>
                          </button>
                          {(canUserDo(activeSpace.id, user.id, 'manageChannels') || activeSpace.creator_id === user.id) && (
                            <button
                              type="button"
                              className="category-add-channel-btn"
                              title={`Criar canal em ${catName}`}
                              onClick={() => {
                                setShowNewChannel(activeSpace.id)
                                setNewChannelCategory(catName)
                              }}
                            >
                              <PlusIcon style={{ width: '12px', height: '12px' }} />
                            </button>
                          )}
                        </div>
                        {!isCatCollapsed && (
                          <div className="category-channels-list">
                            {catChannels.map(renderChannelNode)}
                          </div>
                        )}
                      </div>
                    )
                  })}

                  {filteredChannels.length === 0 && channelSearchQuery && (
                    <div className="channels-search-empty">
                      Nenhum canal encontrado para "{channelSearchQuery}"
                    </div>
                  )}
                </div>

                {/* Echo Channel Studio Modal */}
                {showNewChannel === activeSpace.id && (
                  <div className="echo-channel-modal-overlay" onClick={() => { setShowNewChannel(null); setNewChannelName(''); setNewChannelCategory(''); setNewChannelIsWelcome?.(false); }}>
                    <div className="echo-channel-modal ech-a" onClick={e => e.stopPropagation()}>
                      <div className="echo-channel-modal-header">
                        <h3 className="echo-channel-modal-title">
                          <span>Criar Canal</span>
                          {newChannelCategory && <span className="ech-cat">em {newChannelCategory}</span>}
                        </h3>
                        <button 
                          type="button" 
                          className="echo-channel-modal-close" 
                          onClick={() => { setShowNewChannel(null); setNewChannelName(''); setNewChannelCategory(''); setNewChannelIsWelcome?.(false); }}
                        >
                          ✕
                        </button>
                      </div>

                      <form onSubmit={(e) => createChannel(e, activeSpace.id)}>
                        <div className="echo-channel-modal-body">
                          <div>
                            <div className="echo-ch-section-label">Tipo de Canal</div>
                            <div className="echo-ch-type-grid">
                              <div 
                                className={`echo-ch-type-card ech-text ${newChannelType === 'text' ? 'active' : ''}`}
                                onClick={() => setNewChannelType('text')}
                              >
                                <div className="echo-ch-type-card-header">
                                  <span className="ech-ico"><HashtagIcon /></span>
                                  <span>Texto</span>
                                </div>
                                <div className="echo-ch-type-card-desc">
                                  Envie mensagens, imagens, figurinhas e compartilhe links.
                                </div>
                              </div>

                              <div 
                                className={`echo-ch-type-card ech-voice ${newChannelType === 'voice' ? 'active' : ''}`}
                                onClick={() => { setNewChannelType('voice'); setNewChannelIsWelcome?.(false) }}
                              >
                                <div className="echo-ch-type-card-header">
                                  <span className="ech-ico"><VolumeIcon /></span>
                                  <span>Voz & Vídeo</span>
                                </div>
                                <div className="echo-ch-type-card-desc">
                                  Converse em tempo real com baixa latência e transmissão.
                                </div>
                              </div>
                            </div>
                          </div>

                          <div>
                            <div className="echo-ch-section-label">Nome do Canal</div>
                            <div className="echo-ch-input-wrapper">
                              <span className="echo-ch-input-prefix">
                                {newChannelType === 'text' ? '#' : <VolumeIcon style={{ width: '13px', height: '13px' }} />}
                              </span>
                              <input 
                                className="echo-ch-input"
                                value={newChannelName} 
                                onChange={e => setNewChannelName(e.target.value.toLowerCase().replace(/\s+/g, '-'))} 
                                placeholder={newChannelType === 'text' ? "ex: geral, novidades" : "ex: lounge, squad"} 
                                required 
                                minLength={2} 
                                autoFocus
                              />
                            </div>
                            <div className="echo-ch-suggestions">
                              {(newChannelType === 'text' 
                                ? ['geral', 'jogos', 'clipes', 'anúncios', 'memes'] 
                                : ['lounge', 'squad-1', 'bate-papo', 'músicas', 'duo']
                              ).map(tag => (
                                <button
                                  key={tag}
                                  type="button"
                                  className="echo-ch-suggestion-chip"
                                  onClick={() => setNewChannelName(tag)}
                                >
                                  +{tag}
                                </button>
                              ))}
                            </div>

                            {/* Canal de Boas-vindas Switch (apenas texto) */}
                            {newChannelType === 'text' && (
                              <div className={`ech-opt ech-welcome ${newChannelIsWelcome ? 'on' : ''}`}>
                                <div className="ech-opt-row">
                                  <span className="ech-ico" aria-hidden="true">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 11V6a1.5 1.5 0 0 1 3 0v5M10 10V4.5a1.5 1.5 0 0 1 3 0V10M13 10V6a1.5 1.5 0 0 1 3 0v7c0 4-2 8-6 8s-5-3-7-7a1.6 1.6 0 0 1 2.7-1.7L7 14" /></svg>
                                  </span>
                                  <div className="ech-opt-text">
                                    <strong>Canal de boas-vindas</strong>
                                    <span>
                                      Anunciar automaticamente neste canal quando novos membros entrarem no espaço.
                                      {activeSpace.welcome_channel_id && (() => {
                                        const currentWelcome = channels.find(c => c.id === activeSpace.welcome_channel_id)
                                        return currentWelcome ? ` (Substitui #${currentWelcome.name})` : ''
                                      })()}
                                    </span>
                                  </div>
                                  <label className="echo-switch">
                                    <input
                                      type="checkbox"
                                      aria-label="Canal de boas-vindas"
                                      checked={!!newChannelIsWelcome}
                                      onChange={e => setNewChannelIsWelcome?.(e.target.checked)}
                                    />
                                    <span className="echo-switch-slider"></span>
                                  </label>
                                </div>
                              </div>
                            )}

                            {/* Canal Privado Switch */}
                            <div className={`ech-opt ech-private ${newChannelIsPrivate ? 'on' : ''}`}>
                              <div className="ech-opt-row">
                                <span className="ech-ico" aria-hidden="true">
                                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="11" width="14" height="9" rx="3" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
                                </span>
                                <div className="ech-opt-text">
                                  <strong>Canal privado</strong>
                                  <span>Apenas membros e cargos selecionados poderão visualizar este canal.</span>
                                </div>
                                <label className="echo-switch">
                                  <input
                                    type="checkbox"
                                    aria-label="Canal privado"
                                    checked={!!newChannelIsPrivate}
                                    onChange={e => setNewChannelIsPrivate?.(e.target.checked)}
                                  />
                                  <span className="echo-switch-slider"></span>
                                </label>
                              </div>

                              {newChannelIsPrivate && (
                                <div className="ech-roles">
                                  <strong>Quem pode acessar este canal?</strong>
                                  {!(serverRoles || []).some(r => !r.isEveryone) ? (
                                    <span className="ech-roles-empty">Nenhum cargo disponível. O dono e administradores terão acesso automático.</span>
                                  ) : (
                                    <div className="ech-roles-list">
                                      {(serverRoles || []).filter(r => !r.isEveryone).map(role => {
                                        const isSelected = (newChannelAllowedRoles || []).includes(role.id)
                                        return (
                                          <button
                                            key={role.id}
                                            type="button"
                                            className={`ech-role ${isSelected ? 'on' : ''}`}
                                            aria-pressed={isSelected}
                                            onClick={() => {
                                              setNewChannelAllowedRoles?.(prev => 
                                                isSelected ? prev.filter(id => id !== role.id) : [...prev, role.id]
                                              )
                                            }}
                                          >
                                            <i style={{ background: role.color || '#a78bfa' }} />
                                            <span>{role.name}</span>
                                            {isSelected && <span aria-hidden="true">✓</span>}
                                          </button>
                                        )
                                      })}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="echo-channel-modal-footer">
                          <button 
                            type="button" 
                            className="echo-ch-modal-btn cancel"
                            onClick={() => { 
                              setShowNewChannel(null); 
                              setNewChannelName(''); 
                              setNewChannelCategory('');
                              setNewChannelIsPrivate?.(false);
                              setNewChannelAllowedRoles?.([]);
                              setNewChannelIsWelcome?.(false);
                            }}
                          >
                            Cancelar
                          </button>
                          <button type="submit" className="echo-ch-modal-btn submit">
                            Criar Canal
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}
              </div>

              {/* User Profile Footer */}
              <UnifiedUserProfileFooter
                displayName={profileDisplayName}
                avatarUrl={profileAvatarUrl}
                presenceStatus={presenceStatus}
                showStatusMenu={showStatusMenu}
                setShowStatusMenu={setShowStatusMenu}
                updatePresenceStatus={updatePresenceStatus}
                theme={theme}
                toggleTheme={toggleTheme}
                onOpenSettings={() => setPage('Configurações')}
                onOpenWhatsNew={() => setShowWhatsNewModal(true)}
                onSignOut={onSignOut}
                myGamePresence={myGamePresence}
                avatarDecoration={avatarDecoration}
                call={activeVoiceChannelId ? {
                  channelName: activeVoiceChannel?.name ?? 'Chamada',
                  elapsed: <CallElapsed />,
                  isReconnecting: isVoiceReconnecting,
                  isViewingCall: isViewingActiveVoiceChannel,
                  isMuted,
                  isDeafened,
                  onToggleMute: handleToggleMute,
                  onToggleDeafen: handleToggleDeafen,
                  onLeave: handleLeaveVoice,
                  onReturn: () => { if (activeVoiceChannel) setSelectedChannel(activeVoiceChannel) },
                  onOpenSoundboard: isViewingActiveVoiceChannel ? undefined : () => setShowSoundboardModal?.(true),
                  onTogglePiP: !isViewingActiveVoiceChannel && activeScreenSharers && activeScreenSharers.length > 0
                    ? () => setIsPiPActive?.(!isPiPActive)
                    : undefined,
                  isPiPActive,
                  rtcStats: rtcStats ?? null,
                  connectionQuality: isVoiceReconnecting
                    ? 'reconnecting'
                    : (rtcStats && rtcStats.ping < 100 ? 'good' : rtcStats && rtcStats.ping < 200 ? 'medium' : rtcStats ? 'bad' : 'good'),
                  pttLabel: isPttMode ? (isPttActive ? 'Transmitindo voz' : `PTT: [${pttKeyLabel(pttKey)}]`) : null,
                  pttActive: isPttActive
                } : null}
              />
              {/* Em document.body: a barra lateral (overflow hidden + backdrop-filter no layout de vidro) vira o
                  bloco de referência de position: fixed e cortava o menu na borda dela. */}
              {/* Voice User Action Context Popover */}
              {voiceUserMenu && isActive && createPortal(
                <>
                  <div
                    className="voice-user-menu-backdrop"
                    onClick={() => setVoiceUserMenu(null)}
                  />
                  <div
                    className="voice-user-menu-popover"
                    style={{ left: `${voiceUserMenu.x}px`, top: `${voiceUserMenu.y}px` }}
                    ref={el => {
                      if (el) el.style.top = `${Math.max(8, Math.min(voiceUserMenu.y, window.innerHeight - el.offsetHeight - 8))}px`
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="voice-user-menu-header">
                      <div className="voice-user-menu-avatar">
                        {voiceUserMenu.participant.avatarUrl ? (
                          <img src={voiceUserMenu.participant.avatarUrl} alt={voiceUserMenu.participant.displayName} />
                        ) : (
                          voiceUserMenu.participant.displayName.slice(0, 1).toUpperCase()
                        )}
                        {(() => {
                          const deco = presenceData?.[voiceUserMenu.participant.userId]?.avatar_decoration ||
                            spaceMembers.find(m => (m.user?.id || m.id) === voiceUserMenu.participant.userId)?.user?.avatar_decoration ||
                            (voiceUserMenu.participant.userId === user.id ? avatarDecoration : null)
                          return deco && deco !== 'none' ? <AvatarDecoration decorationId={deco} /> : null
                        })()}
                      </div>
                      <div className="voice-user-menu-info">
                        <span className="voice-user-menu-name">{voiceUserMenu.participant.displayName}</span>
                        <span className="voice-user-menu-sub">
                          <span>em {voiceUserMenu.channel.name}</span>
                        </span>
                        {voiceUserMenu.isSharer && (
                          <span className="voice-user-menu-live-tag">
                            ● TRANSMITINDO TELA
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="voice-user-menu-actions">
                      {voiceUserMenu.isSharer && (
                        <button
                          type="button"
                          className="voice-user-menu-item watch-stream"
                          onClick={() => {
                            onWatchStream?.(voiceUserMenu.channel, voiceUserMenu.participant.userId)
                            setVoiceUserMenu(null)
                          }}
                        >
                          <ScreenIcon style={{ width: '15px', height: '15px' }} />
                          <span>Assistir a tela</span>
                        </button>
                      )}

                      {voiceUserMenu.participant.userId !== user.id && (() => {
                        const peerId = voiceUserMenu.participant.userId
                        const volume = userVolumes[peerId] ?? 100
                        return (
                          <div className="voice-user-menu-volume">
                            <div className="voice-user-menu-volume-head">
                              <span>Volume</span>
                              <span>{volume}%</span>
                            </div>
                            {setUserVolumes && (
                              <input
                                type="range"
                                min={0}
                                max={200}
                                step={1}
                                value={volume}
                                aria-label={`Volume de ${voiceUserMenu.participant.displayName}`}
                                style={{ '--fill': `${volume / 2}%` } as React.CSSProperties}
                                onChange={(e) => {
                                  const next = { ...userVolumes, [peerId]: Number(e.target.value) }
                                  setUserVolumes(next)
                                  localStorage.setItem('echo-user-volumes', JSON.stringify(next))
                                }}
                              />
                            )}
                            <button
                              type="button"
                              className="voice-user-menu-more"
                              onClick={() => {
                                setVolumeControlUser(voiceUserMenu.participant)
                                setVoiceUserMenu(null)
                              }}
                            >
                              Mais ajustes de áudio
                            </button>
                          </div>
                        )
                      })()}

                      {onInspectMember && (
                        <button
                          type="button"
                          className="voice-user-menu-item"
                          onClick={() => {
                            const member = spaceMembers.find(m => (m.user?.id || m.id) === voiceUserMenu.participant.userId) || {
                              user: {
                                id: voiceUserMenu.participant.userId,
                                display_name: voiceUserMenu.participant.displayName,
                                avatar_url: voiceUserMenu.participant.avatarUrl
                              }
                            }
                            onInspectMember(member)
                            setVoiceUserMenu(null)
                          }}
                        >
                          <span className="voice-user-menu-seal blue"><UserIcon style={{ width: '15px', height: '15px' }} /></span>
                          <span>Ver perfil</span>
                        </button>
                      )}

                      {onOpenDM && voiceUserMenu.participant.userId !== user.id && (
                        <button
                          type="button"
                          className="voice-user-menu-item"
                          onClick={() => {
                            onOpenDM(voiceUserMenu.participant.userId)
                            setVoiceUserMenu(null)
                          }}
                        >
                          <span className="voice-user-menu-seal teal"><MessageSquareIcon style={{ width: '15px', height: '15px' }} /></span>
                          <span>Conversar no privado</span>
                        </button>
                      )}

                      {/* Moderation Actions */}
                      {canMove && voiceChannels.length > 1 && (
                        <>
                          <div className="voice-user-menu-divider" />
                          <button
                            type="button"
                            className="voice-user-menu-item"
                            onClick={() => setIsMoveSubmenuOpen(!isMoveSubmenuOpen)}
                          >
                            <span className="voice-user-menu-seal violet"><VolumeIcon style={{ width: '15px', height: '15px' }} /></span>
                            <span style={{ flex: 1, textAlign: 'left' }}>Mover para outra sala</span>
                            <ChevronRightIcon style={{ width: '13px', height: '13px', color: 'var(--text-muted)', transform: isMoveSubmenuOpen ? 'rotate(90deg)' : 'none', transition: 'transform 0.15s ease' }} />
                          </button>

                          {isMoveSubmenuOpen && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', padding: '2px 0 2px 8px', background: 'rgba(0, 0, 0, 0.2)', borderRadius: '6px' }}>
                              <div className="voice-user-menu-submenu-title">Canais Disponíveis</div>
                              {voiceChannels
                                .filter(vc => vc.id !== voiceUserMenu.channel.id)
                                .map(vc => (
                                  <button
                                    key={vc.id}
                                    type="button"
                                    className="voice-user-menu-item voice-channel-move-item"
                                    onClick={() => {
                                      const { displayName } = voiceUserMenu.participant
                                      moveParticipant?.(voiceUserMenu.participant.userId, vc.id, vc.name).then(ok => {
                                        if (ok) showToast('Membro Movido', `${displayName} foi movido para #${vc.name}.`, 'info')
                                      })
                                      setVoiceUserMenu(null)
                                    }}
                                  >
                                    <VolumeIcon style={{ width: '13px', height: '13px', opacity: 0.7 }} />
                                    <span>{vc.name}</span>
                                  </button>
                                ))}
                            </div>
                          )}
                        </>
                      )}

                      {voiceUserMenu.participant.userId !== user.id && (canMute || canDisconnect) && (
                        <div className="voice-user-menu-mods">
                        {canMute && voiceUserMenu.participant.userId !== user.id && (
                          <button
                            type="button"
                            className="voice-user-menu-item mod"
                            title="Silenciar no servidor (desativa o mic da pessoa)"
                            onClick={() => {
                              const { displayName } = voiceUserMenu.participant
                              serverMuteParticipant?.(voiceUserMenu.participant.userId).then(ok => {
                                if (ok) showToast('Membro Silenciado', `${displayName} foi silenciado no servidor.`, 'info')
                              })
                              setVoiceUserMenu(null)
                            }}
                          >
                            <MicOffIcon style={{ width: '14px', height: '14px' }} />
                            <span>Silenciar</span>
                          </button>
                        )}

                        {canDisconnect && voiceUserMenu.participant.userId !== user.id && (
                          <button
                            type="button"
                            className="voice-user-menu-item mod"
                            title="Desconectar da sala"
                            onClick={() => {
                              const { displayName } = voiceUserMenu.participant
                              disconnectParticipant?.(voiceUserMenu.participant.userId).then(ok => {
                                if (ok) showToast('Desconectado', `${displayName} foi desconectado da chamada.`, 'info')
                              })
                              setVoiceUserMenu(null)
                            }}
                          >
                            <PhoneOffIcon style={{ width: '14px', height: '14px' }} />
                            <span>Tirar</span>
                          </button>
                        )}
                        </div>
                      )}
                    </div>
                  </div>
                </>
              , document.body)}

              {collapsed && (
                <div
                  className="channels-peek-hint"
                  role="button"
                  tabIndex={0}
                  onClick={() => setSidebarOpen(true)}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSidebarOpen(true) }}
                >
                  <span className="channels-peek-hint-arrow" aria-hidden="true">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="19" y1="12" x2="5" y2="12" />
                      <polyline points="11 6 5 12 11 18" />
                    </svg>
                  </span>
                  <span className="channels-peek-hint-text">
                    <strong>Quer deixar a barra sempre aberta?</strong>
                    <span>Clique em qualquer lugar da coluna ao lado para fixar.</span>
                  </span>
                </div>
              )}

              <div
                className={`channels-sidebar-resizer ${isResizing ? 'active' : ''}`}
                onMouseDown={handleMouseDownResize}
                onDoubleClick={handleDoubleClickReset}
                title="Arraste para redimensionar a barra lateral (Duplo clique para redefinir)"
              />
            </aside>
            )}
            </>
          )
})
