import { memo, useEffect, useRef, useState } from 'react'
import type { Page } from '../../types'
import {
  MicIcon,
  SparklesIcon,
  UserIcon,
  PaletteIcon,
  WindowsIcon,
  ShieldIcon,
  KeyboardIcon
} from '../../components/icons'
import { UnifiedUserProfileFooter } from '../../components/sidebar/UnifiedUserProfileFooter'

export type SettingsTab = 'profile' | 'subscription' | 'inventory' | 'audio' | 'keybinds' | 'appearance' | 'windows' | 'changelog' | 'privacy'

export interface SettingsSidebarProps {
  setPage: (page: Page) => void
  activeSettingsTab: SettingsTab
  setActiveSettingsTab: (tab: SettingsTab) => void
  isPremiumUser: boolean
  onSignOut?: () => void
  profileDisplayName: string
  profileAvatarUrl: string
  presenceStatus?: 'online' | 'idle' | 'dnd' | 'invisible'
  showStatusMenu?: boolean
  setShowStatusMenu?: (val: boolean) => void
  updatePresenceStatus?: (status: 'online' | 'idle' | 'dnd' | 'invisible') => void
  theme: string
  toggleTheme: () => void
  onOpenWhatsNew?: () => void
  myGamePresence?: { name: string; icon: string; startedAt: number } | null
  avatarDecoration?: string | null
}

export const SettingsSidebar = memo(function SettingsSidebar({
  setPage,
  activeSettingsTab,
  setActiveSettingsTab,
  isPremiumUser,
  onSignOut,
  profileDisplayName,
  profileAvatarUrl,
  presenceStatus = 'online',
  showStatusMenu = false,
  setShowStatusMenu,
  updatePresenceStatus,
  theme,
  toggleTheme,
  onOpenWhatsNew,
  myGamePresence,
  avatarDecoration
}: SettingsSidebarProps) {
  // O menu fica só com ícones. Passar o mouse (ou o foco do teclado) abre os nomes; clicar nele o deixa fixo;
  // clicar fora dele recolhe de novo.
  const asideRef = useRef<HTMLElement>(null)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [pinned, setPinned] = useState(false)
  const expanded = hovered || focused || pinned

  useEffect(() => {
    if (!pinned) return
    const onPointerDown = (event: PointerEvent) => {
      if (asideRef.current && !asideRef.current.contains(event.target as Node)) setPinned(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [pinned])
  return (
    <aside
      ref={asideRef}
      className={`settings-sidebar${expanded ? ' rail-expanded' : ''}${pinned ? ' rail-pinned' : ''}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false) }}
      onClick={() => setPinned(true)}
    >
      <div className="settings-sidebar-scrollable">
        <div className="sidebar-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 14px 8px 14px' }}>
          <span className="ajustes-title">Ajustes</span>
          <span className="ajustes-back" aria-hidden="true" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg viewBox="0 0 100 100" width="34" height="34" aria-hidden="true" className="ajustes-bat">
              <path d="M15 12 L39 31 Q50 27.5 61 31 L85 12 Q93 33 87 51 Q91 55 89 59 Q84 88 50 88 Q16 88 11 59 Q9 55 13 51 Q7 33 15 12 Z" fill="currentColor" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
              <path d="M18 21 L33 33 Q25 36 20 43 Q16 32 18 21 Z" fill="#ff6b52" />
              <path d="M82 21 L67 33 Q75 36 80 43 Q84 32 82 21 Z" fill="#ff6b52" />
              <ellipse cx="35" cy="55" rx="9" ry="10.5" fill="#1b1524" />
              <ellipse cx="65" cy="55" rx="9" ry="10.5" fill="#1b1524" />
              <circle cx="36" cy="56.5" r="4.8" fill="#fff6ef" />
              <circle cx="66" cy="56.5" r="4.8" fill="#fff6ef" />
            </svg>
          </span>
        </div>
        <div className="settings-menu">
          <span className="settings-menu-category">Sua Conta</span>
          <button 
            className={`menu-item ${activeSettingsTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveSettingsTab('profile')}
            title="Meu Perfil"
          >
            <UserIcon className="menu-icon" style={{ width: '17px', height: '17px' }} />
            <span>Meu Perfil</span>
          </button>
          <button 
            className={`menu-item ${activeSettingsTab === 'subscription' ? 'active' : ''}`}
            onClick={() => setActiveSettingsTab('subscription')}
            title="Assinatura"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <svg className="menu-icon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0 }}>
                <path d="M3 7l4 4 5-7 5 7 4-4-2 11H5Z" />
              </svg>
              <span>Assinatura</span>
            </div>
            <span style={{
              fontSize: '9px',
              fontWeight: '800',
              padding: '1px 6px',
              borderRadius: '5px',
              background: isPremiumUser ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)',
              border: isPremiumUser ? '1px solid #10b981' : '1px solid #f59e0b',
              color: isPremiumUser ? '#34d399' : '#fbbf24',
              letterSpacing: '0.04em'
            }}>
              {isPremiumUser ? 'ATIVO' : 'PRO'}
            </span>
          </button>
          <button 
            className={`menu-item ${activeSettingsTab === 'inventory' ? 'active' : ''}`}
            onClick={() => setActiveSettingsTab('inventory')}
            title="Inventário"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <svg className="menu-icon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0 }}>
                <path d="M6 8h12l1 12H5Z" />
                <path d="M9 8V6a3 3 0 0 1 6 0v2" />
              </svg>
              <span>Inventário</span>
            </div>
            <span className="echo-inv-menu-badge">NOVO</span>
          </button>
          <button 
            className={`menu-item ${activeSettingsTab === 'appearance' ? 'active' : ''}`}
            onClick={() => setActiveSettingsTab('appearance')}
            title="Aparência"
          >
            <PaletteIcon className="menu-icon" style={{ width: '17px', height: '17px' }} />
            <span>Aparência</span>
          </button>

          <span className="settings-menu-category" style={{ marginTop: '8px' }}>Aplicativo & Sistema</span>
          <button 
            className={`menu-item ${activeSettingsTab === 'audio' ? 'active' : ''}`}
            onClick={() => setActiveSettingsTab('audio')}
            title="Voz e Áudio"
          >
            <MicIcon className="menu-icon" style={{ width: '17px', height: '17px' }} />
            <span>Voz e Áudio</span>
          </button>
          <button 
            className={`menu-item ${activeSettingsTab === 'keybinds' ? 'active' : ''}`}
            onClick={() => setActiveSettingsTab('keybinds')}
            title="Teclas de Atalho"
          >
            <KeyboardIcon className="menu-icon" style={{ width: '17px', height: '17px' }} />
            <span>Teclas de Atalho</span>
          </button>
          <button 
            className={`menu-item ${activeSettingsTab === 'windows' ? 'active' : ''}`}
            onClick={() => setActiveSettingsTab('windows')}
            title="Windows & Overlay"
          >
            <WindowsIcon className="menu-icon" style={{ width: '17px', height: '17px' }} />
            <span>Windows & Overlay</span>
          </button>
          <button 
            className={`menu-item ${activeSettingsTab === 'changelog' ? 'active' : ''}`}
            onClick={() => setActiveSettingsTab('changelog')}
            title="Novidades & Versões"
          >
            <SparklesIcon className="menu-icon" style={{ width: '17px', height: '17px' }} />
            <span>Novidades & Versões</span>
          </button>
          <button 
            className={`menu-item ${activeSettingsTab === 'privacy' ? 'active' : ''}`}
            onClick={() => setActiveSettingsTab('privacy')}
            title="Privacidade & Bloqueios"
          >
            <ShieldIcon className="menu-icon" style={{ width: '17px', height: '17px' }} />
            <span>Privacidade & Bloqueios</span>
          </button>

          {onSignOut && (
            <button 
              type="button" 
              className="settings-signout-btn" 
              onClick={onSignOut}
              title="Sair da conta"
              aria-label="Sair da conta"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <path d="M16 17l5-5-5-5" />
                <path d="M21 12H9" />
              </svg>
              <span className="signout-label">Sair da conta</span>
            </button>
          )}
        </div>
      </div>

      <UnifiedUserProfileFooter
        displayName={profileDisplayName}
        avatarUrl={profileAvatarUrl}
        presenceStatus={presenceStatus}
        showStatusMenu={showStatusMenu}
        setShowStatusMenu={setShowStatusMenu || (() => {})}
        updatePresenceStatus={updatePresenceStatus || (() => {})}
        theme={theme as 'light' | 'dark'}
        toggleTheme={toggleTheme}
        onOpenSettings={() => setPage('Configurações')}
        onOpenWhatsNew={onOpenWhatsNew}
        onSignOut={onSignOut}
        myGamePresence={myGamePresence}
        avatarDecoration={avatarDecoration}
      />
    </aside>
  )
})
