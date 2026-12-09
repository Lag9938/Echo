// Controles do álbum: botão da coleção, "Todos / Faltam / Tenho" e o menu de ordem (no lugar dos controles do Windows).
import { useEffect, useRef, useState } from 'react'

export type ShowFilter = 'all' | 'missing' | 'owned'

const SHOW_OPTIONS: Array<[ShowFilter, string]> = [['all', 'Todos'], ['missing', 'Faltam'], ['owned', 'Tenho']]

export function ShowSegment({ value, onChange }: { value: ShowFilter; onChange: (value: ShowFilter) => void }) {
  return (
    <div className="alb-segment" role="group" aria-label="Mostrar">
      {SHOW_OPTIONS.map(([id, label]) => (
        <button key={id} type="button" className={value === id ? 'active' : ''} aria-pressed={value === id} onClick={() => onChange(id)}>
          {label}
        </button>
      ))}
    </div>
  )
}

export function SortMenu({ az, onChange }: { az: boolean; onChange: (az: boolean) => void }) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const outside = (event: MouseEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('mousedown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  return (
    <div className="alb-sortmenu" ref={root}>
      <button type="button" className="alb-sortmenu-button" aria-haspopup="menu" aria-expanded={open} aria-label="Ordenar" onClick={() => setOpen(!open)}>
        {az ? 'De A a Z' : 'Em destaque'}
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
      </button>
      {open && (
        <div className="alb-sortmenu-list" role="menu">
          {[false, true].map(option => (
            <button
              key={String(option)}
              type="button"
              role="menuitemradio"
              aria-checked={az === option}
              onClick={() => { onChange(option); setOpen(false) }}
            >
              {option ? 'De A a Z' : 'Em destaque'}
              {az === option && <span aria-hidden="true">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/** Leque de figurinhas: abre a coleção e mostra quanto já foi juntado */
export function CollectionButton({ owned, total, onClick }: { owned: number; total: number; onClick: () => void }) {
  return (
    <button type="button" className="alb-btn alb-collection" onClick={onClick} title="Abrir Meu Inventário">
      <span className="alb-fan" aria-hidden="true"><i /><i /><i /></span>
      <span className="alb-collection-text">
        Minha coleção
        <small>{owned} de {total} figurinhas</small>
      </span>
    </button>
  )
}
