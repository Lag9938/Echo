import { useState, useEffect, useRef, useMemo, useCallback, memo, type FormEvent } from 'react'
import type { User } from '@supabase/supabase-js'
import type { DirectMessage, FriendshipRequest, Page, GroupChat, GroupMessage } from '../types'
import { formatGameDuration } from '../lib/formatters'
import { sortConversationsByName } from '../lib/conversationOrder'
import { AvatarDecoration } from '../components/AvatarDecoration'
import { UnifiedUserProfileFooter } from '../components/sidebar/UnifiedUserProfileFooter'
import {
  PanelLeftCloseIcon,
  PanelLeftIcon,
  PlusIcon,
  SearchIcon,
  UsersIcon
} from '../components/icons'
import { avatarColor } from './friends/avatarColor'
import { CallHero, type HomeVoiceCall } from './friends/CallHero'
import { useUIStore } from '../stores/useUIStore'
import { useSpacesStore } from '../stores/useSpacesStore'
import { CreateGroupChatModal } from '../components/modals/CreateGroupChatModal'
import { AddFriendModal } from '../components/modals/AddFriendModal'
import { DMConversation } from './friends/DMConversation'
import { GroupConversation } from './friends/GroupConversation'
import { FriendsList } from './friends/FriendsList'
import { FriendRequests } from './friends/FriendRequests'
import type { ForwardableMessage } from '../lib/messageActions'

export interface FriendsViewProps {
  friendships?: FriendshipRequest[]
  /** Chamada de voz em andamento, mostrada no topo da tela inicial */
  voiceCall?: HomeVoiceCall | null
  friendTab: 'online' | 'all' | 'pending' | 'add'
  setFriendTab: (tab: 'online' | 'all' | 'pending' | 'add') => void
  friendSearchQuery: string
  setFriendSearchQuery: (val: string) => void
  friendSearchNotice: string
  sendFriendRequest: (event: FormEvent) => void
  acceptFriendRequest: (id: string) => void
  removeFriendship: (id: string) => void
  onlineUsers: Set<string>
  presenceData: Record<string, any>
  user: User
  selectedDMUserId: string | null
  directMessages: DirectMessage[]
  dmDraft: string
  setDmDraft: (val: string) => void
  unreadDMs: Record<string, number>
  onOpenDM: (friendId: string) => void
  onSendDM: (event: FormEvent) => void
  onCloseDM: () => void
  isUploading: boolean
  onUploadFile: (file: File, caption?: string) => void
  onUploadGroupFile?: (groupId: string, file: File) => unknown
  profileDisplayName: string
  profileAvatarUrl: string
  myGamePresence?: { name: string; icon: string; startedAt: number } | null
  theme?: string
  toggleTheme: () => void
  setPage?: (page: Page) => void
  onSignOut: () => void
  presenceStatus?: 'online' | 'idle' | 'dnd' | 'invisible'
  showStatusMenu: boolean
  setShowStatusMenu: (val: boolean) => void
  updatePresenceStatus: (status: 'online' | 'idle' | 'dnd' | 'invisible') => void
  spaceMembers?: any[]
  showToast?: (title: string, message: string, type?: 'info' | 'message' | 'friend') => void
  onInspectMember?: (member: any) => void
  onOpenWhatsNew?: () => void
  avatarDecoration?: string | null
  onStartCall?: (userId: string, name: string, avatar?: string) => void
  activeDirectCall?: any
  endDirectCall?: () => void
  isMuted?: boolean
  isDeafened?: boolean
  toggleMute?: () => void
  toggleDeafen?: () => void
  knownProfiles?: Record<string, { id: string; display_name: string; avatar_url?: string; custom_status?: string; avatar_decoration?: string | null }>
  recentDMUserIds?: string[]
  onRemoveRecentDM?: (userId: string) => void
  onAddFriend?: (targetUserId: string, targetName: string) => Promise<void> | void
  onStartVoiceNote?: () => void
  onStopVoiceNote?: () => void
  onCancelVoiceNote?: () => void
  isVoiceNoteRecording?: boolean
  voiceNoteDuration?: number
  voiceNoteTarget?: 'channel' | 'dm'
  activePlayingVoiceNote?: string | null
  voiceNotePlaySpeed?: number
  voiceNoteAudioRef?: React.MutableRefObject<HTMLAudioElement | null>
  handleToggleVoicePlay?: (messageId: string, audioUrl: string) => void
  handleChangeVoiceSpeed?: () => void
  onDeleteDM?: (messageId: string) => void
  onToggleSaveDM?: (msg: DirectMessage, targetUser: any) => void
  isMessageSaved?: (msgId: string) => boolean
  isFriendTyping?: boolean
  notifyDMTyping?: (targetFriendId: string) => void
  blockedUserIds?: Set<string>
  onBlockUser?: (targetId: string, targetName: string) => Promise<void> | void
  onUnblockUser?: (targetId: string, targetName: string) => Promise<void> | void
  onSendDMSticker?: (url: string, name?: string) => void
  groupChats?: GroupChat[]
  selectedGroupId?: string | null
  setSelectedGroupId?: (id: string | null) => void
  groupMessages?: Record<string, GroupMessage[]>
  groupDraft?: string
  setGroupDraft?: (val: string) => void
  groupTypingUsers?: Record<string, string[]>
  unreadGroups?: Record<string, number>
  onCreateGroupChat?: (name: string, memberIds: string[]) => Promise<string | null>
  onSendGroupMessage?: (groupId: string, body: string, attachmentUrl?: string, attachmentType?: string) => Promise<void>
  onLeaveGroupChat?: (groupId: string) => Promise<void>
  onOpenGroup?: (groupId: string) => void
  notifyGroupTyping?: (groupId: string) => void
  onDeleteGroupMessage?: (messageId: string, groupId: string) => Promise<void>
  onSendDirectMessage?: (body: string, attachmentUrl?: string, attachmentType?: string, targetUserIdOverride?: string) => Promise<void> | void
  onForwardMessage?: (msg: ForwardableMessage) => void
  messageReactions?: Record<string, Record<string, string[]>>
  onToggleReaction?: (msgId: string, emoji: string) => void
}

export const FriendsView = memo(function FriendsView(props: FriendsViewProps) {
  const storeFriendships = useUIStore((s) => s.friendships)
  const storePresenceStatus = useUIStore((s) => s.presenceStatus)
  const storeTheme = useUIStore((s) => s.theme)
  const storeBlockedUserIds = useUIStore((s) => s.blockedUserIds)
  const storeSetPage = useUIStore((s) => s.setPage)
  const storeKnownProfiles = useSpacesStore((s) => s.knownProfiles)
  const storeSpaceMembers = useSpacesStore((s) => s.spaceMembers)

  const friendships = props.friendships ?? storeFriendships
  const presenceStatus = props.presenceStatus ?? storePresenceStatus
  const theme = props.theme ?? storeTheme
  const blockedUserIds = props.blockedUserIds ?? storeBlockedUserIds
  const setPage = props.setPage ?? storeSetPage
  const knownProfiles = props.knownProfiles ?? (storeKnownProfiles as any)
  const spaceMembers = props.spaceMembers ?? storeSpaceMembers

  const {
    friendTab,
    setFriendTab,
    friendSearchQuery,
    setFriendSearchQuery,
    friendSearchNotice,
    sendFriendRequest,
    acceptFriendRequest,
    removeFriendship,
    onlineUsers,
    presenceData,
    user,
    selectedDMUserId,
    directMessages,
    dmDraft,
    setDmDraft,
    unreadDMs,
    onOpenDM,
    onSendDM,
    onCloseDM,
    isUploading,
    onUploadFile,
  onUploadGroupFile,
    profileDisplayName,
    profileAvatarUrl,
    myGamePresence,
    toggleTheme,
    onSignOut,
    showStatusMenu,
    setShowStatusMenu,
    updatePresenceStatus,
    showToast,
    onInspectMember,
    onOpenWhatsNew,
    avatarDecoration,
    onStartCall,
    activeDirectCall,
    endDirectCall,
    isMuted = false,
    isDeafened = false,
    toggleMute,
    toggleDeafen,
    recentDMUserIds = [],
    onRemoveRecentDM,
    onAddFriend,
    onStartVoiceNote,
    onStopVoiceNote,
    onCancelVoiceNote,
    isVoiceNoteRecording = false,
    voiceNoteDuration = 0,
    voiceNoteTarget = 'channel',
    activePlayingVoiceNote = null,
    voiceNotePlaySpeed = 1,
    voiceNoteAudioRef,
    handleToggleVoicePlay,
    handleChangeVoiceSpeed,
    onDeleteDM,
    onToggleSaveDM,
    isMessageSaved,
    isFriendTyping = false,
    notifyDMTyping,
    onBlockUser,
    onUnblockUser,
    onSendDMSticker,
    groupChats = [],
    selectedGroupId = null,
    setSelectedGroupId,
    groupMessages = {},
    groupDraft = '',
    setGroupDraft,
    groupTypingUsers = {},
    unreadGroups = {},
    onCreateGroupChat,
    onSendGroupMessage,
    onLeaveGroupChat,
    onOpenGroup,
    notifyGroupTyping,
    onDeleteGroupMessage,
    onSendDirectMessage,
    onForwardMessage,
    messageReactions,
    onToggleReaction,
    voiceCall = null
  } = props

  const openLightbox = useUIStore((s) => s.openLightbox)
  const dmFileRef = useRef<HTMLInputElement>(null)
  const dmMessagesEndRef = useRef<HTMLDivElement>(null)
  const dmMessagesContainerRef = useRef<HTMLDivElement>(null)
  const friendsSearchRef = useRef<HTMLInputElement>(null)
  const [dmSearchQuery, setDmSearchQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [showSidebar, setShowSidebar] = useState<boolean>(() => {
    return localStorage.getItem('echo-friends-sidebar-open') !== 'false'
  })

  // Staged clipboard paste image for DMs
  const [pendingDMPastedFile, setPendingDMPastedFile] = useState<File | null>(null)
  const [pendingDMImagePreview, setPendingDMImagePreview] = useState<string | null>(null)

  // Stickers & Groups Modal States
  const [showDMStickerPicker, setShowDMStickerPicker] = useState(false)
  const [showCreateGroupModal, setShowCreateGroupModal] = useState(false)
  // "Adicionar amigo" abre numa janela (como convidar para um espaço). Quem pede a aba 'add' por outro
  // caminho (botões das telas vazias, atalhos) também cai na janela, e a aba volta para onde estava.
  const [showAddFriendModal, setShowAddFriendModal] = useState(false)
  useEffect(() => {
    if (friendTab === 'add') {
      setShowAddFriendModal(true)
      setFriendTab('online')
    }
  }, [friendTab, setFriendTab])

  const removePendingDMImage = useCallback(() => {
    setPendingDMPastedFile(null)
    setPendingDMImagePreview(prev => {
      if (prev) URL.revokeObjectURL(prev)
      return null
    })
  }, [])

  const handleDMPaste = useCallback((e: React.ClipboardEvent | ClipboardEvent) => {
    const clipboardData = ('clipboardData' in e ? e.clipboardData : null)
    const items = clipboardData?.items
    if (!items) return

    for (let i = 0; i < items.length; i++) {
      const item = items[i]
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile()
        if (file) {
          e.preventDefault()
          const rawExt = file.type.split('/')[1] || 'png'
          const ext = rawExt.replace(/[^a-zA-Z0-9]/g, '')
          const renamedFile = new File([file], `screenshot_${Date.now()}.${ext}`, { type: file.type })

          setPendingDMImagePreview(prev => {
            if (prev) URL.revokeObjectURL(prev)
            return URL.createObjectURL(renamedFile)
          })
          setPendingDMPastedFile(renamedFile)
          return
        }
      }
    }
  }, [])

  // Window paste listener when DM is open
  useEffect(() => {
    if (!selectedDMUserId) return
    const onWindowPaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target && target.tagName === 'INPUT' && target.id !== 'dm-message-input') {
        return
      }
      if (target && target.tagName === 'TEXTAREA') {
        return
      }
      handleDMPaste(e)
    }
    window.addEventListener('paste', onWindowPaste)
    return () => window.removeEventListener('paste', onWindowPaste)
  }, [selectedDMUserId, handleDMPaste])

  // Esc key cancels pending DM image
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && pendingDMPastedFile) {
        removePendingDMImage()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [pendingDMPastedFile, removePendingDMImage])

  const handleDMComposeSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (pendingDMPastedFile) {
      const file = pendingDMPastedFile
      const caption = dmDraft.trim()
      removePendingDMImage()
      setDmDraft('')
      await onUploadFile(file, caption)
      return
    }
    onSendDM(e)
  }

  // Garante que o chat de DMs role até o final com a mensagem perfeitamente acima da caixa de digitação
  useEffect(() => {
    if (directMessages.length > 0) {
      const scrollToBottom = () => {
        if (dmMessagesContainerRef.current) {
          dmMessagesContainerRef.current.scrollTop = dmMessagesContainerRef.current.scrollHeight
        }
      }
      scrollToBottom()
      const t1 = setTimeout(scrollToBottom, 50)
      const t2 = setTimeout(scrollToBottom, 160)
      return () => {
        clearTimeout(t1)
        clearTimeout(t2)
      }
    }
  }, [directMessages.length])

  useEffect(() => {
    localStorage.setItem('echo-friends-sidebar-open', String(showSidebar))
  }, [showSidebar])

  // Ctrl+K / Cmd+K abre a busca da barra de conversas
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setShowSidebar(true)
        setSearchOpen(true)
        // o campo só existe depois do próximo desenho
        requestAnimationFrame(() => {
          friendsSearchRef.current?.focus()
          friendsSearchRef.current?.select()
        })
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const nonBlockedFriendships = useMemo(() => {
    if (!blockedUserIds || blockedUserIds.size === 0) return friendships
    return friendships.filter(f => !blockedUserIds.has(f.user.id))
  }, [friendships, blockedUserIds])

  const acceptedFriends = nonBlockedFriendships.filter(f => f.status === 'accepted')
  const onlineFriends = acceptedFriends.filter(f => onlineUsers.has(f.user.id))
  const pendingRequests = nonBlockedFriendships.filter(f => f.status === 'pending')

  // Filter friends list by local search
  const filterList = (list: FriendshipRequest[]) => {
    if (!dmSearchQuery.trim()) return list
    const q = dmSearchQuery.toLowerCase()
    return list.filter(f => f.user.display_name.toLowerCase().includes(q))
  }

  // Friend suggestions from shared spaces
  const friendUserIds = new Set([user.id, ...friendships.map(f => f.user.id)])
  const suggestedMembers = spaceMembers
    .filter(m => m.user && !friendUserIds.has(m.user.id))
    .slice(0, 4)

  const copyFriendLink = () => {
    const link = `https://echo.lobby/add/@${profileDisplayName || 'gamer'}`
    navigator.clipboard.writeText(link)
    if (showToast) {
      showToast('Link Copiado!', 'Seu link de amizade foi copiado para a área de transferência.', 'friend')
    }
  }

  // Scroll to bottom of DM messages automatically when opened or when messages change
  useEffect(() => {
    if (selectedDMUserId && directMessages.length > 0) {
      dmMessagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [selectedDMUserId, directMessages.length])

  // Resolve active group info
  const currentActiveGroup = useMemo(() => {
    if (!selectedGroupId) return null
    return groupChats.find(g => g.id === selectedGroupId) || null
  }, [selectedGroupId, groupChats])

  // Resolve active DM target user info across friendships, knownProfiles, and spaceMembers
  const dmUser = useMemo(() => {
    if (!selectedDMUserId) return null
    const formatStatusWithGame = (pres: any) => {
      if (pres?.current_game?.name) {
        const dur = formatGameDuration(pres.current_game.startedAt || pres.game_presence?.startedAt)
        return `Jogando ${pres.current_game.name}${dur ? ` • ${dur}` : ''}`
      }
      return pres?.custom_status || null
    }
    const friend = friendships.find(f => f.user.id === selectedDMUserId)
    if (friend) {
      const pres = presenceData[friend.user.id]
      return {
        id: friend.user.id,
        display_name: friend.user.display_name,
        avatar_url: friend.user.avatar_url,
        avatar_decoration: pres?.avatar_decoration || (friend.user as any).avatar_decoration || null,
        isFriend: true,
        status: formatStatusWithGame(pres)
      }
    }
    const known = knownProfiles[selectedDMUserId]
    if (known) {
      const pres = presenceData[known.id]
      return {
        id: known.id,
        display_name: known.display_name || 'Usuário',
        avatar_url: known.avatar_url,
        avatar_decoration: pres?.avatar_decoration || known.avatar_decoration || null,
        isFriend: false,
        status: formatStatusWithGame(pres)
      }
    }
    const member = spaceMembers.find(m => m.user?.id === selectedDMUserId)?.user
    if (member) {
      const pres = presenceData[member.id]
      return {
        id: member.id,
        display_name: member.display_name || 'Usuário',
        avatar_url: member.avatar_url,
        avatar_decoration: pres?.avatar_decoration || (member as any).avatar_decoration || null,
        isFriend: false,
        status: formatStatusWithGame(pres)
      }
    }
    return {
      id: selectedDMUserId,
      display_name: 'Usuário',
      avatar_url: undefined,
      avatar_decoration: null,
      isFriend: false,
      status: null
    }
  }, [selectedDMUserId, friendships, knownProfiles, spaceMembers, presenceData])

  // Lista de conversas diretas ativas e contatos para o menu lateral
  const dmConversations = useMemo(() => {
    const list: Array<{
      id: string
      display_name: string
      avatar_url?: string
      avatar_decoration?: string | null
      status: string
      presence_status: 'online' | 'idle' | 'dnd' | 'offline'
      isOnline: boolean
      unreadCount: number
      isFriend: boolean
      activeGame?: string | null
    }> = []

    const addedIds = new Set<string>()

    const resolveUserData = (userId: string) => {
      if (!userId || addedIds.has(userId) || userId === user.id || blockedUserIds?.has(userId)) return
      addedIds.add(userId)

      const friend = friendships.find(f => f.user.id === userId && f.status === 'accepted')
      const known = knownProfiles[userId]
      const member = spaceMembers.find(m => (m.user?.id || m.id) === userId)

      const dName = friend?.user.display_name || known?.display_name || member?.user?.display_name || member?.display_name || 'Usuário'
      const aUrl = friend?.user.avatar_url || known?.avatar_url || member?.user?.avatar_url || member?.avatar_url
      const pres = presenceData[userId]
      const isOnline = onlineUsers.has(userId)
      const pStatus: 'online' | 'idle' | 'dnd' | 'offline' = isOnline ? (pres?.presence_status || 'online') : 'offline'
      const deco = pres?.avatar_decoration || known?.avatar_decoration || (friend?.user as any)?.avatar_decoration || (member?.user as any)?.avatar_decoration || null

      let activeGame: string | null = null
      if (isOnline) {
        if (pres?.current_game?.name) {
          activeGame = pres.current_game.name
        } else if (pres?.game_presence?.name) {
          activeGame = pres.game_presence.name
        }
      }

      let statusText = 'Offline'
      if (isOnline) {
        if (activeGame) {
          statusText = `Jogando ${activeGame}`
        } else {
          statusText = pres?.custom_status || 'Disponível'
        }
      }

      list.push({
        id: userId,
        display_name: dName,
        avatar_url: aUrl,
        avatar_decoration: deco,
        status: statusText,
        presence_status: pStatus,
        isOnline,
        unreadCount: unreadDMs[userId] || 0,
        isFriend: Boolean(friend),
        activeGame
      })
    }

    if (selectedDMUserId) {
      resolveUserData(selectedDMUserId)
    }

    recentDMUserIds.forEach(id => resolveUserData(id))
    Object.keys(unreadDMs).forEach(id => resolveUserData(id))

    acceptedFriends.forEach(f => {
      resolveUserData(f.user.id)
    })

    // Ordem fixa, por nome. Antes a conversa aberta (e a última em que se clicou) pulava para o topo, e a
    // lista inteira mudava de lugar a cada clique.
    return sortConversationsByName(list)
  }, [selectedDMUserId, recentDMUserIds, unreadDMs, acceptedFriends, knownProfiles, spaceMembers, presenceData, onlineUsers, user.id, blockedUserIds])

  const filteredDMConversations = useMemo(() => {
    if (!dmSearchQuery.trim()) return dmConversations
    const q = dmSearchQuery.toLowerCase()
    return dmConversations.filter(c => c.display_name.toLowerCase().includes(q))
  }, [dmConversations, dmSearchQuery])

  const hour = new Date().getHours()
  const greeting = hour >= 5 && hour < 12 ? 'Bom dia' : hour >= 12 && hour < 18 ? 'Boa tarde' : 'Boa noite'
  const awakeText =
    onlineFriends.length === 0 ? 'Todo mundo está dormindo'
      : onlineFriends.length === 1 ? 'Uma pessoa online'
        : onlineFriends.length === 2 ? 'Duas pessoas online'
          : `${onlineFriends.length} pessoas online`

  return (
    <section className={`friends-workspace sala ${selectedDMUserId ? 'has-dm-open' : ''} ${!showSidebar ? 'sidebar-collapsed' : ''}`}>
      {/* 1. Left Sidebar: Navegação, Conversas Diretas (DMs) e Perfil */}
      <aside className={`friends-sidebar ${!showSidebar ? 'collapsed' : ''}`}>
        <div className="conv-head">
          <button
            type="button"
            className="conv-home"
            onClick={() => {
              onCloseDM()
              setSelectedGroupId?.(null)
              setFriendTab('online')
            }}
            title="Voltar ao início"
          >
            Conversas
            {pendingRequests.length > 0 && (selectedDMUserId || selectedGroupId) && (
              <span className="conv-badge" title={`${pendingRequests.length} solicitações pendentes`}>{pendingRequests.length}</span>
            )}
          </button>
          <button
            type="button"
            className="conv-tool"
            onClick={() => {
              if (searchOpen) setDmSearchQuery('')
              setSearchOpen(!searchOpen)
            }}
            title="Buscar (Ctrl+K)"
            aria-label="Buscar conversa"
            aria-expanded={searchOpen}
          >
            <SearchIcon style={{ width: 17, height: 17 }} />
          </button>
          {onCreateGroupChat && (
            <button type="button" className="conv-tool" onClick={() => setShowCreateGroupModal(true)} title="Criar novo grupo" aria-label="Criar novo grupo">
              <PlusIcon style={{ width: 17, height: 17 }} />
            </button>
          )}
          <button type="button" className="conv-tool conv-collapse" onClick={() => setShowSidebar(false)} title="Ocultar barra de conversas" aria-label="Ocultar barra de conversas">
            <PanelLeftCloseIcon style={{ width: 16, height: 16 }} />
          </button>
        </div>

        {searchOpen && (
          <input
            ref={friendsSearchRef}
            autoFocus
            type="text"
            className="conv-search"
            placeholder="Buscar..."
            aria-label="Buscar amigo ou conversa"
            value={dmSearchQuery}
            onChange={e => setDmSearchQuery(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Escape') {
                setDmSearchQuery('')
                setSearchOpen(false)
              }
            }}
          />
        )}

        {/* Lista de Conversas com Scroll */}
        <div className="friends-sidebar-scrollable" style={{ flex: 1, overflowY: 'auto', padding: '4px 6px 12px 6px' }}>
          {groupChats.length > 0 && <div className="conv-label">Grupos</div>}

          {groupChats.length > 0 && (
            <div className="dm-sidebar-list" style={{ marginBottom: '10px' }}>
              {groupChats.map(group => {
                const isSelected = selectedGroupId === group.id
                const unreadCount = unreadGroups[group.id] || 0
                const typingUsers = groupTypingUsers[group.id] || []
                return (
                  <div
                    key={group.id}
                    className={`conv-row ${isSelected ? 'active' : ''}`}
                    onClick={() => {
                      onCloseDM()
                      onOpenGroup ? onOpenGroup(group.id) : setSelectedGroupId?.(group.id)
                    }}
                    title={`Abrir grupo ${group.name}`}
                  >
                    <div className="dm-item-avatar-wrapper">
                      {group.avatar_url ? (
                        <img src={group.avatar_url} alt={group.name} loading="lazy" decoding="async" />
                      ) : (
                        <div style={{
                          width: '100%',
                          height: '100%',
                          borderRadius: '50%',
                          background: '#FF6B52',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 700,
                          fontSize: '12px',
                          color: '#000'
                        }}>
                          <UsersIcon style={{ width: '13px', height: '13px' }} />
                        </div>
                      )}
                    </div>

                    <div className="dm-item-text">
                      <span className="dm-item-name">{group.name}</span>
                      <span className="dm-item-sub">
                        {typingUsers.length > 0 ? (
                          <span className="dm-typing">Digitando...</span>
                        ) : (
                          `${group.members?.length || 0} membros`
                        )}
                      </span>
                    </div>

                    {unreadCount > 0 && (
                      <span className="dm-unread-badge">{unreadCount}</span>
                    )}
                  </div>
                )
              })}
            </div>
          )}

          {groupChats.length > 0 && <div className="conv-label">Mensagens diretas</div>}
          {filteredDMConversations.length > 0 ? (
            <div className="dm-sidebar-list">
              {filteredDMConversations.map(conv => {
                const isSelected = selectedDMUserId === conv.id
                const isRecentOnly = !conv.isFriend && recentDMUserIds.includes(conv.id)
                return (
                  <div
                    key={conv.id}
                    className={`conv-row ${isSelected ? 'active' : ''} ${conv.isOnline ? '' : 'is-asleep'}`}
                    onClick={() => {
                      setSelectedGroupId?.(null)
                      onOpenDM(conv.id)
                    }}
                    title={`Abrir conversa com ${conv.display_name}`}
                  >
                    <div className="dm-item-avatar-wrapper">
                      <div className="friend-avatar" style={{ width: '100%', height: '100%', fontSize: 13, position: 'relative', ...(conv.avatar_url ? {} : { background: avatarColor(conv.display_name), color: '#1b1524' }) }}>
                        {conv.avatar_url ? (
                          <img src={conv.avatar_url} alt={conv.display_name} loading="lazy" decoding="async" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%', display: 'block' }} />
                        ) : (
                          conv.display_name.slice(0, 1).toUpperCase()
                        )}
                        {conv.avatar_decoration && conv.avatar_decoration !== 'none' && (
                          <AvatarDecoration decorationId={conv.avatar_decoration} />
                        )}
                      </div>
                    </div>

                    <div className="dm-item-text">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <span className="dm-item-name">{conv.display_name}</span>
                        {isRecentOnly && (
                          <span className="dm-tag-badge" title="Membro não está na sua lista de amigos">servidor</span>
                        )}
                      </div>
                      {isFriendTyping && isSelected && (
                        <span className="dm-item-sub"><span className="dm-typing">Digitando...</span></span>
                      )}
                    </div>

                    {conv.unreadCount > 0 && (
                      <span className="dm-unread-badge">{conv.unreadCount}</span>
                    )}

                    {isRecentOnly && onRemoveRecentDM && (
                      <button
                        type="button"
                        className="dm-dismiss-btn"
                        onClick={(e) => {
                          e.stopPropagation()
                          onRemoveRecentDM(conv.id)
                        }}
                        title="Fechar conversa recente"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="dm-sidebar-empty">
              {dmSearchQuery ? 'Nenhuma conversa encontrada.' : 'Nenhum chat aberto. Inicie uma conversa com seus amigos!'}
            </div>
          )}
        </div>

        <UnifiedUserProfileFooter
          displayName={profileDisplayName}
          avatarUrl={profileAvatarUrl}
          presenceStatus={presenceStatus}
          showStatusMenu={showStatusMenu}
          setShowStatusMenu={setShowStatusMenu}
          updatePresenceStatus={updatePresenceStatus}
          theme={theme as 'light' | 'dark'}
          toggleTheme={toggleTheme}
          onOpenSettings={() => setPage('Configurações')}
          onOpenWhatsNew={onOpenWhatsNew}
          onSignOut={onSignOut}
          myGamePresence={myGamePresence}
          avatarDecoration={avatarDecoration}
        />
      </aside>

      {/* 2. Center Content Area: Full Group Chat if active, otherwise DM Chat or Friends Hub */}
      {selectedGroupId && currentActiveGroup ? (
        <GroupConversation
          currentActiveGroup={currentActiveGroup}
          showSidebar={showSidebar}
          setShowSidebar={setShowSidebar}
          onCloseGroup={() => setSelectedGroupId?.(null)}
          onLeaveGroupChat={onLeaveGroupChat}
          groupMessages={groupMessages}
          user={user}
          profileDisplayName={profileDisplayName}
          onDeleteGroupMessage={onDeleteGroupMessage}
          openLightbox={openLightbox}
          groupTypingUsers={groupTypingUsers}
          groupDraft={groupDraft}
          setGroupDraft={setGroupDraft}
          notifyGroupTyping={notifyGroupTyping}
          onSendGroupMessage={onSendGroupMessage}
          onUploadGroupFile={onUploadGroupFile}
          isUploading={isUploading}
          onForwardMessage={onForwardMessage}
          messageReactions={messageReactions}
          onToggleReaction={onToggleReaction}
          showToast={showToast}
        />
      ) : selectedDMUserId && dmUser ? (
        <DMConversation
          dmUser={dmUser}
          showSidebar={showSidebar}
          setShowSidebar={setShowSidebar}
          onCloseDM={onCloseDM}
          onlineUsers={onlineUsers}
          onAddFriend={onAddFriend}
          onStartCall={onStartCall}
          onBlockUser={onBlockUser}
          onUnblockUser={onUnblockUser}
          blockedUserIds={blockedUserIds}
          activeDirectCall={activeDirectCall}
          isMuted={isMuted}
          toggleMute={toggleMute}
          isDeafened={isDeafened}
          toggleDeafen={toggleDeafen}
          endDirectCall={endDirectCall}
          dmMessagesContainerRef={dmMessagesContainerRef}
          dmMessagesEndRef={dmMessagesEndRef}
          directMessages={directMessages}
          user={user}
          profileDisplayName={profileDisplayName}
          onToggleSaveDM={onToggleSaveDM}
          isMessageSaved={isMessageSaved}
          onDeleteDM={onDeleteDM}
          openLightbox={openLightbox}
          handleToggleVoicePlay={handleToggleVoicePlay}
          voiceNoteAudioRef={voiceNoteAudioRef}
          activePlayingVoiceNote={activePlayingVoiceNote}
          voiceNotePlaySpeed={voiceNotePlaySpeed}
          handleChangeVoiceSpeed={handleChangeVoiceSpeed}
          isVoiceNoteRecording={isVoiceNoteRecording}
          voiceNoteTarget={voiceNoteTarget}
          voiceNoteDuration={voiceNoteDuration}
          onCancelVoiceNote={onCancelVoiceNote}
          onStopVoiceNote={onStopVoiceNote}
          isFriendTyping={isFriendTyping}
          pendingDMPastedFile={pendingDMPastedFile}
          pendingDMImagePreview={pendingDMImagePreview}
          removePendingDMImage={removePendingDMImage}
          handleDMComposeSubmit={handleDMComposeSubmit}
          dmFileRef={dmFileRef}
          isUploading={isUploading}
          onUploadFile={onUploadFile}
          onStartVoiceNote={onStartVoiceNote}
          showDMStickerPicker={showDMStickerPicker}
          setShowDMStickerPicker={setShowDMStickerPicker}
          dmDraft={dmDraft}
          setDmDraft={setDmDraft}
          notifyDMTyping={notifyDMTyping}
          handleDMPaste={handleDMPaste}
          onSendDMSticker={onSendDMSticker}
          onSendDirectMessage={onSendDirectMessage}
          onForwardMessage={onForwardMessage}
          messageReactions={messageReactions}
          onToggleReaction={onToggleReaction}
          showToast={showToast}
        />
      ) : (
        <section className="friends-content sala-home">
          <div className="sala-scroll">
            <header className="sala-header">
              {!showSidebar && (
                <button type="button" className="sala-btn square" onClick={() => setShowSidebar(true)} title="Mostrar a barra de conversas" aria-label="Mostrar a barra de conversas">
                  <PanelLeftIcon style={{ width: 17, height: 17 }} />
                </button>
              )}
              <div className="sala-hello">
                {friendTab === 'pending' ? (
                  <h1>Pedidos de amizade</h1>
                ) : (
                  <>
                    <h1>{greeting}, {(profileDisplayName || 'gamer').split(' ')[0]}</h1>
                    <p>{awakeText}{voiceCall ? ' e uma call rolando.' : '.'}</p>
                  </>
                )}
              </div>
              <div className="sala-header-actions">
                {friendTab === 'pending' ? (
                  <button type="button" className="sala-btn" onClick={() => setFriendTab('online')}>Voltar ao início</button>
                ) : pendingRequests.length > 0 && (
                  <button type="button" className="sala-btn" onClick={() => setFriendTab('pending')}>
                    {pendingRequests.length} {pendingRequests.length === 1 ? 'pedido de amizade' : 'pedidos de amizade'}
                  </button>
                )}
                <button type="button" className="sala-btn primary" onClick={() => setShowAddFriendModal(true)}>
                  <PlusIcon style={{ width: 16, height: 16 }} />
                  <span>Adicionar amigo</span>
                </button>
              </div>
            </header>

            {(friendTab === 'online' || friendTab === 'all') && (
              <>
                {voiceCall && <CallHero call={voiceCall} />}
                <FriendsList
                  friendsList={filterList(acceptedFriends)}
                  isSearching={Boolean(dmSearchQuery.trim())}
                  onAddFriendClick={() => setShowAddFriendModal(true)}
                  onlineUsers={onlineUsers}
                  presenceData={presenceData}
                  unreadDMs={unreadDMs}
                  onOpenDM={onOpenDM}
                  onStartCall={onStartCall}
                  onInspectMember={onInspectMember}
                  onBlockUser={onBlockUser}
                  removeFriendship={removeFriendship}
                />
              </>
            )}

            {(friendTab === 'pending' || friendTab === 'add') && (
              <FriendRequests
                friendTab={friendTab}
                setFriendTab={setFriendTab}
                pendingRequests={filterList(pendingRequests)}
                acceptFriendRequest={acceptFriendRequest}
                removeFriendship={removeFriendship}
                user={user}
                profileDisplayName={profileDisplayName}
                copyFriendLink={copyFriendLink}
                friendSearchQuery={friendSearchQuery}
                setFriendSearchQuery={setFriendSearchQuery}
                sendFriendRequest={sendFriendRequest}
                friendSearchNotice={friendSearchNotice}
                suggestedMembers={suggestedMembers}
              />
            )}
          </div>
        </section>
      )}

      {showAddFriendModal && (
        <AddFriendModal
          onClose={() => setShowAddFriendModal(false)}
          profileDisplayName={profileDisplayName}
          copyFriendLink={copyFriendLink}
          friendSearchQuery={friendSearchQuery}
          setFriendSearchQuery={setFriendSearchQuery}
          sendFriendRequest={sendFriendRequest}
          friendSearchNotice={friendSearchNotice}
          suggestedMembers={suggestedMembers}
        />
      )}

      {showCreateGroupModal && onCreateGroupChat && (
        <CreateGroupChatModal
          onClose={() => setShowCreateGroupModal(false)}
          onCreateGroup={onCreateGroupChat}
          acceptedFriends={acceptedFriends}
        />
      )}
    </section>
  )
})
