import type { ReactNode } from 'react'
import { AvatarDecoration } from '../../components/AvatarDecoration'
import { HeadsetBat } from '../../components/icons/EchoLogo'
import { PanelLeftIcon } from '../../components/icons'
import { avatarColor } from './avatarColor'

/** Foto (ou inicial na cor fixa da pessoa) usada na faixa e nas mensagens */
export function DmAvatar({ name, url, decoration, className = '' }: { name: string; url?: string | null; decoration?: string | null; className?: string }) {
  return (
    <span className={`dm-avatar ${className}`} style={url ? undefined : { background: avatarColor(name) }}>
      {url ? <img src={url} alt="" /> : name.slice(0, 1).toUpperCase()}
      {decoration && decoration !== 'none' && <AvatarDecoration decorationId={decoration} />}
    </span>
  )
}

/** Faixa roxa no topo de uma conversa privada ou de um grupo */
export function DmBanner({ avatar, title, subtitle, tag, showSidebar, onShowSidebar, onClose, children }: {
  avatar: ReactNode
  title: string
  subtitle: string
  tag?: string
  showSidebar: boolean
  onShowSidebar: () => void
  onClose: () => void
  children: ReactNode
}) {
  return (
    <header className="dm-banner">
      <div className="dm-banner-nav">
        {!showSidebar && (
          <button type="button" className="dm-banner-nav-btn dm-show-sidebar-btn" onClick={onShowSidebar} title="Mostrar barra de conversas" aria-label="Mostrar barra de conversas">
            <PanelLeftIcon style={{ width: 16, height: 16 }} />
          </button>
        )}
        <button type="button" className="dm-banner-nav-btn" onClick={onClose} title="Voltar para a lista de amigos" aria-label="Voltar para a lista de amigos">
          ←
        </button>
      </div>
      {avatar}
      <div className="dm-banner-who">
        <h1 className="dm-banner-name">{title}</h1>
        <p className="dm-banner-sub">
          {subtitle}
          {tag && <span className="dm-banner-tag">{tag}</span>}
        </p>
      </div>
      <HeadsetBat className="dm-banner-bat" size={132} accent="#A78BFA" />
      <div className="dm-banner-actions">{children}</div>
    </header>
  )
}
