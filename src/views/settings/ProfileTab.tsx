import { useState, useRef, useEffect, memo } from 'react'
import { supabase } from '../../lib/supabase'
import { ANIMAL_AVATARS, animalAvatarFile } from '../../lib/animalAvatars'
import { AvatarDecoration } from '../../components/AvatarDecoration'
import { ProfileEffect } from '../../components/ProfileEffect'
import { PhotoAdjustModal } from '../../components/modals/PhotoAdjustModal'
import { gifUploadProblem, prepareImageUpload } from '../../lib/imageUpload'
import { StatusGlyph } from '../../components/StatusGlyph'
import { BadgeMedal, BADGE_COLORS } from '../../components/BadgeMedal'
import { BatMascot } from '../../components/icons/EchoLogo'
import {
  BadgeCrownIcon,
  BadgeFounderIcon,
  BadgeStreamerIcon,
  BadgeVeteranIcon,
  BadgeVipIcon,
  KickIcon,
  LockIcon,
  SteamIcon,
  TwitchIcon,
  YoutubeIcon
} from '../../components/icons'

export interface ProfileTabProps {
  userId: string
  userCreatedAt?: string
  isServerOwner?: boolean
  isPremiumUser: boolean
  currentDisplayName: string
  currentAvatarUrl: string
  customStatus: string
  avatarDecoration?: string | null
  profileEffect?: string | null
  cardFinish?: 'none' | 'holographic' | 'glass' | 'carbon'
  nameEffect?: string
  onEquipDecoration?: (id: string) => Promise<void> | void
  onEquipProfileEffect?: (id: string) => Promise<void> | void
  onEquipCardFinish?: (id: string) => void
  onEquipNameEffect?: (id: string) => void
  onOpenShop?: (targetTab?: 'decorations' | 'profile_effects' | 'finishes' | 'name_effects') => void
  onProfileUpdate: (name: string, avatar: string, bannerUrl?: string, bannerPreset?: string) => void
  onCustomStatusUpdate: (status: string) => void
  /** Status de presença de verdade do app (o mesmo do rodapé) e a função que o troca para todo mundo */
  presenceStatus?: 'online' | 'idle' | 'dnd' | 'invisible'
  updatePresenceStatus?: (status: 'online' | 'idle' | 'dnd' | 'invisible') => void
}

export const ProfileTab = memo(function ProfileTab({
  userId,
  userCreatedAt,
  isServerOwner,
  isPremiumUser,
  currentDisplayName,
  currentAvatarUrl,
  customStatus,
  avatarDecoration,
  profileEffect,
  cardFinish: _cardFinish = 'none',
  nameEffect: _nameEffect = 'resonance_cyan',
  onEquipDecoration: _onEquipDecoration,
  onEquipProfileEffect: _onEquipProfileEffect,
  onEquipCardFinish: _onEquipCardFinish,
  onEquipNameEffect: _onEquipNameEffect,
  onOpenShop: _onOpenShop,
  onProfileUpdate,
  onCustomStatusUpdate,
  presenceStatus = 'online',
  updatePresenceStatus
}: ProfileTabProps) {
  // Nesta tela 'invisible' se chama 'offline'
  const appPresence: 'online' | 'idle' | 'dnd' | 'offline' = presenceStatus === 'invisible' ? 'offline' : presenceStatus
  // Profile settings state & Echo Player Identity
  const [localDisplayName, setLocalDisplayName] = useState(currentDisplayName)
  const [localAvatarUrl, setLocalAvatarUrl] = useState(currentAvatarUrl)
  const [localCustomStatus, setLocalCustomStatus] = useState(customStatus)
  const [localBio, setLocalBio] = useState(() => localStorage.getItem(`echo-bio-${userId}`) || '🎮 Jogador ativo no Echo • Pronto para squad e clutch.')
  const [localPronouns, setLocalPronouns] = useState(() => localStorage.getItem(`echo-pronouns-${userId}`) || 'ele/dele')
  const [localBannerPreset, setLocalBannerPreset] = useState(() => localStorage.getItem(`echo-banner-preset-${userId}`) || 'synthwave')
  const [localBannerCustom, setLocalBannerCustom] = useState(() => localStorage.getItem(`echo-banner-custom-${userId}`) || '')
  const [localBadge, setLocalBadge] = useState(() => localStorage.getItem(`echo-badge-${userId}`) || (isServerOwner ? 'owner' : 'none'))
  const [localPresenceStatus, setLocalPresenceStatus] = useState<'online' | 'idle' | 'dnd' | 'offline'>(appPresence)
  const [localShowBadge, setLocalShowBadge] = useState<boolean>(() => localStorage.getItem(`echo-show-badge-${userId}`) !== 'false')
  
  // Advanced Profile Appearance states
  const [localCardFinish, setLocalCardFinish] = useState<'none' | 'holographic' | 'glass' | 'carbon'>(() => (localStorage.getItem(`echo-card-finish-${userId}`) as any) || 'none')
  const [localSocialSteam, setLocalSocialSteam] = useState(() => localStorage.getItem(`echo-social-steam-${userId}`) || '')
  const [localSocialTwitch, setLocalSocialTwitch] = useState(() => localStorage.getItem(`echo-social-twitch-${userId}`) || '')
  const [localSocialYoutube, setLocalSocialYoutube] = useState(() => localStorage.getItem(`echo-social-youtube-${userId}`) || '')
  const [localSocialKick, setLocalSocialKick] = useState(() => localStorage.getItem(`echo-social-kick-${userId}`) || '')

  const [savingProfile, setSavingProfile] = useState(false)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const [uploadingBanner, setUploadingBanner] = useState(false)
  const [pickedAnimal, setPickedAnimal] = useState('')
  const [devUnlockBadges, setDevUnlockBadges] = useState(false)
  const [profileSavedToast, setProfileSavedToast] = useState(false)
  const [photoAdjustConfig, setPhotoAdjustConfig] = useState<{ file: File; type: 'avatar' | 'banner' } | null>(null)

  // Unconditional file input references for Avatar and Banner
  const avatarFileInputRef = useRef<HTMLInputElement>(null)
  const bannerFileInputRef = useRef<HTMLInputElement>(null)

  // Account age and tenure calculation for Badge unlocks
  const [accountDays] = useState(() =>
    userCreatedAt
      ? Math.max(0, Math.floor((Date.now() - new Date(userCreatedAt).getTime()) / (1000 * 60 * 60 * 24)))
      : 0
  )
  const [accountCreatedYear] = useState(() =>
    userCreatedAt ? new Date(userCreatedAt).getFullYear() : 2026
  )

  // Carrega banner e informações estendidas do Supabase ao montar
  useEffect(() => {
    if (!supabase || !userId) return
    async function loadRemoteProfile() {
      if (!supabase) return
      try {
        const { data } = await supabase.from('profiles').select('banner_url, banner_preset, bio, pronouns, custom_status').eq('id', userId).single()
        if (data) {
          if (data.banner_url) {
            setLocalBannerCustom(data.banner_url)
            localStorage.setItem(`echo-banner-custom-${userId}`, data.banner_url)
            localStorage.setItem('echo-banner-custom', data.banner_url)
          }
          if (data.banner_preset) {
            setLocalBannerPreset(data.banner_preset)
            localStorage.setItem(`echo-banner-preset-${userId}`, data.banner_preset)
            localStorage.setItem('echo-banner-preset', data.banner_preset)
          }
          if (data.bio) {
            setLocalBio(data.bio)
            localStorage.setItem(`echo-bio-${userId}`, data.bio)
          }
          if (data.pronouns) {
            setLocalPronouns(data.pronouns)
            localStorage.setItem(`echo-pronouns-${userId}`, data.pronouns)
          }
        }
      } catch (err) {
        console.warn('Erro ao carregar perfil remoto:', err)
      }
    }
    loadRemoteProfile()
  }, [userId])

  const badgesList = [
    { 
      id: 'owner', 
      label: 'Líder de Espaço', 
      icon: <BadgeCrownIcon />, 
      unlocked: Boolean(isServerOwner) || devUnlockBadges,
      requirement: 'Requer ser proprietário/criador de espaço',
      desc: 'Fundadores de comunidade e construtores de espaços no Echo' 
    },
    { 
      id: 'vip', 
      label: 'Echo VIP', 
      icon: <BadgeVipIcon />, 
      unlocked: Boolean(isPremiumUser) || devUnlockBadges,
      requirement: 'Requer assinatura Echo Pass ativa',
      desc: 'Membros apoiadores com acesso prioritário e suporte VIP' 
    },
    { 
      id: 'early', 
      label: 'Fundador 2026', 
      icon: <BadgeFounderIcon />, 
      unlocked: accountCreatedYear <= 2026 || devUnlockBadges,
      requirement: 'Conta criada na fase de lançamento (2026)',
      desc: 'Pioneiros presentes no nascimento e lançamento da plataforma' 
    },
    { 
      id: 'gamer', 
      label: 'Membro Veterano', 
      icon: <BadgeVeteranIcon />, 
      unlocked: accountDays >= 7 || devUnlockBadges,
      requirement: `Requer no mínimo 7 dias de conta ativa (${accountDays} ${accountDays === 1 ? 'dia' : 'dias'} de conta)`,
      desc: 'Membros com presença contínua em canais e salas de voz' 
    },
    { 
      id: 'podcaster', 
      label: 'Streamer Oficial', 
      icon: <BadgeStreamerIcon />, 
      unlocked: devUnlockBadges,
      requirement: 'Requer parceria verificada de transmissão ao vivo',
      desc: 'Criadores de conteúdo e transmissores parceiros no Echo' 
    },
    { 
      id: 'none', 
      label: 'Sem Insígnia', 
      icon: <span style={{ fontSize: '18px', opacity: 0.4 }}>✕</span>, 
      unlocked: true,
      requirement: 'Livre',
      desc: 'Ocultar insígnias do perfil' 
    }
  ]

  const [savedValues, setSavedValues] = useState(() => ({
    displayName: currentDisplayName,
    avatarUrl: currentAvatarUrl,
    customStatus: customStatus,
    bio: localStorage.getItem(`echo-bio-${userId}`) || '🎮 Jogador ativo no Echo • Pronto para squad e clutch.',
    pronouns: localStorage.getItem(`echo-pronouns-${userId}`) || 'ele/dele',
    bannerPreset: localStorage.getItem(`echo-banner-preset-${userId}`) || 'synthwave',
    bannerCustom: localStorage.getItem(`echo-banner-custom-${userId}`) || '',
    badge: localStorage.getItem(`echo-badge-${userId}`) || (isServerOwner ? 'owner' : 'none'),
    presenceStatus: appPresence,
    showBadge: localStorage.getItem(`echo-show-badge-${userId}`) !== 'false',
    cardFinish: (localStorage.getItem(`echo-card-finish-${userId}`) as any) || 'none',
    socialSteam: localStorage.getItem(`echo-social-steam-${userId}`) || '',
    socialTwitch: localStorage.getItem(`echo-social-twitch-${userId}`) || '',
    socialYoutube: localStorage.getItem(`echo-social-youtube-${userId}`) || '',
    socialKick: localStorage.getItem(`echo-social-kick-${userId}`) || '',
  }))

  // O status mudou por fora (menu do rodapé): esta tela acompanha, sem virar "alteração não salva"
  useEffect(() => {
    setLocalPresenceStatus(appPresence)
    setSavedValues(prev => (prev.presenceStatus === appPresence ? prev : { ...prev, presenceStatus: appPresence }))
  }, [appPresence])

  const hasChanges = (
    localDisplayName !== savedValues.displayName ||
    localAvatarUrl !== savedValues.avatarUrl ||
    localCustomStatus !== savedValues.customStatus ||
    localBio !== savedValues.bio ||
    localPronouns !== savedValues.pronouns ||
    localBannerPreset !== savedValues.bannerPreset ||
    localBannerCustom !== savedValues.bannerCustom ||
    localBadge !== savedValues.badge ||
    localPresenceStatus !== savedValues.presenceStatus ||
    localShowBadge !== savedValues.showBadge ||
    localCardFinish !== savedValues.cardFinish ||
    localSocialSteam !== savedValues.socialSteam ||
    localSocialTwitch !== savedValues.socialTwitch ||
    localSocialYoutube !== savedValues.socialYoutube ||
    localSocialKick !== savedValues.socialKick
  )

  function handleDiscardChanges() {
    setLocalDisplayName(savedValues.displayName)
    setLocalAvatarUrl(savedValues.avatarUrl)
    setLocalCustomStatus(savedValues.customStatus)
    setLocalBio(savedValues.bio)
    setLocalPronouns(savedValues.pronouns)
    setLocalBannerPreset(savedValues.bannerPreset)
    setLocalBannerCustom(savedValues.bannerCustom)
    setLocalBadge(savedValues.badge)
    setLocalPresenceStatus(savedValues.presenceStatus)
    setLocalShowBadge(savedValues.showBadge)
    setLocalCardFinish(savedValues.cardFinish)
    setLocalSocialSteam(savedValues.socialSteam)
    setLocalSocialTwitch(savedValues.socialTwitch)
    setLocalSocialYoutube(savedValues.socialYoutube)
    setLocalSocialKick(savedValues.socialKick)
  }

  // A foto é salva NA HORA (não espera o botão "Salvar"): antes ela só mudava na sua tela e, se você fechasse
  // sem salvar, ninguém via a troca. O resto do perfil continua como rascunho até você salvar.
  async function handleAvatarUpload(original: File) {
    if (!supabase) return
    // Nunca sobe foto gigante: todo mundo que vê o seu avatar baixa e decodifica a imagem inteira (lib/imageUpload.ts)
    const gifProblem = gifUploadProblem(original)
    if (gifProblem) {
      alert(gifProblem)
      return
    }
    setUploadingAvatar(true)
    const file = await prepareImageUpload(original, 'avatar')

    // Prévia imediata enquanto envia
    const previousAvatar = savedValues.avatarUrl
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') setLocalAvatarUrl(reader.result)
    }
    reader.readAsDataURL(file)

    try {
      const ext = (file.name.split('.').pop() || 'png').replace(/[^a-zA-Z0-9]/g, '')
      const path = `avatars/${userId}/${Date.now()}.${ext}`
      const { error: uploadError } = await supabase.storage.from('attachments').upload(path, file)
      if (uploadError) throw uploadError

      const publicUrl = supabase.storage.from('attachments').getPublicUrl(path).data?.publicUrl
      if (!publicUrl) throw new Error('Não foi possível obter o endereço da foto.')

      const { error: saveError } = await supabase.from('profiles').update({ avatar_url: publicUrl }).eq('id', userId)
      if (saveError) throw saveError

      setLocalAvatarUrl(publicUrl)
      setSavedValues(prev => ({ ...prev, avatarUrl: publicUrl }))
      // Avisa o app (e, por ele, os outros pela presença): usa o nome já salvo, não o rascunho
      onProfileUpdate(savedValues.displayName, publicUrl)
      window.dispatchEvent(new Event('echo-profile-updated'))
    } catch (err: any) {
      // Não deixa a prévia (dados da imagem) no lugar da foto: voltaria a ser gravada como foto do perfil ao salvar
      setLocalAvatarUrl(previousAvatar)
      alert('Não foi possível trocar a foto: ' + (err?.message || 'erro desconhecido'))
    } finally {
      setUploadingAvatar(false)
    }
  }

  async function handleBannerUpload(original: File) {
    const gifProblem = gifUploadProblem(original)
    if (gifProblem) {
      alert(gifProblem)
      return
    }
    setUploadingBanner(true)
    try {
      const file = await prepareImageUpload(original, 'banner')
      if (supabase) {
        const ext = file.name.split('.').pop() || 'png'
        const path = `banners/${userId}/${Date.now()}.${ext}`
        const { error: uploadError } = await supabase.storage.from('attachments').upload(path, file, {
          contentType: file.type,
          upsert: true
        })
        if (!uploadError) {
          const { data: urlData } = supabase.storage.from('attachments').getPublicUrl(path)
          if (urlData?.publicUrl) {
            setLocalBannerCustom(urlData.publicUrl)
            localStorage.setItem(`echo-banner-custom-${userId}`, urlData.publicUrl)
            localStorage.setItem('echo-banner-custom', urlData.publicUrl)
            return
          }
        } else {
          console.warn('Banner upload to storage error, fallback to local reader:', uploadError)
        }
      }

      // Fallback para preview local caso storage falhe ou offline
      const reader = new FileReader()
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setLocalBannerCustom(reader.result)
          localStorage.setItem(`echo-banner-custom-${userId}`, reader.result)
          localStorage.setItem('echo-banner-custom', reader.result)
        }
      }
      reader.readAsDataURL(file)
    } catch (err: any) {
      console.warn('Banner upload fallback to local data URL:', err)
    } finally {
      setUploadingBanner(false)
    }
  }


  // Avatar pronto: o desenho vira um PNG e segue o mesmo caminho de uma foto enviada (salva na hora)
  async function handleAnimalAvatar(id: string, src: string) {
    try {
      setPickedAnimal(id)
      await handleAvatarUpload(await animalAvatarFile(id, src))
    } catch (err: any) {
      alert('Não foi possível trocar a foto: ' + (err?.message || 'erro desconhecido'))
    }
  }

  async function handleSaveProfile(e?: React.FormEvent) {
    if (e) e.preventDefault()
    if (!supabase) return
    setSavingProfile(true)
    try {
      localStorage.setItem(`echo-bio-${userId}`, localBio)
      localStorage.setItem(`echo-pronouns-${userId}`, localPronouns)
      localStorage.setItem(`echo-banner-preset-${userId}`, localBannerPreset)
      localStorage.setItem(`echo-banner-custom-${userId}`, localBannerCustom)
      localStorage.setItem('echo-banner-preset', localBannerPreset)
      localStorage.setItem('echo-banner-custom', localBannerCustom)
      localStorage.setItem(`echo-badge-${userId}`, localBadge)
      localStorage.setItem(`echo-presence-status-${userId}`, localPresenceStatus)
      localStorage.setItem(`echo-show-badge-${userId}`, JSON.stringify(localShowBadge))
      localStorage.setItem(`echo-card-finish-${userId}`, localCardFinish)
      localStorage.setItem(`echo-social-steam-${userId}`, localSocialSteam)
      localStorage.setItem(`echo-social-twitch-${userId}`, localSocialTwitch)
      localStorage.setItem(`echo-social-youtube-${userId}`, localSocialYoutube)
      localStorage.setItem(`echo-social-kick-${userId}`, localSocialKick)

      const { error } = await supabase.from('profiles').upsert({
        id: userId,
        display_name: localDisplayName,
        avatar_url: localAvatarUrl,
        banner_url: localBannerCustom,
        banner_preset: localBannerPreset,
        bio: localBio,
        pronouns: localPronouns,
        custom_status: localCustomStatus
      })
      if (error) throw error

      setSavedValues({
        displayName: localDisplayName,
        avatarUrl: localAvatarUrl,
        customStatus: localCustomStatus,
        bio: localBio,
        pronouns: localPronouns,
        bannerPreset: localBannerPreset,
        bannerCustom: localBannerCustom,
        badge: localBadge,
        presenceStatus: localPresenceStatus,
        showBadge: localShowBadge,
        cardFinish: localCardFinish,
        socialSteam: localSocialSteam,
        socialTwitch: localSocialTwitch,
        socialYoutube: localSocialYoutube,
        socialKick: localSocialKick,
      })

      onProfileUpdate(localDisplayName, localAvatarUrl, localBannerCustom, localBannerPreset)
      onCustomStatusUpdate(localCustomStatus)
      // Antes o status escolhido aqui só era gravado num lugar que o app nunca lia: não mudava nada
      if (localPresenceStatus !== appPresence) updatePresenceStatus?.(localPresenceStatus === 'offline' ? 'invisible' : localPresenceStatus)
      window.dispatchEvent(new Event('echo-profile-updated'))
      setProfileSavedToast(true)
      setTimeout(() => setProfileSavedToast(false), 3000)
    } catch (err: any) {
      alert('Erro ao salvar perfil: ' + err.message)
    } finally {
      setSavingProfile(false)
    }
  }

  // Texto curto de "como liberar" que cabe embaixo da figurinha
  const shortRequirement: Record<string, string> = {
    owner: 'Crie um espaço',
    vip: 'Assine o Echo Pass',
    early: 'Conta de 2026',
    gamer: '7 dias de conta',
    podcaster: 'Parceria ao vivo'
  }
  const stickers = badgesList.filter(b => b.id !== 'none').map(b => ({ ...b, short: shortRequirement[b.id] }))
  const collection = stickers.filter(b => b.unlocked)
  const badge = localShowBadge ? stickers.find(b => b.id === localBadge && b.unlocked) : undefined
  const socials = [
    { id: 'steam', label: 'Steam', value: localSocialSteam, set: setLocalSocialSteam, Icon: SteamIcon, hint: 'Steam (username ou url)', url: (v: string) => `https://steamcommunity.com/id/${v}` },
    { id: 'twitch', label: 'Twitch', value: localSocialTwitch, set: setLocalSocialTwitch, Icon: TwitchIcon, hint: 'Twitch (username)', url: (v: string) => `https://twitch.tv/${v}` },
    { id: 'youtube', label: 'YouTube', value: localSocialYoutube, set: setLocalSocialYoutube, Icon: YoutubeIcon, hint: 'YouTube (@canal ou url)', url: (v: string) => `https://youtube.com/@${v.replace('@', '')}` },
    { id: 'kick', label: 'Kick', value: localSocialKick, set: setLocalSocialKick, Icon: KickIcon, hint: 'Kick (username)', url: (v: string) => `https://kick.com/${v}` }
  ]

  return (
    <div className="settings-container echo-profile-page cracha">
      {/* Permanent hidden file inputs for Avatar and Banner */}
      <input
        ref={avatarFileInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) setPhotoAdjustConfig({ file: f, type: 'avatar' })
          e.target.value = ''
        }}
      />
      <input
        ref={bannerFileInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) setPhotoAdjustConfig({ file: f, type: 'banner' })
          e.target.value = ''
        }}
      />

      <div className="cracha-form">
        <div className="cracha-head">
          <h2 className="cracha-title">Meu perfil</h2>
          {profileSavedToast && (
            <div className="profile-saved-toast">
              <span>✓</span> Perfil salvo com sucesso!
            </div>
          )}
        </div>

        <section className="cracha-album" aria-label="Álbum de insígnias">
          <header>
            <h3>Álbum de insígnias</h3>
            <span>{collection.length} de {stickers.length} coladas</span>
            {badge && (
              <button type="button" className="cracha-album-hide" onClick={() => setLocalShowBadge(false)}>
                Não mostrar nenhuma
              </button>
            )}
          </header>
          <ul>
            {stickers.map(b => {
              const inUse = badge?.id === b.id
              return (
                <li key={b.id}>
                  <button
                    type="button"
                    className={`cracha-sticker ${b.unlocked ? '' : 'locked'} ${inUse ? 'in-use' : ''}`}
                    aria-pressed={inUse}
                    title={b.unlocked ? b.desc : `Bloqueada. ${b.requirement}`}
                    onClick={() => {
                      if (!b.unlocked) {
                        alert(`Insígnia Bloqueada!\n\nCritério: ${b.requirement}\n\nVocê pode habilitar o "Modo Demonstração" abaixo para testar todas as insígnias localmente.`)
                        return
                      }
                      setLocalBadge(b.id)
                      setLocalShowBadge(true)
                    }}
                  >
                    <span className="cracha-sticker-art">
                      <BadgeMedal id={b.id} size={b.unlocked ? 72 : 58} />
                      {!b.unlocked && <LockIcon className="cracha-sticker-lock" />}
                    </span>
                    <strong>{b.label}</strong>
                    <small>{inUse ? 'em uso ✓' : b.unlocked ? 'usar' : b.short}</small>
                  </button>
                </li>
              )
            })}
          </ul>
          <label className="cracha-check">
            <input type="checkbox" checked={devUnlockBadges} onChange={(e) => setDevUnlockBadges(e.target.checked)} />
            Modo Demonstração (liberar todas para teste local)
          </label>
        </section>

        <div className="cracha-row">
          <label className="cracha-field">
            <span>Nome de exibição</span>
            <input value={localDisplayName} onChange={(e) => setLocalDisplayName(e.target.value)} placeholder="Como você quer ser chamado" required minLength={2} maxLength={40} />
          </label>
          <label className="cracha-field">
            <span>Pronomes</span>
            <input value={localPronouns} onChange={(e) => setLocalPronouns(e.target.value)} placeholder="ex: ele/dele, ela/dela" maxLength={20} />
          </label>
        </div>

        <div className="cracha-field" role="group" aria-label="Status">
          <span>Status</span>
          <div className="cracha-chips">
            {([
              { id: 'online', label: 'Disponível', desc: 'Visível e pronto para conversar' },
              { id: 'idle', label: 'Ausente', desc: 'Inativo ou afastado do teclado' },
              { id: 'dnd', label: 'Não Perturbe', desc: 'Silencia notificações sonoras' },
              { id: 'offline', label: 'Invisível', desc: 'Aparece desconectado para os outros' }
            ] as const).map(st => (
              <button key={st.id} type="button" className={`cracha-chip ${localPresenceStatus === st.id ? 'active' : ''}`} aria-pressed={localPresenceStatus === st.id} title={st.desc} onClick={() => setLocalPresenceStatus(st.id)}>
                <StatusGlyph status={st.id === 'offline' ? 'invisible' : st.id} size={14} />
                {st.label}
              </button>
            ))}
          </div>
        </div>

        <label className="cracha-field">
          <span>Mensagem de atividade</span>
          <input value={localCustomStatus} onChange={(e) => setLocalCustomStatus(e.target.value)} placeholder="Ex: Jogando ranked, ouvindo lofi, criando conteúdo..." maxLength={100} />
        </label>

        <label className="cracha-field">
          <span>Sobre mim <small>{localBio.length}/200</small></span>
          <textarea value={localBio} onChange={(e) => setLocalBio(e.target.value.slice(0, 200))} placeholder="Conte um pouco sobre você, seus interesses, jogos ou estilo..." />
        </label>

        <div className="cracha-field">
          <span>Redes e plataformas</span>
          <div className="cracha-row">
            {socials.map(({ id, value, set, Icon, hint }) => (
              <label key={id} className="cracha-social">
                <Icon className={`echo-social-input-icon is-${id}`} />
                <input value={value} onChange={(e) => set(e.target.value)} placeholder={hint} aria-label={hint} />
              </label>
            ))}
          </div>
        </div>

        <div className="cracha-field">
          <span>Foto por link ou avatar pronto</span>
          <input value={localAvatarUrl} onChange={(e) => setLocalAvatarUrl(e.target.value)} placeholder="Insira a URL de uma imagem (.png, .jpg, .gif)" aria-label="Endereço da foto" />
          <div className="echo-quick-avatars-row cracha-animals">
            {ANIMAL_AVATARS.map(animal => (
              <button
                key={animal.id}
                type="button"
                onClick={() => handleAnimalAvatar(animal.id, animal.src)}
                disabled={uploadingAvatar}
                className={`echo-quick-avatar-btn ${pickedAnimal === animal.id ? 'selected' : ''}`}
                title={animal.label}
              >
                <img src={animal.src} alt={animal.label} />
              </button>
            ))}
          </div>
        </div>

        <label className="cracha-field">
          <span>Capa por link</span>
          <input value={localBannerCustom} onChange={(e) => setLocalBannerCustom(e.target.value)} placeholder="Ou cole a URL de um banner customizado (.png, .jpg, .gif)" />
        </label>

        {/* Floating Save Bar (Slide up when changes are detected) */}
        {hasChanges && (
          <div className="cracha-save">
            <span>Você tem alterações não salvas.</span>
            <button type="button" className="cracha-discard" onClick={handleDiscardChanges} disabled={savingProfile}>Redefinir</button>
            <button type="button" className="cracha-save-btn" onClick={() => handleSaveProfile()} disabled={savingProfile}>
              {savingProfile ? 'Salvando...' : 'Salvar alterações'}
            </button>
          </div>
        )}
      </div>

      <aside className="cracha-side" aria-label="Prévia do seu perfil">
        <p className="cracha-hint">
          <BatMascot size={28} awake face="#FF6B52" ear="#1B1524" />
          Assim a galera te vê
        </p>
        <div className={`cracha-card finish-${localCardFinish}`}>
          <ProfileEffect effectId={profileEffect} />
          <button
            type="button"
            className={`cracha-cover ${!localBannerCustom ? `texture-${localBannerPreset}` : ''}`}
            style={localBannerCustom ? { backgroundImage: `url(${localBannerCustom})` } : undefined}
            onClick={() => bannerFileInputRef.current?.click()}
            disabled={uploadingBanner}
            aria-label="Trocar capa"
          >
            <span className="cracha-hover">{uploadingBanner ? 'Carregando...' : 'Trocar capa'}</span>
          </button>
          {badge && (
            <span className="cracha-cover-sticker" aria-hidden="true">
              <BadgeMedal id={badge.id} size={70} />
            </span>
          )}
          <div className="cracha-card-body">
            <button type="button" className="cracha-avatar" onClick={() => avatarFileInputRef.current?.click()} disabled={uploadingAvatar} aria-label="Trocar foto">
              {localAvatarUrl ? <img src={localAvatarUrl} alt="Avatar" /> : localDisplayName.slice(0, 1).toUpperCase()}
              {avatarDecoration && avatarDecoration !== 'none' && <AvatarDecoration decorationId={avatarDecoration} />}
              <span className="cracha-status-dot">
                <StatusGlyph status={localPresenceStatus} size={16} />
              </span>
              <span className="cracha-hover">{uploadingAvatar ? 'Enviando...' : 'Trocar foto'}</span>
            </button>
            <strong className="cracha-name">{localDisplayName || 'Jogador'}</strong>
            {localPronouns && <span className="cracha-pronouns">{localPronouns}</span>}
            {badge && (
              <span className="cracha-badge" style={{ background: BADGE_COLORS[badge.id] }}>
                <BadgeMedal id={badge.id} size={22} color="#FFF6EF" />
                {badge.label}
              </span>
            )}
            {localCustomStatus && <p className="cracha-activity">{localCustomStatus}</p>}
            {localBio && <p className="cracha-bio">{localBio}</p>}
            {socials.some(s => s.value) && (
              <div className="cracha-links">
                {socials.filter(s => s.value).map(({ id, label, value, Icon, url }) => (
                  <a key={id} href={value.startsWith('http') ? value : url(value)} target="_blank" rel="noreferrer" title={`${label}: ${value}`}>
                    <Icon style={{ width: 13, height: 13 }} />
                    {label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
        {collection.length > 0 && (
          <div className="cracha-collection">
            <span>Sua coleção · só você vê</span>
            <div>
              {collection.map(b => (
                <span key={b.id} title={b.label}><BadgeMedal id={b.id} size={34} /></span>
              ))}
            </div>
          </div>
        )}
      </aside>

      <PhotoAdjustModal
        isOpen={Boolean(photoAdjustConfig)}
        file={photoAdjustConfig?.file ?? null}
        type={photoAdjustConfig?.type ?? 'avatar'}
        onClose={() => setPhotoAdjustConfig(null)}
        onConfirm={(processedFile) => {
          if (photoAdjustConfig?.type === 'avatar') {
            handleAvatarUpload(processedFile)
          } else if (photoAdjustConfig?.type === 'banner') {
            handleBannerUpload(processedFile)
          }
          setPhotoAdjustConfig(null)
        }}
      />
    </div>
  )
})
