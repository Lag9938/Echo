import React from 'react'
import { THEMES } from '../../lib/themes'
import { MOTION_OPTIONS, type MotionPreference } from '../../lib/motionPreference'
import { LITE_OPTIONS, liteReason } from '../../lib/liteMode'
import { useLiteModeStore } from '../../stores/useLiteModeStore'
import { useThemeModeStore } from '../../stores/useThemeModeStore'

export interface AppearanceTabProps {
  theme: string
  selectTheme: (themeId: string) => void
  isPremiumUser?: boolean
  customAccentColor?: string
  onCustomAccentColorChange?: (color: string) => void
  chatDensity?: 'cozy' | 'compact'
  onChatDensityChange?: (density: 'cozy' | 'compact') => void
  performanceMode?: boolean
  onPerformanceModeChange?: (val: boolean) => void
  motionPreference?: MotionPreference
  onMotionPreferenceChange?: (value: MotionPreference) => void
}

/* ── Minimalist Clean SVG Icons (Zero cartoon emojis) ── */

function PaletteIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
      <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
      <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
      <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
      <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.563-2.512 5.563-5.563C21.996 6.5 17.5 2 12 2z" />
    </svg>
  )
}

function DensityRowsIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  )
}

function CozyLayoutIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <line x1="8" y1="9" x2="16" y2="9" />
      <line x1="8" y1="15" x2="13" y2="15" />
    </svg>
  )
}

function CompactLayoutIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <line x1="7" y1="8" x2="17" y2="8" />
      <line x1="7" y1="12" x2="17" y2="12" />
      <line x1="7" y1="16" x2="17" y2="16" />
    </svg>
  )
}

function GaugeIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2v4M4.93 4.93l2.83 2.83M2 12h4M4.93 19.07l2.83-2.83M12 22v-4M19.07 19.07l-2.83-2.83M22 12h-4M19.07 4.93l-2.83 2.83" />
    </svg>
  )
}

function CheckIcon({ size = 12 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

function RefreshIcon({ size = 13 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
      <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
      <path d="M16 21h5v-5" />
    </svg>
  )
}

function HashIcon({ size = 13 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="4" y1="9" x2="20" y2="9" />
      <line x1="4" y1="15" x2="20" y2="15" />
      <line x1="10" y1="3" x2="8" y2="21" />
      <line x1="16" y1="3" x2="14" y2="21" />
    </svg>
  )
}

function VolumeWaveIcon({ size = 13 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    </svg>
  )
}

function MicIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
    </svg>
  )
}

function SendIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 12 20 4l-4 16-4-6Z" />
    </svg>
  )
}

function HeartIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 20S3 14.5 3 8.5A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 9 2.5C21 14.5 12 20 12 20Z" />
    </svg>
  )
}

export function AppearanceTab({
  theme,
  selectTheme,
  customAccentColor = '',
  onCustomAccentColorChange,
  chatDensity = 'cozy',
  onChatDensityChange,
  performanceMode = false,
  onPerformanceModeChange,
  motionPreference = 'system',
  onMotionPreferenceChange,
}: AppearanceTabProps) {
  const activeTheme = THEMES.find((t) => t.id === theme) || THEMES[0]
  const activeAccent = customAccentColor || activeTheme.accentColor
  const themeAuto = useThemeModeStore((s) => s.auto)
  const setThemeAuto = useThemeModeStore((s) => s.setAuto)
  const litePreference = useLiteModeStore((s) => s.preference)
  const gameRunning = useLiteModeStore((s) => s.gameRunning)
  const setLitePreference = useLiteModeStore((s) => s.setPreference)
  const activeLiteReason = liteReason(litePreference, gameRunning)

  const accentPresets = [
    { name: 'Coral Echo Aurora', hex: '#df6d5d' },
    { name: 'Índigo Blurple', hex: '#5865f2' },
    { name: 'Ciano Oceânico', hex: '#0ea5e9' },
    { name: 'Esmeralda', hex: '#10b981' },
    { name: 'Âmbar Solar', hex: '#f59e0b' },
    { name: 'Coral Radiante', hex: '#f43f5e' },
    { name: 'Roxo Lavanda', hex: '#8b5cf6' },
    { name: 'Menta Suave', hex: '#14b8a6' },
    { name: 'Rosa Choque', hex: '#ec4899' },
  ]

  return (
    <div className="settings-container">
      {/* ── Cabeçalho Principal ── */}
      <div className="echo-appearance-header">
        <h2>Aparência</h2>
        <p>Personalize o visual do Echo com temas exclusivos. Assinantes premium têm acesso a temas personalizados.</p>
      </div>

      {/* ── OPÇÃO 3: Palco Único de Demonstração em Tempo Real ── */}
      <div className="echo-appearance-stage-wrapper">
        <div className="echo-stage-header-row">
          <div className="echo-stage-title">
            <span>Demonstração ao vivo</span>
            <span className="md-hint">muda na hora com o tema e a cor</span>
          </div>
          <span className="echo-stage-badge md-badge" style={{ background: activeAccent }}>
            {activeTheme.name} &bull; {activeTheme.tag}
          </span>
        </div>

        {/* Mini Echo: miniatura do app com o tema e a cor escolhidos */}
        <div
          className={`md-echo ${activeTheme.id.includes('light') ? 'md-light' : 'md-dark'}`}
          style={{ '--md-ac': activeAccent } as React.CSSProperties}
          aria-hidden="true"
        >
          <div className="md-rail">
            <span className="md-space is-cur">T</span>
            <span className="md-space" style={{ background: '#a78bfa' }}>S</span>
            <span className="md-space" style={{ background: '#ffd166' }}>C</span>
          </div>

          <div className="md-rooms">
            <span className="md-label">Turma da sexta</span>
            <span className="md-chan is-cur"><HashIcon size={13} /><span>geral</span></span>
            <span className="md-chan"><HashIcon size={13} /><span>clipes</span></span>
            <div className="md-voice">
              <span className="md-chan"><VolumeWaveIcon size={13} /><span>Sala do squad</span></span>
              <div className="md-faces">
                <span className="md-av is-talking" style={{ background: '#6fe0d2' }}>L</span>
                <span className="md-av" style={{ background: '#ffd166' }}>T</span>
                <span className="md-av" style={{ background: '#f7a8d8' }}>H</span>
              </div>
            </div>
            <div className="md-me">
              <span className="md-av md-av-ac">V</span>
              <span className="md-me-text"><strong>Você</strong><em>na área</em></span>
              <MicIcon />
            </div>
          </div>

          <div className="md-chat">
            <div className="md-chat-head">
              <span className="md-hash"><HashIcon size={15} /></span>
              <strong>geral</strong>
              <span className="md-live">3 na call</span>
            </div>
            <div className="md-msgs">
              <div className="md-msg">
                <span className="md-av md-av-lg" style={{ background: '#6fe0d2' }}>L</span>
                <div>
                  <span className="md-who"><strong>Lia</strong><time>18:32</time></span>
                  <p>Bora fechar o squad hoje à noite?</p>
                </div>
              </div>
              <div className="md-msg">
                <span className="md-av md-av-lg md-av-ac">V</span>
                <div>
                  <span className="md-who"><strong className="md-mine">Você</strong><time>18:33</time></span>
                  <p>Bora! Microfone já calibrado.</p>
                  <span className="md-react"><HeartIcon /> 2</span>
                </div>
              </div>
            </div>
            <div className="md-input">
              <span>Conversar em #geral</span>
              <span className="md-send"><SendIcon /></span>
            </div>
          </div>
        </div>

        {/* ── Seletor de Temas (Dock Limpo - Substitui os 8 quadrados) ── */}
        <div style={{ marginTop: '16px' }}>
          <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '8px' }}>
            Selecione um estilo de tema:
          </div>
          <div className="echo-themes-dock">
            {/* Automático: segue o claro/escuro do sistema (stores/useThemeModeStore.ts) */}
            <button
              type="button"
              role="radio"
              aria-checked={themeAuto}
              onClick={() => setThemeAuto(true)}
              className={`echo-theme-btn ${themeAuto ? 'selected' : ''}`}
              style={{ '--theme-accent': activeTheme.accentColor } as React.CSSProperties}
            >
              <div
                className="echo-theme-swatch-box"
                style={{ background: `linear-gradient(135deg, ${THEMES[1]?.bgPrimary ?? '#f6eef0'} 50%, ${THEMES[0].bgPrimary} 50%)` }}
              >
                <span className="echo-theme-accent-pip" style={{ background: activeTheme.accentColor }} />
              </div>
              <div className="echo-theme-btn-info">
                <span className="echo-theme-btn-name">Automático</span>
                <span
                  className="echo-theme-btn-tag"
                  style={{
                    background: `${activeTheme.accentColor}18`,
                    color: activeTheme.accentColor,
                    border: `1px solid ${activeTheme.accentColor}30`,
                  }}
                >
                  Segue o sistema
                </span>
              </div>
              {themeAuto && (
                <span className="echo-theme-btn-check" style={{ background: activeTheme.accentColor }}>
                  <CheckIcon size={11} />
                </span>
              )}
            </button>
            {THEMES.map((t) => {
              const isSelected = !themeAuto && theme === t.id
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => selectTheme(t.id)}
                  className={`echo-theme-btn ${isSelected ? 'selected' : ''}`}
                  style={{
                    '--theme-accent': t.accentColor,
                  } as React.CSSProperties}
                >
                  <div
                    className="echo-theme-swatch-box"
                    style={{ background: t.bgPrimary }}
                  >
                    <span
                      className="echo-theme-accent-pip"
                      style={{ background: t.accentColor }}
                    />
                  </div>

                  <div className="echo-theme-btn-info">
                    <span className="echo-theme-btn-name">{t.name}</span>
                    <span
                      className="echo-theme-btn-tag"
                      style={{
                        background: `${t.accentColor}18`,
                        color: t.accentColor,
                        border: `1px solid ${t.accentColor}30`,
                      }}
                    >
                      {t.tag}
                    </span>
                  </div>

                  {isSelected && (
                    <span
                      className="echo-theme-btn-check"
                      style={{ background: t.accentColor }}
                    >
                      <CheckIcon size={11} />
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <div className="ap-grid">
      {/* ── 1. Cor de Destaque da Interface ── */}
      <div className="ap-card ap-accent">
        <div className="ap-card-head">
          <span className="ap-ico"><PaletteIcon size={22} /></span>
          <div className="ap-head-text">
            <h3>Cor de destaque</h3>
            <p>Personalize botões, destaques e bordas ativas com a cor que preferir.</p>
          </div>
          {customAccentColor && (
            <button type="button" className="ap-restore" onClick={() => onCustomAccentColorChange?.('')}>
              <RefreshIcon size={13} /> Restaurar padrão do tema
            </button>
          )}
        </div>

        {/* Accent Color Presets & Custom Picker */}
        <div className="ap-swatches">
          {accentPresets.map((preset) => {
            const isCur = (customAccentColor || '').toLowerCase() === preset.hex.toLowerCase()
            return (
              <button
                key={preset.hex}
                type="button"
                title={preset.name}
                aria-label={preset.name}
                aria-pressed={isCur}
                className={`ap-swatch ${isCur ? 'is-cur' : ''}`}
                style={{ background: preset.hex }}
                onClick={() => onCustomAccentColorChange?.(preset.hex)}
              >
                {isCur && <CheckIcon size={16} />}
              </button>
            )
          })}

          <div className="ap-custom">
            <label htmlFor="custom-accent-picker">Personalizado</label>
            <input
              id="custom-accent-picker"
              type="color"
              value={customAccentColor || activeTheme.accentColor}
              onChange={(e) => onCustomAccentColorChange?.(e.target.value)}
            />
            <span className="ap-custom-hex">{customAccentColor ? customAccentColor.toUpperCase() : 'PADRÃO'}</span>
          </div>
        </div>
      </div>

      {/* ── 2. Densidade de Mensagens do Chat ── */}
      <div className="ap-card ap-density">
        <div className="ap-card-head">
          <span className="ap-ico"><DensityRowsIcon size={22} /></span>
          <div className="ap-head-text">
            <h3>Densidade do chat</h3>
            <p>Controle o espaçamento vertical entre mensagens nos canais de texto.</p>
          </div>
        </div>

        <div className="chat-density-grid ap-opts">
          <div
            className={`density-card ap-opt ${chatDensity === 'cozy' ? 'selected' : ''}`}
            onClick={() => onChatDensityChange?.('cozy')}
          >
            <div className="ap-opt-top">
              <span><CozyLayoutIcon size={16} />Confortável (Padrão)</span>
              {chatDensity === 'cozy' && <span className="ap-tick"><CheckIcon size={11} /></span>}
            </div>
            <span className="ap-opt-desc">Espaçamento amplo, avatares destacados e leitura relaxada para conversas diárias.</span>
          </div>

          <div
            className={`density-card ap-opt ${chatDensity === 'compact' ? 'selected' : ''}`}
            onClick={() => onChatDensityChange?.('compact')}
          >
            <div className="ap-opt-top">
              <span><CompactLayoutIcon size={16} />Compacto</span>
              {chatDensity === 'compact' && <span className="ap-tick"><CheckIcon size={11} /></span>}
            </div>
            <span className="ap-opt-desc">Menos margem, avatares reduzidos e máximo de mensagens simultâneas na tela.</span>
          </div>
        </div>
      </div>

      {/* ── 3a. Modo Leve: o Echo gasta o mínimo; liga sozinho quando um jogo abre ── */}
      <div className="echo-motion-card ap-card ap-lite">
        <div className="echo-motion-card-text">
          <h3 id="echo-lite-title">Modo Leve</h3>
          <p id="echo-lite-desc">
            Para o Echo pesar o mínimo no computador: animações, vídeos e GIFs ficam parados, e os desfoques de vidro
            viram fundo opaco. Em Automático, liga sozinho enquanto você joga e desliga quando o jogo fecha.
          </p>
        </div>
        <div className="echo-motion-options" role="radiogroup" aria-labelledby="echo-lite-title" aria-describedby="echo-lite-desc">
          {LITE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={litePreference === opt.value}
              className={`echo-motion-option ${litePreference === opt.value ? 'is-selected' : ''}`}
              onClick={() => setLitePreference(opt.value)}
            >
              <strong>{opt.label}</strong>
              <span>{opt.hint}</span>
            </button>
          ))}
        </div>
        <p className="echo-lite-status" role="status" style={{ margin: 0, fontSize: '12.5px', color: 'var(--text-secondary)' }}>
          {activeLiteReason === 'game'
            ? 'Ativo agora: um jogo está aberto.'
            : activeLiteReason === 'manual'
              ? 'Ativo agora: ligado por você.'
              : litePreference === 'auto'
                ? 'Desativado agora. Liga sozinho quando um jogo abrir.'
                : 'Desativado.'}
        </p>
      </div>

      {/* ── 3. Modo de Desempenho Visual (FPS Booster) ── */}
      <div className="ap-card ap-perf-wrap">
        <div className="performance-mode-card ap-perf">
          <div className="ap-perf-text">
            <div className="ap-perf-title">
              <span className="ap-ico"><GaugeIcon size={22} /></span>
              <h3>Modo Alto Desempenho (Opaco)</h3>
              <span className="ap-perf-chip">0% GPU BLUR</span>
            </div>
            <p>
              Desativa transparências e desfoques pesados de GPU (<code>backdrop-filter</code>). Recomendado para manter altas taxas de quadros em jogos competitivos com o Echo em segundo plano.
            </p>
          </div>

          <div className="ap-perf-ctrl">
            <span className={`ap-perf-state ${performanceMode ? 'on' : ''}`}>{performanceMode ? 'Ativado' : 'Desativado'}</span>
            <label className="echo-switch">
              <input
                type="checkbox"
                checked={performanceMode}
                onChange={(e) => onPerformanceModeChange?.(e.target.checked)}
              />
              <span className="echo-slider"></span>
            </label>
          </div>
        </div>

        {performanceMode && (
          <div className="ap-perf-note">
            <CheckIcon size={14} />
            <span>
              <strong>Modo de Alto Desempenho ativado:</strong> todos os efeitos de desfoque (blur) e transparências translúcidas foram desativados para liberar processamento da sua GPU enquanto joga.
            </span>
          </div>
        )}
      </div>

      {/* Reduzir movimento: acessibilidade (e conforto) para quem se incomoda com animações */}
      <div className="echo-motion-card ap-card ap-motion">
        <div className="echo-motion-card-text">
          <h3 id="echo-motion-title">Movimento e animações</h3>
          <p id="echo-motion-desc">
            Reduza as animações e transições do app (brilhos que pulsam, molas, deslizes). Em Automático, o Echo segue a
            opção &quot;reduzir movimento&quot; do seu sistema.
          </p>
        </div>
        <div className="echo-motion-options" role="radiogroup" aria-labelledby="echo-motion-title" aria-describedby="echo-motion-desc">
          {MOTION_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={motionPreference === opt.value}
              className={`echo-motion-option ${motionPreference === opt.value ? 'is-selected' : ''}`}
              onClick={() => onMotionPreferenceChange?.(opt.value)}
            >
              <strong>{opt.label}</strong>
              <span>{opt.hint}</span>
            </button>
          ))}
        </div>
      </div>
      </div>
    </div>
  )
}
