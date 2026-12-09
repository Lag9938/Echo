// O álbum: a mesma cara para a Loja e o Inventário (abas de fichário, página e figurinhas).
import type { ReactNode } from 'react'

export interface AlbumTab {
  id: string
  label: string
  owned: number
  total: number
}

export function Album({ title, headerAction, onClose, toast, tabs, activeTab, onTab, side, toolbar, children }: {
  title: string
  headerAction?: ReactNode
  onClose?: () => void
  toast?: string | null
  tabs: AlbumTab[]
  activeTab: string
  onTab: (id: string) => void
  side: ReactNode
  toolbar: ReactNode
  children: ReactNode
}) {
  return (
    <div className="alb">
      {toast && <div className="alb-toast" role="status">{toast}</div>}
      <header className="alb-header">
        <h1>{title}</h1>
        <div className="alb-header-actions">
          {headerAction}
          {onClose && (
            <button type="button" className="alb-btn alb-close" onClick={onClose} title="Voltar ao Chat" aria-label="Voltar ao Chat">×</button>
          )}
        </div>
      </header>

      <nav className="alb-tabs" aria-label="Coleções">
        {tabs.map((tab, index) => (
          <button
            key={tab.id}
            type="button"
            className={`alb-tab tone-${index} ${tab.id === activeTab ? 'active' : ''}`}
            aria-current={tab.id === activeTab ? 'page' : undefined}
            onClick={() => onTab(tab.id)}
          >
            {tab.label} <span title={`Você tem ${tab.owned} de ${tab.total}`}>{tab.owned}/{tab.total}</span>
          </button>
        ))}
      </nav>

      <div className="alb-page">
        {side}
        <div className="alb-main">
          <div className="alb-toolbar">{toolbar}</div>
          <div className="alb-grid">{children}</div>
        </div>
      </div>
    </div>
  )
}

/** Um item do álbum: colado (é seu) ou pontilhado (falta). Clicar na figurinha experimenta. */
export function Sticker({ name, owned, selected, art, tag, description, onSelect, action }: {
  name: string
  owned: boolean
  selected: boolean
  art: ReactNode
  tag?: string
  description?: string
  onSelect: () => void
  action: ReactNode
}) {
  return (
    <div className={`alb-item ${owned ? 'owned' : 'missing'} ${selected ? 'selected' : ''}`}>
      <button type="button" className="alb-sticker" onClick={onSelect} aria-pressed={selected} aria-label={`Experimentar ${name}`} title={description}>
        <span className="alb-art" aria-hidden="true">{art}</span>
      </button>
      {tag && <span className="alb-tag">{tag}</span>}
      <strong className="alb-name">{name}</strong>
      {action}
    </div>
  )
}

/** O bilhete do item selecionado: descrição e o que dá para fazer com ele */
export function AlbumSelection({ title, description, hint, children }: {
  title: string
  description?: string
  hint?: string
  children?: ReactNode
}) {
  return (
    <div className="alb-selection">
      <strong>{title}</strong>
      {description && <p>{description}</p>}
      {hint && <p className="alb-selection-hint">{hint}</p>}
      {children && <div className="alb-selection-actions">{children}</div>}
    </div>
  )
}
