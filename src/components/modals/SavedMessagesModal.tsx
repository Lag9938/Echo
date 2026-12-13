import { useRef, useState } from 'react'
import { StarIcon, PinIcon, PaperclipIcon } from '../icons'
import type { SavedMessageItem } from '../../types'
import { openExternalUrl } from '../../lib/openExternal'
import { useUIStore } from '../../stores/useUIStore'

export interface SavedMessagesModalProps {
  isOpen: boolean;
  onClose: () => void;
  savedMessages: SavedMessageItem[];
  onUnstar: (msgId: string) => void;
  onJumpToMessage: (item: SavedMessageItem) => void;
}

const WAVE_BARS = [45, 72, 38, 88, 60, 100, 52, 82, 42, 92, 68, 48, 76, 56, 36]

function formatDuration(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00'
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${m}:${s < 10 ? '0' : ''}${s}`
}

function SavedAudioPill({ src }: { src: string }) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [playing, setPlaying] = useState(false)
  const [duration, setDuration] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)

  const togglePlay = () => {
    const el = audioRef.current
    if (!el) return
    if (playing) {
      el.pause()
    } else {
      el.play().catch(() => {})
    }
  }

  const progress = duration > 0 ? currentTime / duration : 0

  return (
    <div className="saved-audio-pill">
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false)
          setCurrentTime(0)
        }}
      />
      <button
        type="button"
        className="saved-audio-play"
        onClick={togglePlay}
        aria-label={playing ? 'Pausar áudio' : 'Reproduzir áudio'}
      >
        {playing ? (
          <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <rect x="6" y="4" width="4.5" height="16" rx="1.5" />
            <rect x="13.5" y="4" width="4.5" height="16" rx="1.5" />
          </svg>
        ) : (
          <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M7 4.8L19.5 12L7 19.2V4.8Z" />
          </svg>
        )}
      </button>
      <div className="saved-audio-wave" aria-hidden="true">
        {WAVE_BARS.map((h, i) => {
          const filled = i / WAVE_BARS.length <= progress && progress > 0
          return (
            <span
              key={i}
              className={`saved-audio-bar${filled ? ' is-filled' : ''}`}
              style={{ height: `${Math.max(4, Math.round((h / 100) * 18))}px` }}
            />
          )
        })}
      </div>
      <span className="saved-audio-time">
        {formatDuration(playing || currentTime > 0 ? currentTime : duration)}
      </span>
    </div>
  )
}

function getCardKind(item: SavedMessageItem): 'media' | 'link' | 'text' {
  if (item.attachmentUrl || item.attachmentType === 'audio') return 'media'
  if (/(https?:\/\/[^\s]+)/i.test(item.body)) return 'link'
  return 'text'
}

export function SavedMessagesModal({
  isOpen,
  onClose,
  savedMessages,
  onUnstar,
  onJumpToMessage
}: SavedMessagesModalProps) {
  const openLightbox = useUIStore((s) => s.openLightbox)
  const [activeTab, setActiveTab] = useState<'all' | 'links' | 'media' | 'text'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [copiedId, setCopiedId] = useState<string | null>(null)

  if (!isOpen) return null

  const filteredMessages = savedMessages.filter(item => {
    const kind = getCardKind(item)
    if (activeTab === 'links' && kind !== 'link') return false
    if (activeTab === 'media' && kind !== 'media') return false
    if (activeTab === 'text' && kind !== 'text') return false

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      const matchText = item.body.toLowerCase().includes(q)
      const matchAuthor = item.authorName.toLowerCase().includes(q)
      const matchSource = item.sourceName.toLowerCase().includes(q)
      return matchText || matchAuthor || matchSource
    }

    return true
  })

  const linksCount = savedMessages.filter(m => getCardKind(m) === 'link').length
  const mediaCount = savedMessages.filter(m => getCardKind(m) === 'media').length
  const textCount = savedMessages.filter(m => getCardKind(m) === 'text').length

  const handleCopyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <div className="saved-messages-backdrop" onClick={onClose}>
      <div className="saved-messages-modal" onClick={e => e.stopPropagation()}>
        <div className="saved-messages-header">
          <div className="saved-header-left">
            <div className="saved-star-badge" aria-hidden="true">
              <StarIcon style={{ width: 20, height: 20 }} />
            </div>
            <div>
              <h3>Mensagens salvas</h3>
              <p>Links, notas e mídias que só você vê</p>
            </div>
          </div>
          <button type="button" className="saved-close-btn" onClick={onClose} title="Fechar" aria-label="Fechar">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="6" y1="6" x2="18" y2="18" />
              <line x1="18" y1="6" x2="6" y2="18" />
            </svg>
          </button>
        </div>

        <div className="saved-filter-bar">
          <div className="saved-search-wrap">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <circle cx="11" cy="11" r="7.5" />
              <line x1="20.5" y1="20.5" x2="16.5" y2="16.5" />
            </svg>
            <input
              type="text"
              placeholder="Pesquisar por texto, autor ou canal"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              autoFocus
            />
            {searchQuery && (
              <button type="button" className="saved-clear-search" onClick={() => setSearchQuery('')} aria-label="Limpar busca">✕</button>
            )}
          </div>

          <div className="saved-filter-tabs">
            <button
              type="button"
              className={`saved-tab-btn ${activeTab === 'all' ? 'active' : ''}`}
              onClick={() => setActiveTab('all')}
            >
              <span>Todas</span>
              <span className="tab-count">{savedMessages.length}</span>
            </button>
            <button
              type="button"
              className={`saved-tab-btn ${activeTab === 'links' ? 'active' : ''}`}
              onClick={() => setActiveTab('links')}
            >
              <span>Links</span>
              <span className="tab-count">{linksCount}</span>
            </button>
            <button
              type="button"
              className={`saved-tab-btn ${activeTab === 'media' ? 'active' : ''}`}
              onClick={() => setActiveTab('media')}
            >
              <span>Mídias</span>
              <span className="tab-count">{mediaCount}</span>
            </button>
            <button
              type="button"
              className={`saved-tab-btn ${activeTab === 'text' ? 'active' : ''}`}
              onClick={() => setActiveTab('text')}
            >
              <span>Textos</span>
              <span className="tab-count">{textCount}</span>
            </button>
          </div>
        </div>

        <div className="saved-messages-list">
          {filteredMessages.length === 0 ? (
            <div className="saved-empty-state">
              <div className="saved-empty-star-badge" aria-hidden="true">
                <StarIcon style={{ width: 30, height: 30 }} />
              </div>
              <h4>{searchQuery ? 'Nenhum resultado encontrado' : 'Nada guardado ainda'}</h4>
              <p>
                {searchQuery
                  ? 'Tente buscar por outra palavra, autor ou canal.'
                  : 'Passe o mouse sobre uma mensagem e clique na estrela para guardar aqui.'}
              </p>
            </div>
          ) : (
            filteredMessages.map(item => {
              const kind = getCardKind(item)
              return (
                <div key={item.id} className={`saved-msg-card card-${kind}`}>
                  <div className="saved-card-header">
                    <div className="saved-card-author-info">
                      <div className="saved-author-avatar">
                        {item.authorAvatar ? (
                          <img src={item.authorAvatar} alt={item.authorName} />
                        ) : (
                          item.authorName.slice(0, 1).toUpperCase()
                        )}
                      </div>
                      <div className="saved-author-meta">
                        <span className="saved-author-name">{item.authorName}</span>
                        <button
                          type="button"
                          className="saved-source-tag"
                          onClick={() => onJumpToMessage(item)}
                          title="Ir para o canal ou conversa"
                        >
                          <PinIcon style={{ width: 11, height: 11 }} />
                          <span>{item.sourceName}</span>
                        </button>
                      </div>
                    </div>
                    <span className="saved-date">
                      {new Date(item.savedAt).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', '')}
                    </span>
                  </div>

                  <div className="saved-card-body">
                    {item.body && (
                      <div className="saved-card-text">
                        {item.body.split(/(https?:\/\/[^\s]+)/g).map((part, idx) => {
                          if (part.match(/^https?:\/\//i)) {
                            return (
                              <a
                                key={idx}
                                href={part}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="saved-link"
                                onClick={(e) => {
                                  e.preventDefault()
                                  openExternalUrl(part)
                                }}
                              >
                                {part}
                              </a>
                            )
                          }
                          return <span key={idx}>{part}</span>
                        })}
                      </div>
                    )}

                    {item.attachmentUrl && item.attachmentType === 'image' && (
                      <div className="saved-card-media">
                        <img
                          src={item.attachmentUrl}
                          alt="Anexo salvo"
                          onClick={() => openLightbox(item.attachmentUrl!)}
                          title="Clique para ampliar"
                        />
                      </div>
                    )}

                    {item.attachmentUrl && item.attachmentType === 'audio' && (
                      <SavedAudioPill src={item.attachmentUrl} />
                    )}

                    {item.attachmentUrl && item.attachmentType !== 'image' && item.attachmentType !== 'audio' && (
                      <div className="saved-card-file">
                        <a
                          href={item.attachmentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => {
                            e.preventDefault()
                            openExternalUrl(item.attachmentUrl)
                          }}
                        >
                          <PaperclipIcon style={{ width: 13, height: 13 }} />
                          <span>Baixar arquivo anexo</span>
                        </a>
                      </div>
                    )}
                  </div>

                  <div className="saved-card-footer">
                    <div className="saved-card-footer-actions">
                      <button
                        type="button"
                        className="saved-action-link"
                        onClick={() => onJumpToMessage(item)}
                      >
                        Ir para conversa
                      </button>
                      {item.body && (
                        <button
                          type="button"
                          className="saved-copy-btn"
                          onClick={() => handleCopyText(item.id, item.body)}
                        >
                          {copiedId === item.id ? '✓ Copiado!' : 'Copiar texto'}
                        </button>
                      )}
                    </div>
                    <button
                      type="button"
                      className="saved-unstar-btn"
                      onClick={() => onUnstar(item.id)}
                      title="Remover dos favoritos"
                      aria-label="Remover dos favoritos"
                    >
                      <StarIcon style={{ width: 16, height: 16 }} />
                    </button>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
