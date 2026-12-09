import type { ReactNode } from 'react'

/** A faixa colorida do topo das janelas do dia a dia: título, linha de apoio, morcego e fechar */
export function WindowBand({ tone = 'coral', title, subtitle, mascot, hanging = false, onClose }: {
  tone?: 'coral' | 'violet' | 'sun'
  title: string
  subtitle: string
  mascot?: ReactNode
  hanging?: boolean
  onClose?: () => void
}) {
  return (
    <header className={`dj-band ${tone}`}>
      <h2>{title}</h2>
      <p>{subtitle}</p>
      {mascot && <span className={`dj-band-mascot ${hanging ? 'hang' : ''}`}>{mascot}</span>}
      {onClose && (
        <button type="button" className="dj-close" onClick={onClose} aria-label="Fechar" title="Fechar">×</button>
      )}
    </header>
  )
}
