import { useState, useRef, useEffect, useMemo, useCallback, type FormEvent } from 'react'
import type { User } from '@supabase/supabase-js'
import type { Space, Channel } from '../types'
import { useSpacesStore } from '../stores/useSpacesStore'
import { playJoinSound } from '../lib/soundEffects'
import { parseInvite } from '../lib/invite'
import { joinSpaceWithInvite } from '../lib/spaceInvites'
import { installPresenceTrackThrottle } from '../lib/presenceThrottle'
import { startBackgroundSync } from '../lib/backgroundSync'
import { onNotice } from '../lib/realtimeNotices'

export interface UseEchoSpacesOptions {
  user: User
  getProfileDisplayName?: () => string
  getProfileAvatarUrl?: () => string
  displayName: string
  getAvatarDecoration?: () => string
  getProfileEffect?: () => string
  getMyGamePresence?: () => any
  setPage: (page: any) => void
  showToast: (title: string, message: string, type?: 'info' | 'message' | 'friend') => void
  setError: (err: string) => void
  handleJoinVoice?: (channelId: string, explicitSpaceId?: string) => Promise<void>
  addAuditLog?: (spaceId: string, action: string) => void
  loadSpaceRoles?: (spaceId: string) => Promise<void>
  loadMemberRoles?: (spaceId: string) => Promise<void>
  setMessages?: (msgs: any[]) => void
  supabase: any
}

export function useEchoSpaces({
  user,
  getProfileDisplayName,
  getProfileAvatarUrl,
  displayName,
  getAvatarDecoration,
  getProfileEffect,
  getMyGamePresence,
  setPage,
  showToast,
  setError,
  handleJoinVoice,
  addAuditLog,
  loadSpaceRoles,
  loadMemberRoles,
  setMessages,
  supabase,
}: UseEchoSpacesOptions) {
  const [spaces, setSpaces] = useState<Space[]>([])
  const [expandedSpace, setExpandedSpace] = useState<string | null>(null)
  const [spaceChannels, setSpaceChannels] = useState<Record<string, Channel[]>>({})
  const spaceChannelsRef = useRef(spaceChannels)
  spaceChannelsRef.current = spaceChannels
  const [selectedChannel, setSelectedChannel] = useState<Channel | null>(null)
  
  // Mapa isolado de membros por space_id: Record<spaceId, Member[]>
  const [spaceMembersMap, setSpaceMembersMap] = useState<Record<string, any[]>>({})
  const spaceMembersMapRef = useRef<Record<string, any[]>>({})
  spaceMembersMapRef.current = spaceMembersMap

  const activeSpaceId = expandedSpace || selectedChannel?.space_id || null

  // Lista de membros do espaço ativo atual (estritamente isolado por spaceId)
  const spaceMembers = useMemo(() => {
    if (!activeSpaceId) return []
    return spaceMembersMap[activeSpaceId] || []
  }, [spaceMembersMap, activeSpaceId])

  const setSpaceMembers = useCallback((updater: any[] | ((prev: any[]) => any[])) => {
    const currentId = expandedSpace || selectedChannel?.space_id || null
    if (!currentId) return
    setSpaceMembersMap(prevMap => {
      const currentList = prevMap[currentId] || []
      const nextList = typeof updater === 'function' ? updater(currentList) : updater
      return {
        ...prevMap,
        [currentId]: nextList
      }
    })
  }, [expandedSpace, selectedChannel?.space_id])

  const spaceMembersRef = useRef<any[]>([])
  spaceMembersRef.current = spaceMembers
  const registeredSpacesRef = useRef<Set<string>>(new Set())
  const loadSpaceMembersTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Sincronização automática com a Zustand store (useSpacesStore)
  useEffect(() => {
    useSpacesStore.getState().setSpaces(spaces)
  }, [spaces])

  useEffect(() => {
    useSpacesStore.getState().setExpandedSpace(expandedSpace)
  }, [expandedSpace])

  useEffect(() => {
    useSpacesStore.getState().setSpaceChannels(spaceChannels)
  }, [spaceChannels])

  useEffect(() => {
    useSpacesStore.getState().setSelectedChannel(selectedChannel)
  }, [selectedChannel])

  useEffect(() => {
    useSpacesStore.getState().setSpaceMembersMap(spaceMembersMap)
  }, [spaceMembersMap])

  useEffect(() => {
    useSpacesStore.getState().setSpaceMembers(spaceMembers)
  }, [spaceMembers])

  // Limpa caches corrompidos de versões anteriores do localStorage na inicialização
  useEffect(() => {
    try {
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const key = localStorage.key(i)
        if (key && key.startsWith('echo-space-members-')) {
          localStorage.removeItem(key)
        }
      }
    } catch (e) {}
  }, [])

  // Space Creation & Invitation States
  const [newSpace, setNewSpace] = useState('')
  const [creating, setCreating] = useState(false)
  const [showAddSpaceModal, setShowAddSpaceModal] = useState(false)
  const [joinSpaceCode, setJoinSpaceCode] = useState('')
  const [joining, setJoining] = useState(false)

  // Channel Creation States
  const [showNewChannel, setShowNewChannel] = useState<string | null>(null)
  const [newChannelName, setNewChannelName] = useState('')
  const [newChannelType, setNewChannelType] = useState<'text' | 'voice'>('text')
  const [newChannelTopic, setNewChannelTopic] = useState('')
  const [newChannelIsAnnouncement, setNewChannelIsAnnouncement] = useState(false)
  const [newChannelUserLimit, setNewChannelUserLimit] = useState<number>(0)
  const [newChannelSlowmode, setNewChannelSlowmode] = useState<number>(0)
  const [newChannelCategory, setNewChannelCategory] = useState('')
  const [newChannelIsPrivate, setNewChannelIsPrivate] = useState(false)
  const [newChannelAllowedRoles, setNewChannelAllowedRoles] = useState<string[]>([])
  const [newChannelIsWelcome, setNewChannelIsWelcome] = useState(false)

  // Keep spaceChannelsRef updated
  useEffect(() => {
    spaceChannelsRef.current = spaceChannels
  }, [spaceChannels])

  async function ensureProfile() {
    if (!supabase) return
    await supabase.from('profiles').upsert({ id: user.id, display_name: displayName }, { onConflict: 'id', ignoreDuplicates: true })
  }

  async function loadSpaces() {
    const isMock = typeof window !== 'undefined' && window.location.search.includes('mock=true')
    if (isMock) {
      const mockSp: Space = { id: 'space-mock-1', name: 'Echo Lounge', description: '', creator_id: user.id, created_at: new Date().toISOString() }
      setSpaces([mockSp])
      setExpandedSpace(mockSp.id)
      loadChannelsForSpace(mockSp.id)
      return
    }
    if (!supabase) return
    await ensureProfile()
    const { data, error: queryError } = await supabase.from('space_members').select('spaces(*)').eq('user_id', user.id)
    if (queryError) { setError(queryError.message); return }

    let localMeta: Record<string, { icon_url?: string; banner_url?: string; banner_theme?: string; welcome_channel_id?: string }> = {}
    try {
      localMeta = JSON.parse(localStorage.getItem('echo-spaces-metadata') || '{}')
    } catch {
      localMeta = {}
    }

    const result = (data ?? []).map((row: any) => {
      const sp = Array.isArray(row.spaces) ? row.spaces[0] : row.spaces
      if (!sp) return null
      return {
        ...sp,
        icon_url: sp.icon_url || localMeta[sp.id]?.icon_url || '',
        banner_url: sp.banner_url || localMeta[sp.id]?.banner_url || '',
        banner_theme: sp.banner_theme || localMeta[sp.id]?.banner_theme || null,
        welcome_channel_id: sp.welcome_channel_id !== undefined ? sp.welcome_channel_id : (localMeta[sp.id]?.welcome_channel_id || null)
      }
    }).filter((space: any): space is Space => Boolean(space))

    setSpaces(result)
    useSpacesStore.getState().setSpaces(result)
    if (result.length > 0) {
      const targetSpaceId = expandedSpace || result[0].id
      if (!expandedSpace) {
        setExpandedSpace(targetSpaceId)
      }
      if (!spaceChannelsRef.current[targetSpaceId] || spaceChannelsRef.current[targetSpaceId].length === 0) {
        loadChannelsForSpace(targetSpaceId)
      }
    }
  }

  // Entrei, saí ou fui removido de um espaço: o banco avisa na minha caixa de entrada (migração 15)
  useEffect(() => {
    if (!supabase || !user?.id) return
    return onNotice('space-membership', () => {
      loadSpaces()
    })
  }, [supabase, user?.id])

  async function loadChannelsForSpace(spaceId: string) {
    const isMock = typeof window !== 'undefined' && window.location.search.includes('mock=true')
    if (isMock) {
      const mockChs: Channel[] = [
        { id: 'mock-ch-general', name: 'geral', type: 'text', space_id: spaceId, position: 0, topic: 'Bate-papo da comunidade' },
        { id: 'mock-ch-voice', name: 'Voz & Resenha', type: 'voice', space_id: spaceId, position: 1, topic: 'Canal de voz aberto' }
      ]
      setSpaceChannels(prev => ({ ...prev, [spaceId]: mockChs }))
      if (!selectedChannel) {
        setSelectedChannel(window.location.search.includes('channel=text') ? mockChs[0] : mockChs[1])
      }
      return mockChs
    }
    if (!supabase) return []
    const { data, error: queryError } = await supabase.from('channels').select('*').eq('space_id', spaceId).order('position')
    if (queryError) { setError(queryError.message); return [] }

    let localChannelMeta: Record<string, { topic?: string; position?: number; is_announcement?: boolean; user_limit?: number; slowmode_seconds?: number; category?: string; is_private?: boolean; allowed_role_ids?: string[] }> = {}
    try {
      localChannelMeta = JSON.parse(localStorage.getItem('echo-channels-metadata') || '{}')
    } catch {
      localChannelMeta = {}
    }

    const result = ((data ?? []) as any[]).map((ch, idx) => ({
      id: ch.id,
      name: ch.name,
      type: ch.type,
      space_id: ch.space_id,
      topic: ch.topic || localChannelMeta[ch.id]?.topic || '',
      position: ch.position !== undefined ? ch.position : (localChannelMeta[ch.id]?.position !== undefined ? localChannelMeta[ch.id]?.position : idx),
      is_announcement: ch.is_announcement !== undefined ? ch.is_announcement : (localChannelMeta[ch.id]?.is_announcement || false),
      user_limit: ch.user_limit !== undefined ? ch.user_limit : (localChannelMeta[ch.id]?.user_limit || 0),
      slowmode_seconds: ch.slowmode_seconds !== undefined ? ch.slowmode_seconds : (localChannelMeta[ch.id]?.slowmode_seconds || 0),
      category: ch.category || localChannelMeta[ch.id]?.category || '',
      is_private: ch.is_private !== undefined ? ch.is_private : (localChannelMeta[ch.id]?.is_private || false),
      allowed_role_ids: ch.allowed_role_ids !== undefined ? ch.allowed_role_ids : (localChannelMeta[ch.id]?.allowed_role_ids || [])
    }))

    result.sort((a, b) => (a.position ?? 0) - (b.position ?? 0))

    setSpaceChannels(prev => ({ ...prev, [spaceId]: result }))
    if (result.length > 0) {
      if (!selectedChannel || selectedChannel.space_id !== spaceId) {
        const firstText = result.find(c => c.type === 'text') || result[0]
        if (firstText) {
          setSelectedChannel(firstText)
        }
      }
    }
    return result
  }

  async function loadSpaceMembers(spaceId: string) {
    if (!supabase || !spaceId) return
    try {
      const memberMap = new Map<string, any>()

      // 1. Consulta membros do banco de dados na tabela space_members (FONTE REAL DE VERDADE)
      let dbSuccess = false
      try {
        const { data, error: queryError } = await supabase
          .from('space_members')
          .select('role, user:profiles(id, display_name, avatar_url, avatar_decoration, profile_effect, banner_url, banner_preset, bio, pronouns, custom_status)')
          .eq('space_id', spaceId)

        if (!queryError && data) {
          data.forEach((row: any) => {
            const u = Array.isArray(row.user) ? row.user[0] : row.user
            if (u?.id) {
              memberMap.set(u.id, { role: row.role || 'member', user: u, space_id: spaceId })
              dbSuccess = true
            }
          })
        }
      } catch (dbErr) {
        console.warn("loadSpaceMembers db error", dbErr)
      }

      // 2. Fallback: Se o join direto falhou, busca por user_id e perfis separadamente
      if (!dbSuccess && memberMap.size === 0) {
        try {
          const { data: directMembers } = await supabase
            .from('space_members')
            .select('user_id, role')
            .eq('space_id', spaceId)

          if (directMembers && directMembers.length > 0) {
            const uIds = directMembers.map((d: any) => d.user_id)
            const { data: profs } = await supabase
              .from('profiles')
              .select('id, display_name, avatar_url, avatar_decoration, profile_effect, banner_url, banner_preset, bio, pronouns, custom_status')
              .in('id', uIds)

            const profMap = new Map((profs || []).map((p: any) => [p.id, p]))
            directMembers.forEach((d: any) => {
              const u = profMap.get(d.user_id) || { id: d.user_id, display_name: 'Membro', avatar_url: '' }
              memberMap.set(d.user_id, { role: d.role || 'member', user: u, space_id: spaceId })
            })
          }
        } catch (fbErr) {
          console.warn("loadSpaceMembers direct fallback error", fbErr)
        }
      }

      // 3. Garante que o Criador/Dono do servidor está na lista
      const spObj = spaces.find(s => s.id === spaceId)
      if (spObj && spObj.creator_id && !memberMap.has(spObj.creator_id)) {
        try {
          const { data: creatorProf } = await supabase
            .from('profiles')
            .select('id, display_name, avatar_url, avatar_decoration, profile_effect, banner_url, banner_preset, bio, pronouns, custom_status')
            .eq('id', spObj.creator_id)
            .maybeSingle()

          if (creatorProf) {
            memberMap.set(spObj.creator_id, { role: 'owner', user: creatorProf, space_id: spaceId })
          }
        } catch (error) { console.warn('[Espaços] Falha ao carregar o perfil do dono do espaço:', error) }
      }

      // 4. Se o usuário logado for o criador do servidor, garante na lista
      const profName = getProfileDisplayName ? getProfileDisplayName() : displayName
      const profAvatar = getProfileAvatarUrl ? getProfileAvatarUrl() : ''

      if (user && !memberMap.has(user.id) && spObj?.creator_id === user.id) {
        const myMemberObj = {
          role: 'owner',
          user: { 
            id: user.id, 
            display_name: profName || 'Membro', 
            avatar_url: profAvatar,
            avatar_decoration: getAvatarDecoration ? getAvatarDecoration() : null,
            profile_effect: getProfileEffect ? getProfileEffect() : null,
            banner_url: localStorage.getItem(`echo-banner-custom-${user.id}`) || localStorage.getItem('echo-banner-custom') || null,
            banner_preset: localStorage.getItem(`echo-banner-preset-${user.id}`) || localStorage.getItem('echo-banner-preset') || 'synthwave'
          },
          space_id: spaceId
        }
        memberMap.set(user.id, myMemberObj)
        if (!registeredSpacesRef.current.has(spaceId)) {
          registeredSpacesRef.current.add(spaceId)
          supabase.from('space_members').upsert({ space_id: spaceId, user_id: user.id, role: 'owner' }).then(() => {})
        }
      }

      const finalList = Array.from(memberMap.values())
      setSpaceMembersMap(prev => ({
        ...prev,
        [spaceId]: finalList
      }))
    } catch (err) {
      console.warn("loadSpaceMembers catch", err)
    }
  }

  // Realtime space members and presence subscription
  useEffect(() => {
    const currentSpaceId = expandedSpace || selectedChannel?.space_id
    if (!supabase || !currentSpaceId) {
      return
    }

    loadSpaceMembers(currentSpaceId)
    loadSpaceRoles?.(currentSpaceId)
    loadMemberRoles?.(currentSpaceId)

    const debouncedLoadMembers = (spId: string) => {
      if (loadSpaceMembersTimeoutRef.current) {
        clearTimeout(loadSpaceMembersTimeoutRef.current)
      }
      loadSpaceMembersTimeoutRef.current = setTimeout(() => {
        loadSpaceMembers(spId)
      }, 600)
    }

    // Mudanças do espaço aberto: o banco avisa pelo canal privado do espaço (useEchoSpaceEvents) e a lista
    // é recarregada pela API. Antes eram ouvintes de tabela num canal público.
    const forThisSpace = (handler: () => void) => (notice: { space_id: string }) => {
      if (notice?.space_id === currentSpaceId) handler()
    }
    const stopSpaceNotices = [
      onNotice('members-changed', forThisSpace(() => debouncedLoadMembers(currentSpaceId))),
      onNotice('roles-changed', forThisSpace(() => { loadSpaceRoles?.(currentSpaceId) })),
      onNotice('member-roles-changed', forThisSpace(() => { loadMemberRoles?.(currentSpaceId) })),
      onNotice('space-updated', forThisSpace(() => { loadSpaces() })),
      onNotice('member-profile', (updated) => {
        if (!updated?.id) return
        setSpaceMembersMap(prev => {
          const list = prev[currentSpaceId] || []
          const idx = list.findIndex(m => (m.user?.id || m.id) === updated.id)
          if (idx === -1) return prev
          const nextList = [...list]
          nextList[idx] = {
            ...nextList[idx],
            user: {
              ...nextList[idx].user,
              display_name: updated.display_name || nextList[idx].user.display_name,
              avatar_url: updated.avatar_url ?? nextList[idx].user.avatar_url,
              avatar_decoration: updated.avatar_decoration ?? nextList[idx].user.avatar_decoration,
              profile_effect: updated.profile_effect ?? nextList[idx].user.profile_effect
            }
          }
          return { ...prev, [currentSpaceId]: nextList }
        })
      })
    ]

    // Canal Realtime de Presença do Servidor (WebSockets direto, imune a RLS)
    const spacePresenceChannel = supabase.channel(`space-presence-${currentSpaceId}`, {
      // Privado: só membros do espaço (regra em realtime.messages, migração 13)
      config: { private: true, presence: { key: user.id } }
    })
    // Limite do Realtime: 5 atualizações de presença / 30s por cliente (senão o canal é fechado)
    installPresenceTrackThrottle(spacePresenceChannel)

    const handleSpacePresenceSync = () => {
      const state = spacePresenceChannel.presenceState()
      const liveUsers: any[] = []
      Object.keys(state).forEach(key => {
        const presList = state[key]
        if (presList && presList.length > 0) {
          const p = presList[0] as any
          if (p && p.user_id) {
            liveUsers.push({
              role: p.role || 'member',
              user: {
                id: p.user_id,
                display_name: p.display_name || 'Membro',
                avatar_url: p.avatar_url,
                avatar_decoration: p.avatar_decoration,
                profile_effect: p.profile_effect,
                current_game: p.current_game || p.game_presence || null,
                game_presence: p.game_presence || p.current_game || null,
                presence_status: p.presence_status || 'online',
                custom_status: p.custom_status || null
              }
            })
          }
        }
      })

      if (liveUsers.length > 0) {
        setSpaceMembersMap(prevMap => {
          const list = prevMap[currentSpaceId] || []
          if (list.length === 0) return prevMap
          const map = new Map<string, any>()
          list.forEach(m => { if (m?.user?.id) map.set(m.user.id, m) })

          let hasChanges = false
          liveUsers.forEach(liveU => {
            const existing = map.get(liveU.user.id)
            if (existing) {
              // Atualiza cosméticos, display name e atividades em tempo real para membros existentes
              const updated = {
                ...existing,
                user: {
                  ...existing.user,
                  display_name: liveU.user.display_name || existing.user.display_name,
                  avatar_url: liveU.user.avatar_url ?? existing.user.avatar_url,
                  avatar_decoration: (liveU.user.avatar_decoration !== undefined && liveU.user.avatar_decoration !== null && liveU.user.avatar_decoration !== '')
                    ? liveU.user.avatar_decoration
                    : (existing.user.avatar_decoration || null),
                  profile_effect: (liveU.user.profile_effect !== undefined && liveU.user.profile_effect !== null && liveU.user.profile_effect !== '')
                    ? liveU.user.profile_effect
                    : (existing.user.profile_effect || null),
                  current_game: liveU.user.current_game !== undefined ? liveU.user.current_game : (existing.user.current_game || null),
                  game_presence: liveU.user.game_presence !== undefined ? liveU.user.game_presence : (existing.user.game_presence || null),
                  presence_status: liveU.user.presence_status || existing.user.presence_status || 'online',
                  custom_status: liveU.user.custom_status !== undefined ? liveU.user.custom_status : (existing.user.custom_status || null)
                }
              }
              map.set(liveU.user.id, updated)
              hasChanges = true
            }
          })
          if (!hasChanges) return prevMap
          return {
            ...prevMap,
            [currentSpaceId]: Array.from(map.values())
          }
        })
      }
    }

    const trackSpacePresence = async () => {
      const spObj = spaces.find(s => s.id === currentSpaceId)
      const isOwner = spObj?.creator_id === user.id
      const deco = getAvatarDecoration ? getAvatarDecoration() : ''
      const eff = getProfileEffect ? getProfileEffect() : ''
      const savedDecoration = localStorage.getItem(`echo-avatar-decoration-${user.id}`) || localStorage.getItem('echo-avatar-decoration') || deco || ''
      const savedEffect = localStorage.getItem(`echo-profile-effect-${user.id}`) || localStorage.getItem('echo-profile-effect') || eff || ''
      const profName = getProfileDisplayName ? getProfileDisplayName() : displayName
      const profAvatar = getProfileAvatarUrl ? getProfileAvatarUrl() : ''

      const currentGameData = getMyGamePresence ? getMyGamePresence() : null
      const savedPresStatus = localStorage.getItem('echo-presence-status') || 'online'
      const gameData = savedPresStatus === 'invisible' ? null : (currentGameData || null)
      const savedCustomStatus = savedPresStatus === 'invisible' ? '' : (localStorage.getItem('echo-custom-status') || '')

      await spacePresenceChannel.track({
        user_id: user.id,
        display_name: profName || displayName,
        avatar_url: profAvatar,
        role: isOwner ? 'owner' : 'member',
        space_id: currentSpaceId,
        avatar_decoration: savedDecoration,
        profile_effect: savedEffect,
        presence_status: savedPresStatus,
        custom_status: savedCustomStatus,
        current_game: gameData,
        game_presence: gameData
      }).catch(() => {})
    }

    spacePresenceChannel
      .on('presence', { event: 'sync' }, handleSpacePresenceSync)
      .on('presence', { event: 'join' }, handleSpacePresenceSync)
      .on('presence', { event: 'leave' }, handleSpacePresenceSync)
      .subscribe(async (status: string) => {
        if (status === 'SUBSCRIBED') {
          await trackSpacePresence()
          handleSpacePresenceSync()
        }
      })

    const handlePresenceRefresh = () => {
      trackSpacePresence()
    }
    window.addEventListener('echo-profile-updated', handlePresenceRefresh)
    window.addEventListener('echo-presence-refresh', handlePresenceRefresh)
    window.addEventListener('storage', handlePresenceRefresh)

    // A presença é só WebSocket e continua a cada 60s; a releitura dos membros (consulta ao banco) é a rara
    const syncInterval = setInterval(() => {
      trackSpacePresence()
    }, 60000)
    const stopMembersSync = startBackgroundSync(() => loadSpaceMembers(currentSpaceId))

    return () => {
      if (loadSpaceMembersTimeoutRef.current) {
        clearTimeout(loadSpaceMembersTimeoutRef.current)
      }
      clearInterval(syncInterval)
      stopMembersSync()
      window.removeEventListener('echo-profile-updated', handlePresenceRefresh)
      window.removeEventListener('echo-presence-refresh', handlePresenceRefresh)
      window.removeEventListener('storage', handlePresenceRefresh)
      spacePresenceChannel.untrack().catch(() => {})
      stopSpaceNotices.forEach(stop => stop())
      supabase?.removeChannel(spacePresenceChannel)
    }
  }, [expandedSpace, selectedChannel?.space_id, user?.id])

  // Sync channels on expandedSpace change
  useEffect(() => {
    if (expandedSpace) {
      if (selectedChannel && selectedChannel.space_id !== expandedSpace) {
        setMessages?.([])
        const chs = spaceChannelsRef.current[expandedSpace] || []
        const firstCh = chs.find(c => c.type === 'text') || chs[0] || null
        setSelectedChannel(firstCh)
      }
      loadChannelsForSpace(expandedSpace)
    }
  }, [expandedSpace])

  async function createSpace(event: FormEvent) {
    event.preventDefault(); if (!supabase || !newSpace.trim()) return
    setCreating(true); setError('')
    const { data: space, error: spaceError } = await supabase.from('spaces').insert({ name: newSpace.trim(), creator_id: user.id }).select().single()
    if (spaceError || !space) { setError(spaceError?.message ?? 'Não foi possível criar o espaço.'); setCreating(false); return }
    await supabase.from('space_members').insert({ space_id: space.id, user_id: user.id, role: 'owner' })
    await supabase.from('channels').insert({ space_id: space.id, name: 'Geral', type: 'text', position: 0 })
    setNewSpace(''); setCreating(false)
    await loadSpaces()
    setExpandedSpace(space.id)
    await loadChannelsForSpace(space.id)
  }

  async function processSpaceInvite(rawInput: string) {
    if (!supabase || !rawInput.trim()) return
    setJoining(true)
    setError('')

    const parsed = parseInvite(rawInput)
    const targetChannelId = parsed?.channelId || null

    const fail = (message: string) => {
      setError(message)
      showToast('Convite Inválido', message, 'info')
      setJoining(false)
    }

    if (!parsed) {
      fail('Link ou código de convite inválido.')
      return
    }

    try {
      let spaceId: string
      let spaceName: string
      let alreadyMember: boolean

      if (parsed.code) {
        // A entrada acontece no servidor, que valida expiração, limite de usos e revogação
        // (e já atribui o cargo padrão do espaço ao novo membro).
        const joined = await joinSpaceWithInvite(supabase, parsed.code)
        spaceId = joined.spaceId
        spaceName = joined.name
        alreadyMember = joined.alreadyMember
      } else {
        // Link antigo (traz o UUID do espaço): só serve para quem já é membro. Quem não é precisa de um convite novo.
        const legacyId = parsed.legacySpaceId as string
        const { data: member } = await supabase
          .from('space_members')
          .select('space_id')
          .eq('space_id', legacyId)
          .eq('user_id', user.id)
          .maybeSingle()

        if (!member) {
          fail('Este link de convite é antigo e não vale mais. Peça um novo link a quem te convidou.')
          return
        }
        spaceId = legacyId
        spaceName = spaces.find(s => s.id === legacyId)?.name || 'Espaço Echo'
        alreadyMember = true
      }

      setShowAddSpaceModal(false)
      setJoinSpaceCode('')
      setJoining(false)
      // ESSENCIAL: Recarrega os espaços para que a lista local tenha o servidor imediatamente
      await loadSpaces()
      setPage('Servidores')
      setExpandedSpace(spaceId)
      const loadedChs = await loadChannelsForSpace(spaceId)

      const chs = (loadedChs && loadedChs.length > 0) ? loadedChs : (spaceChannels[spaceId] || [])
      const chToJoin = targetChannelId
        ? chs.find(c => c.id === targetChannelId)
        : (chs.find(c => c.type === 'voice') || chs.find(c => c.type === 'text') || chs[0])

      if (alreadyMember) {
        if (chToJoin) {
          setSelectedChannel(chToJoin)
          if (chToJoin.type === 'voice') {
            handleJoinVoice?.(chToJoin.id, spaceId)
            showToast("Conectado!", `Você entrou na chamada "${chToJoin.name}".`, "info")
          } else {
            showToast("Canal Aberto", `Navegando para #${chToJoin.name}.`, "info")
          }
        } else {
          showToast("Espaço Aberto", `Você já está no espaço "${spaceName}".`, "info")
        }
        return
      }

      if (chToJoin) {
        setSelectedChannel(chToJoin)
        if (chToJoin.type === 'voice') {
          handleJoinVoice?.(chToJoin.id, spaceId)
        }
      }

      try {
        playJoinSound()
      } catch {}

      showToast("Bem-vindo!", `Você entrou no espaço "${spaceName}".`, "info")
    } catch (err: any) {
      console.error('[processSpaceInvite] Erro ao entrar:', err)
      const message = err?.message || 'Erro ao entrar no espaço.'
      setError(message)
      showToast('Erro ao entrar', message, 'info')
      setJoining(false)
    }
  }

  async function joinSpace(event: FormEvent) {
    event.preventDefault()
    if (!joinSpaceCode.trim()) return
    await processSpaceInvite(joinSpaceCode.trim())
  }

  async function setSpaceWelcomeChannel(spaceId: string, channelId: string | null): Promise<boolean> {
    if (!supabase) return false
    let err: any = null
    const rpcRes = await supabase.rpc('set_space_welcome_channel', {
      p_space_id: spaceId,
      p_channel_id: channelId
    })
    err = rpcRes.error
    if (err && (err.code === 'PGRST202' || /could not find the function/i.test(err.message || ''))) {
      const fb = await supabase.from('spaces').update({ welcome_channel_id: channelId }).eq('id', spaceId)
      err = fb.error
    }
    if (err) {
      setError(err.message || 'Não foi possível atualizar o canal de boas-vindas.')
      return false
    }

    try {
      const localMeta = JSON.parse(localStorage.getItem('echo-spaces-metadata') || '{}')
      localMeta[spaceId] = { ...localMeta[spaceId], welcome_channel_id: channelId || '' }
      localStorage.setItem('echo-spaces-metadata', JSON.stringify(localMeta))
    } catch {}

    setSpaces(prev => prev.map(s => (s.id === spaceId ? { ...s, welcome_channel_id: channelId } : s)))
    return true
  }

  async function createChannel(event: FormEvent, spaceId: string) {
    event.preventDefault(); if (!supabase || !newChannelName.trim()) return
    setError('')
    const currentChannels = spaceChannels[spaceId] ?? []
    const { data: createdCh, error: channelError } = await supabase.from('channels').insert({
      space_id: spaceId,
      name: newChannelName.trim(),
      type: newChannelType,
      position: currentChannels.length,
      is_private: newChannelIsPrivate,
      allowed_role_ids: newChannelAllowedRoles
    }).select().single()
    if (channelError) { setError(channelError.message); return }

    if (createdCh) {
      let localChannelMeta: Record<string, { topic?: string; position?: number; is_announcement?: boolean; user_limit?: number; slowmode_seconds?: number; category?: string; is_private?: boolean; allowed_role_ids?: string[] }> = {}
      try {
        localChannelMeta = JSON.parse(localStorage.getItem('echo-channels-metadata') || '{}')
      } catch {
        localChannelMeta = {}
      }
      localChannelMeta[createdCh.id] = {
        ...localChannelMeta[createdCh.id],
        topic: newChannelTopic.trim(),
        is_announcement: newChannelIsAnnouncement,
        user_limit: newChannelUserLimit,
        slowmode_seconds: newChannelSlowmode,
        category: newChannelCategory.trim(),
        is_private: newChannelIsPrivate,
        allowed_role_ids: newChannelAllowedRoles
      }
      localStorage.setItem('echo-channels-metadata', JSON.stringify(localChannelMeta))

      if (newChannelType === 'text' && newChannelIsWelcome) {
        await setSpaceWelcomeChannel(spaceId, createdCh.id)
      }
    }

    const flags = [
      newChannelType === 'text' ? 'Texto' : 'Voz',
      newChannelIsPrivate ? 'Privado' : null,
      newChannelType === 'text' && newChannelIsWelcome ? 'Boas-vindas' : null
    ].filter(Boolean).join(' - ')
    addAuditLog?.(spaceId, `Criou o canal "${newChannelName.trim()}" (${flags})`)
    setNewChannelName(''); setNewChannelTopic(''); setNewChannelIsAnnouncement(false); setNewChannelUserLimit(0); setNewChannelSlowmode(0); setNewChannelCategory(''); setNewChannelIsPrivate(false); setNewChannelAllowedRoles([]); setNewChannelIsWelcome(false); setShowNewChannel(null); setNewChannelType('text')
    await loadChannelsForSpace(spaceId)
  }

  function getSpaceForChannel(channel: Channel | null) {
    if (!channel) return null
    return spaces.find(s => s.id === channel.space_id) ?? null
  }

  return {
    spaces,
    setSpaces,
    expandedSpace,
    setExpandedSpace,
    spaceChannels,
    setSpaceChannels,
    spaceChannelsRef,
    selectedChannel,
    setSelectedChannel,
    spaceMembers,
    setSpaceMembers,
    newSpace,
    setNewSpace,
    creating,
    setCreating,
    showAddSpaceModal,
    setShowAddSpaceModal,
    joinSpaceCode,
    setJoinSpaceCode,
    joining,
    setJoining,
    showNewChannel,
    setShowNewChannel,
    newChannelName,
    setNewChannelName,
    newChannelType,
    setNewChannelType,
    newChannelTopic,
    setNewChannelTopic,
    newChannelIsAnnouncement,
    setNewChannelIsAnnouncement,
    newChannelUserLimit,
    setNewChannelUserLimit,
    newChannelSlowmode,
    setNewChannelSlowmode,
    newChannelCategory,
    setNewChannelCategory,
    newChannelIsPrivate,
    setNewChannelIsPrivate,
    newChannelAllowedRoles,
    setNewChannelAllowedRoles,
    newChannelIsWelcome,
    setNewChannelIsWelcome,
    setSpaceWelcomeChannel,
    loadSpaces,
    loadChannelsForSpace,
    loadSpaceMembers,
    createSpace,
    processSpaceInvite,
    joinSpace,
    createChannel,
    getSpaceForChannel
  }
}
