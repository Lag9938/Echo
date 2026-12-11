import { useState } from 'react'
import type { ReleaseNote, ChangelogItem, ChangelogGlyph } from '../lib/changelogData'
import { CHANGELOG_DATA, APP_CURRENT_VERSION } from '../lib/changelogData'

const GLYPH_PATHS: Record<ChangelogGlyph, string> = {
  round: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm0 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
  volume: 'M4 9v6h4l5 4V5L8 9ZM16.5 8.5a5 5 0 0 1 0 7',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12ZM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
  palette: 'M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.5-2.2-.6-1.3.3-2.8 1.8-2.8H18a3 3 0 0 0 3-3C21 7 17 3 12 3ZM7.5 11h.01M10 7.5h.01M14.5 7.5h.01',
  spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8ZM19 17v4M17 19h4',
  bolt: 'M13 3 5 14h6l-1 7 8-11h-6Z',
  shield: 'M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6ZM9 12l2 2 4-4',
  chat: 'M4 5h16v11H9l-5 4Z',
  mic: 'M9 3h6v11H9ZM5 11a7 7 0 0 0 14 0M12 18v3',
  game: 'M6 8h12a4 4 0 0 1 4 4v3a2 2 0 0 1-3.5 1.3L17 15H7l-1.5 1.3A2 2 0 0 1 2 15v-3a4 4 0 0 1 4-4ZM8 11v3M6.5 12.5h3M16 12h.01M18 13.5h.01',
  screen: 'M3 5h18v11H3ZM8 21h8M12 16v5',
  up: 'M12 19V5M5 12l7-7 7 7',
  check: 'm5 12.5 4.5 4.5L19 7.5',
  star: 'M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7Z'
}

/** Emojis antigos que ainda aparecem em versões passadas viram o ícone equivalente */
const EMOJI_TO_GLYPH: Record<string, ChangelogGlyph> = {
  '🔘': 'round', '🔊': 'volume', '👀': 'eye', '🎨': 'palette', '🎙️': 'mic', '🎮': 'game', '⚡': 'bolt',
  '📺': 'screen', '🛡️': 'shield', '💬': 'chat'
}

/** Ícone da novidade: o que foi escolhido, senão o do emoji antigo, senão o do tipo (NOVO, DESEMPENHO...) */
export function highlightGlyph(item: Pick<ChangelogItem, 'glyph' | 'icon' | 'badge'>): ChangelogGlyph {
  if (item.glyph) return item.glyph
  const fromEmoji = EMOJI_TO_GLYPH[item.icon]
  if (fromEmoji) return fromEmoji
  const b = (item.badge || '').toUpperCase()
  if (b.includes('DESEMPENHO')) return 'bolt'
  if (b.includes('MELHORIA')) return 'up'
  if (b.includes('CORRE')) return 'check'
  return 'spark'
}

function Glyph({ name, size = 20 }: { name: ChangelogGlyph; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={GLYPH_PATHS[name]} />
    </svg>
  )
}

/** Cor suave do ícone de cada novidade, pelo tipo (o selo em si não aparece mais: só deixava a lista pesada) */
export function highlightTint(badge?: string): string {
  const b = (badge || '').toUpperCase()
  if (b.includes('DESEMPENHO')) return 'rgba(34, 197, 94, 0.16)'
  if (b.includes('NOVO')) return 'rgba(139, 124, 246, 0.18)'
  if (b.includes('CORRE')) return 'rgba(245, 184, 61, 0.18)'
  return 'rgba(223, 109, 93, 0.16)'
}

/** "Echo v0.62.8 - Quem Fala, Sem Pesar" vira "Quem Fala, Sem Pesar" (o número já aparece no selo de cima) */
export function friendlyReleaseTitle(release: Pick<ReleaseNote, 'title' | 'version'>): string {
  const afterDash = release.title.split(/\s[-–]\s/).slice(1).join(' - ').trim()
  return afterDash || release.title.replace(/^Echo\s+v?[\d.]+\s*/i, '').trim() || release.title
}

/** "10 de Novembro de 2026" vira "10 de novembro" */
function shortDate(date: string): string {
  return date.replace(/\s+de\s+\d{4}$/, '').toLowerCase()
}

const PREVIOUS_COUNT = 6

/**
 * Novidades da versão, como um bilhete do Echo: no topo um brilho suave com o número da versão, o título e a
 * frase de resumo; embaixo, as novidades numa lista leve. "Ver versões anteriores" abre as últimas versões
 * dentro da própria janela.
 */
export function WhatsNewModal({
  isOpen,
  onClose,
  isEmbedded = false
}: {
  isOpen: boolean
  onClose?: () => void
  isEmbedded?: boolean
}) {
  const [showPrevious, setShowPrevious] = useState(false)
  if (!isOpen && !isEmbedded) return null

  const activeRelease: ReleaseNote = CHANGELOG_DATA[0]
  const previous = CHANGELOG_DATA.slice(1, 1 + PREVIOUS_COUNT)
  const previousOpen = isEmbedded || showPrevious

  const handleDismiss = () => {
    localStorage.setItem('echo_last_seen_version', APP_CURRENT_VERSION)
    if (onClose) onClose()
  }

  const content = (
    <div className={`wn-letter ${isEmbedded ? 'embedded' : ''}`}>
      <div className="wn-hero">
        {!isEmbedded && onClose && (
          <button type="button" className="wn-close" onClick={handleDismiss} title="Fechar" aria-label="Fechar">
            ✕
          </button>
        )}
        {isEmbedded && (
          <span className="wn-bat" aria-hidden="true">
            <svg width="58" height="58" viewBox="0 0 100 100">
              <path d="M15 12 L39 31 Q50 27.5 61 31 L85 12 Q93 33 87 51 Q91 55 89 59 Q84 88 50 88 Q16 88 11 59 Q9 55 13 51 Q7 33 15 12 Z" fill="#FFF6EF" stroke="#FFF6EF" strokeWidth="3" strokeLinejoin="round" />
              <path d="M18 21 L33 33 Q25 36 20 43 Q16 32 18 21 Z" fill="#FF6B52" />
              <path d="M82 21 L67 33 Q75 36 80 43 Q84 32 82 21 Z" fill="#FF6B52" />
              <ellipse cx="35" cy="55" rx="9" ry="10.5" fill="#1B1524" />
              <ellipse cx="65" cy="55" rx="9" ry="10.5" fill="#1B1524" />
              <circle cx="36" cy="56.5" r="4.8" fill="#FFF6EF" />
              <circle cx="66" cy="56.5" r="4.8" fill="#FFF6EF" />
              <path d="M40 73 Q50 81 60 73" fill="none" stroke="#1B1524" strokeWidth="3.6" strokeLinecap="round" />
            </svg>
          </span>
        )}
        <span className="wn-ver">
          NOVIDADES <b>v{activeRelease.version}</b> · {shortDate(activeRelease.date)}
        </span>
        <h2 className="wn-title">{friendlyReleaseTitle(activeRelease)}</h2>
        <p className="wn-tagline">{activeRelease.tagline}</p>
      </div>

      <div className="wn-list">
        {activeRelease.highlights.map((item, idx) => (
          <div key={idx} className="wn-item">
            <span className="wn-icon" style={{ background: highlightTint(item.badge) }} aria-hidden="true"><Glyph name={highlightGlyph(item)} /></span>
            <div className="wn-item-text">
              <b>{item.title}</b>
              <span>{item.description}</span>
            </div>
          </div>
        ))}
      </div>

      {previousOpen && previous.length > 0 && (
        <div className="wn-previous">
          {previous.map(release => (
            <div key={release.version} className="wn-prev-item">
              <div className="wn-prev-top">
                <b>{friendlyReleaseTitle(release)}</b>
                <span>v{release.version} · {shortDate(release.date)}</span>
              </div>
              <p>{release.tagline}</p>
            </div>
          ))}
        </div>
      )}

      <div className="wn-foot">
        {previous.length > 0 && !isEmbedded ? (
          <button type="button" className="wn-link" onClick={() => setShowPrevious(v => !v)} aria-expanded={showPrevious}>
            {showPrevious ? 'Esconder versões anteriores' : 'Ver versões anteriores'}
          </button>
        ) : <span />}
        {!isEmbedded && (
          <button type="button" className="wn-cta" onClick={handleDismiss}>
            Bora!
          </button>
        )}
      </div>
    </div>
  )

  if (isEmbedded) {
    return content
  }

  return (
    <div className="screen-picker-overlay whats-new-overlay" onClick={handleDismiss} style={{ zIndex: 10050 }}>
      <div className="whats-new-modal wn-modal" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={`Novidades da versão ${activeRelease.version}`}>
        {content}
      </div>
    </div>
  )
}
