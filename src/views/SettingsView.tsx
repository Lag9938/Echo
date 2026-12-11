import { useState, lazy, Suspense } from 'react'
import type { MotionPreference } from '../lib/motionPreference'
import { WhatsNewModal } from '../components/WhatsNewModal'
const CosmeticsInventory = lazy(() => import('../components/CosmeticsInventory').then(m => ({ default: m.CosmeticsInventory })))
import type { Page } from '../types'
import { SettingsSidebar, type SettingsTab } from './settings/SettingsSidebar'
import { ProfileTab } from './settings/ProfileTab'
import { AppearanceTab } from './settings/AppearanceTab'
import { WindowsTab } from './settings/WindowsTab'
import { AudioVideoTab } from './settings/AudioVideoTab'
import { KeybindsTab } from './settings/KeybindsTab'
import { SubscriptionTab } from './settings/SubscriptionTab'

export interface SettingsViewProps {
  userId: string
  userCreatedAt?: string
  isServerOwner?: boolean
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
  onEquipNameFont?: (id: string) => void
  initialTab?: SettingsTab
  onOpenShop?: (targetTab?: 'decorations' | 'profile_effects' | 'finishes' | 'name_effects' | 'name_fonts') => void
  onProfileUpdate: (name: string, avatar: string, bannerUrl?: string, bannerPreset?: string) => void
  onCustomStatusUpdate: (status: string) => void
  audioInputs: MediaDeviceInfo[]
  audioOutputs: MediaDeviceInfo[]
  selectedInputId: string
  selectedOutputId: string
  onInputDeviceChange: (id: string) => void
  onOutputDeviceChange: (id: string) => void
  audioError: string | null
  onRefreshDevices: () => void
  profileDisplayName: string
  profileAvatarUrl: string
  theme: string
  toggleTheme: () => void
  selectTheme: (themeId: string) => void
  isPremiumUser: boolean
  setPage: (page: Page) => void
  onSignOut: () => void
  presenceStatus?: 'online' | 'idle' | 'dnd' | 'invisible'
  showStatusMenu?: boolean
  setShowStatusMenu?: (val: boolean) => void
  updatePresenceStatus?: (status: 'online' | 'idle' | 'dnd' | 'invisible') => void
  onOpenWhatsNew?: () => void
  myGamePresence?: { name: string; icon: string; startedAt: number } | null
  noiseSuppressionEnabled: boolean
  echoCancellationEnabled: boolean
  onNoiseSuppressionChange: (val: boolean) => void
  onEchoCancellationChange: (val: boolean) => void
  sfxVolume: number
  onSfxVolumeChange: (val: number) => void
  noiseGateEnabled?: boolean
  noiseGateThreshold?: number
  onNoiseGateEnabledChange?: (val: boolean) => void
  onNoiseGateThresholdChange?: (val: number) => void
  spatialAudioEnabled?: boolean
  onToggleSpatialAudio?: (val: boolean) => void
  onResetAllPans?: () => void
  isAiDenoiseEnabled?: boolean
  onToggleAiDenoise?: (val?: boolean) => void
  customAccentColor?: string
  onCustomAccentColorChange?: (color: string) => void
  chatDensity?: 'cozy' | 'compact'
  onChatDensityChange?: (density: 'cozy' | 'compact') => void
  performanceMode?: boolean
  onPerformanceModeChange?: (val: boolean) => void
  motionPreference?: MotionPreference
  onMotionPreferenceChange?: (value: MotionPreference) => void
  /** Sem uso: o botão de vidro saiu de Aparência (o visual atual vale sempre). Fica para quem ainda passa a opção. */
  sidebarLayout?: 'glass' | 'classic'
  onSidebarLayoutChange?: (layout: 'glass' | 'classic') => void
  pttModeSetting?: boolean
  onPttModeChange?: (val: boolean) => void
  pttKey?: string
  onPttKeyChange?: (val: string) => void
  muteShortcut?: string
  onMuteShortcutChange?: (key: string) => void
  deafenShortcut?: string
  onDeafenShortcutChange?: (key: string) => void
  aiDenoiseShortcut?: string
  onAiDenoiseShortcutChange?: (key: string) => void
  onSimulateSubscription?: () => void
  onResetSubscription?: () => void
  userEmail?: string
  onSubscriptionSuccess?: () => void
  blockedProfiles?: Array<{ id: string; display_name: string; avatar_url?: string }>
  onUnblockUser?: (targetId: string, targetName: string) => Promise<void> | void
}

export function SettingsView({
  userId,
  userCreatedAt,
  isServerOwner,
  currentDisplayName,
  currentAvatarUrl,
  customStatus,
  avatarDecoration,
  profileEffect,
  cardFinish,
  nameEffect,
  onEquipDecoration,
  onEquipProfileEffect,
  onEquipCardFinish,
  onEquipNameEffect,
  onEquipNameFont,
  initialTab,
  onOpenShop,
  onProfileUpdate,
  onCustomStatusUpdate,
  audioInputs,
  audioOutputs,
  selectedInputId,
  selectedOutputId,
  onInputDeviceChange,
  onOutputDeviceChange,
  audioError,
  onRefreshDevices,
  profileDisplayName,
  profileAvatarUrl,
  theme,
  toggleTheme,
  selectTheme,
  isPremiumUser,
  setPage,
  onSignOut,
  presenceStatus = 'online',
  showStatusMenu = false,
  setShowStatusMenu,
  updatePresenceStatus,
  onOpenWhatsNew,
  myGamePresence,
  noiseSuppressionEnabled,
  echoCancellationEnabled,
  onNoiseSuppressionChange,
  onEchoCancellationChange,
  sfxVolume,
  onSfxVolumeChange,
  noiseGateEnabled = false,
  noiseGateThreshold = -45,
  onNoiseGateEnabledChange = () => {},
  onNoiseGateThresholdChange = () => {},
  spatialAudioEnabled = true,
  onToggleSpatialAudio = () => {},
  onResetAllPans = () => {},
  isAiDenoiseEnabled = false,
  onToggleAiDenoise = () => {},
  customAccentColor = '',
  onCustomAccentColorChange,
  chatDensity = 'cozy',
  onChatDensityChange,
  performanceMode = false,
  onPerformanceModeChange,
  motionPreference = 'system',
  onMotionPreferenceChange,
  pttModeSetting,
  onPttModeChange,
  pttKey,
  onPttKeyChange,
  muteShortcut,
  onMuteShortcutChange,
  deafenShortcut,
  onDeafenShortcutChange,
  aiDenoiseShortcut,
  onAiDenoiseShortcutChange,
  onSimulateSubscription,
  onResetSubscription,
  userEmail,
  onSubscriptionSuccess,
  blockedProfiles = [],
  onUnblockUser
}: SettingsViewProps) {
  const [prevInitialTab, setPrevInitialTab] = useState(initialTab)
  const [activeSettingsTab, setActiveSettingsTab] = useState<SettingsTab>(initialTab || 'profile')

  if (initialTab && initialTab !== prevInitialTab) {
    setPrevInitialTab(initialTab)
    setActiveSettingsTab(initialTab)
  }

  return (
    <section className="settings-workspace">
      <SettingsSidebar
        setPage={setPage}
        activeSettingsTab={activeSettingsTab}
        setActiveSettingsTab={setActiveSettingsTab}
        isPremiumUser={isPremiumUser}
        onSignOut={onSignOut}
        profileDisplayName={profileDisplayName}
        profileAvatarUrl={profileAvatarUrl}
        presenceStatus={presenceStatus}
        showStatusMenu={showStatusMenu}
        setShowStatusMenu={setShowStatusMenu}
        updatePresenceStatus={updatePresenceStatus}
        theme={theme}
        toggleTheme={toggleTheme}
        onOpenWhatsNew={onOpenWhatsNew}
        myGamePresence={myGamePresence}
        avatarDecoration={avatarDecoration}
      />

      <section className="settings-content">
        {activeSettingsTab === 'profile' && (
          <ProfileTab
            userId={userId}
            userCreatedAt={userCreatedAt}
            isServerOwner={isServerOwner}
            isPremiumUser={isPremiumUser}
            currentDisplayName={currentDisplayName}
            currentAvatarUrl={currentAvatarUrl}
            customStatus={customStatus}
            avatarDecoration={avatarDecoration}
            profileEffect={profileEffect}
            cardFinish={cardFinish}
            nameEffect={nameEffect}
            onEquipDecoration={onEquipDecoration}
            onEquipProfileEffect={onEquipProfileEffect}
            onEquipCardFinish={onEquipCardFinish}
            onEquipNameEffect={onEquipNameEffect}
            onOpenShop={onOpenShop}
            onProfileUpdate={onProfileUpdate}
            onCustomStatusUpdate={onCustomStatusUpdate}
            presenceStatus={presenceStatus}
            updatePresenceStatus={updatePresenceStatus}
          />
        )}

        {activeSettingsTab === 'inventory' && (
          <div className="settings-container echo-inventory-settings-pane" style={{ maxWidth: '100%', padding: '24px 32px' }}>
            <Suspense fallback={<div className="empty-main"><div className="loader" /><span>Carregando Inventário…</span></div>}>
              <CosmeticsInventory
                userId={userId}
                displayName={profileDisplayName || currentDisplayName}
                avatarUrl={profileAvatarUrl || currentAvatarUrl}
                currentDecoration={avatarDecoration || ''}
                currentProfileEffect={profileEffect || ''}
                currentCardFinish={cardFinish || 'none'}
                clanTag={localStorage.getItem(`echo-clan-tag-${userId}`) || ''}
                clanTagColor={localStorage.getItem(`echo-clan-tag-color-${userId}`) || '#00f2fe'}
                bio={localStorage.getItem(`echo-bio-${userId}`) || '🎮 Jogador ativo no Echo • Pronto para squad e clutch.'}
                bannerPreset={localStorage.getItem(`echo-banner-preset-${userId}`) || 'synthwave'}
                bannerCustom={localStorage.getItem(`echo-banner-custom-${userId}`) || ''}
                onEquipDecoration={async (id) => {
                  if (onEquipDecoration) await onEquipDecoration(id)
                }}
                onEquipProfileEffect={async (id) => {
                  if (onEquipProfileEffect) await onEquipProfileEffect(id)
                }}
                onEquipCardFinish={(id) => {
                  if (onEquipCardFinish) onEquipCardFinish(id)
                  localStorage.setItem(`echo-card-finish-${userId}`, id)
                }}
                currentNameEffect={nameEffect || 'resonance_cyan'}
                onEquipNameFont={onEquipNameFont}
                onEquipNameEffect={(id) => {
                  if (onEquipNameEffect) onEquipNameEffect(id)
                }}
                onOpenShop={(targetTab) => {
                  if (onOpenShop) onOpenShop(targetTab)
                }}
              />
            </Suspense>
          </div>
        )}

        {activeSettingsTab === 'subscription' && (
          <SubscriptionTab
            isPremiumUser={isPremiumUser}
            onSimulateSubscription={onSimulateSubscription}
            onResetSubscription={onResetSubscription}
            userId={userId}
            userEmail={userEmail}
            userName={profileDisplayName || currentDisplayName}
            onSubscriptionSuccess={onSubscriptionSuccess}
          />
        )}

        {activeSettingsTab === 'audio' && (
          <AudioVideoTab
            audioInputs={audioInputs}
            audioOutputs={audioOutputs}
            selectedInputId={selectedInputId}
            selectedOutputId={selectedOutputId}
            onInputDeviceChange={onInputDeviceChange}
            onOutputDeviceChange={onOutputDeviceChange}
            audioError={audioError}
            onRefreshDevices={onRefreshDevices}
            noiseSuppressionEnabled={noiseSuppressionEnabled}
            echoCancellationEnabled={echoCancellationEnabled}
            onNoiseSuppressionChange={onNoiseSuppressionChange}
            onEchoCancellationChange={onEchoCancellationChange}
            sfxVolume={sfxVolume}
            onSfxVolumeChange={onSfxVolumeChange}
            noiseGateEnabled={noiseGateEnabled}
            noiseGateThreshold={noiseGateThreshold}
            onNoiseGateEnabledChange={onNoiseGateEnabledChange}
            onNoiseGateThresholdChange={onNoiseGateThresholdChange}
            spatialAudioEnabled={spatialAudioEnabled}
            onToggleSpatialAudio={onToggleSpatialAudio}
            onResetAllPans={onResetAllPans}
            isAiDenoiseEnabled={isAiDenoiseEnabled}
            onToggleAiDenoise={onToggleAiDenoise}
            pttModeSetting={pttModeSetting}
            onPttModeChange={onPttModeChange}
            pttKey={pttKey}
            onPttKeyChange={onPttKeyChange}
            muteShortcut={muteShortcut}
            deafenShortcut={deafenShortcut}
            aiDenoiseShortcut={aiDenoiseShortcut}
            onNavigateToKeybinds={() => setActiveSettingsTab('keybinds')}
          />
        )}

        {activeSettingsTab === 'keybinds' && (
          <KeybindsTab
            pttModeSetting={pttModeSetting}
            onPttModeChange={onPttModeChange}
            pttKey={pttKey}
            onPttKeyChange={onPttKeyChange}
            muteShortcut={muteShortcut}
            onMuteShortcutChange={onMuteShortcutChange}
            deafenShortcut={deafenShortcut}
            onDeafenShortcutChange={onDeafenShortcutChange}
            aiDenoiseShortcut={aiDenoiseShortcut}
            onAiDenoiseShortcutChange={onAiDenoiseShortcutChange}
          />
        )}

        {activeSettingsTab === 'appearance' && (
          <AppearanceTab
            theme={theme}
            selectTheme={selectTheme}
            isPremiumUser={isPremiumUser}
            customAccentColor={customAccentColor}
            onCustomAccentColorChange={onCustomAccentColorChange}
            chatDensity={chatDensity}
            onChatDensityChange={onChatDensityChange}
            performanceMode={performanceMode}
            onPerformanceModeChange={onPerformanceModeChange}
            motionPreference={motionPreference}
            onMotionPreferenceChange={onMotionPreferenceChange}
          />
        )}

        {activeSettingsTab === 'windows' && (
          <WindowsTab />
        )}

        {activeSettingsTab === 'changelog' && (
          <div className="settings-content-card" style={{ padding: '0', background: 'transparent', border: 'none', boxShadow: 'none' }}>
            <h2 className="wn-page-title">Novidades e versões</h2>
            <p className="wn-page-sub">Veja o que mudou no Echo, da versão mais nova às anteriores.</p>
            <WhatsNewModal isOpen={true} isEmbedded={true} />
          </div>
        )}

        {activeSettingsTab === 'privacy' && (
          <div className="pv-page">
            <h2 className="wn-page-title">Privacidade e bloqueios</h2>
            <p className="wn-page-sub">
              Gerencie os usuários que você bloqueou no Echo. Quem está bloqueado não pode enviar mensagens diretas para você nem interagir no privado.
            </p>

            {blockedProfiles.length === 0 ? (
              <div className="pv-empty">
                <span className="pv-empty-icon" aria-hidden="true">
                  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6Z" /><path d="m9 12 2 2 4-4" /></svg>
                </span>
                <div>
                  <h3>Tudo em paz por aqui</h3>
                  <p>Nenhum usuário bloqueado no momento. Se alguém incomodar, bloqueie pelo perfil da pessoa e ela aparece aqui.</p>
                </div>
              </div>
            ) : (
              <>
                <div className="pv-title-row">
                  <h3>Usuários bloqueados</h3>
                  <span className="pv-count">{blockedProfiles.length}</span>
                </div>
                <div className="pv-grid">
                  {blockedProfiles.map(p => (
                    <div key={p.id} className="pv-card">
                      <div className="pv-avatar">
                        {p.avatar_url ? (
                          <img src={p.avatar_url} alt={p.display_name} />
                        ) : (
                          <span>{p.display_name?.slice(0, 1)?.toUpperCase() || '?'}</span>
                        )}
                        <i className="pv-badge" aria-hidden="true">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><circle cx="12" cy="12" r="9" /><path d="m5.6 5.6 12.8 12.8" /></svg>
                        </i>
                      </div>
                      <div className="pv-name">
                        <b>{p.display_name}</b>
                        <span>ID: {p.id.slice(0, 8)}...</span>
                      </div>
                      {onUnblockUser && (
                        <button type="button" className="pv-unblock" onClick={() => onUnblockUser(p.id, p.display_name)}>
                          Desbloquear
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </section>
    </section>
  )
}
