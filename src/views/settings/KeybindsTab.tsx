import { useState, useEffect } from 'react'
import { GlobalShortcutRecorder } from './GlobalShortcutRecorder'
import { normalizePttKey, pttKeyLabel } from '../../lib/pttKey'

const ICON_MIC = (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>
)
const ICON_HEAD = (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 15v-3a8 8 0 0 1 16 0v3" /><rect x="3" y="14" width="4" height="6" rx="2" /><rect x="17" y="14" width="4" height="6" rx="2" /></svg>
)
const ICON_SPARK = (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8Z" /><path d="M19 17v4M17 19h4" /></svg>
)

export interface KeybindsTabProps {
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
}

export function KeybindsTab({
  pttModeSetting = false,
  onPttModeChange,
  pttKey = 'V',
  onPttKeyChange,
  muteShortcut = 'F8',
  onMuteShortcutChange,
  deafenShortcut = 'F9',
  onDeafenShortcutChange,
  aiDenoiseShortcut = 'F7',
  onAiDenoiseShortcutChange
}: KeybindsTabProps) {
  // PTT State
  const [localPttMode, setLocalPttMode] = useState<boolean>(pttModeSetting)
  const [localPttKey, setLocalPttKey] = useState<string>(pttKey)
  const [isRecordingPtt, setIsRecordingPtt] = useState(false)

  // Global Shortcuts State
  const [localMuteKey, setLocalMuteKey] = useState<string>(() => localStorage.getItem('echo-shortcut-mute') || muteShortcut || 'F8')
  const [localDeafenKey, setLocalDeafenKey] = useState<string>(() => localStorage.getItem('echo-shortcut-deafen') || deafenShortcut || 'F9')
  const [localAiDenoiseKey, setLocalAiDenoiseKey] = useState<string>(() => localStorage.getItem('echo-shortcut-ai-denoise') || aiDenoiseShortcut || 'F7')

  useEffect(() => {
    setLocalPttMode(pttModeSetting)
  }, [pttModeSetting])

  useEffect(() => {
    setLocalPttKey(pttKey)
  }, [pttKey])

  const handlePttModeToggle = (enabled: boolean) => {
    setLocalPttMode(enabled)
    onPttModeChange?.(enabled)
  }

  const handlePttKeyRecorded = (key: string) => {
    setLocalPttKey(key)
    setIsRecordingPtt(false)
    onPttKeyChange?.(key)
  }

  const handleMuteKeyChange = (newKey: string) => {
    setLocalMuteKey(newKey)
    localStorage.setItem('echo-shortcut-mute', newKey)
    onMuteShortcutChange?.(newKey)
  }

  const handleDeafenKeyChange = (newKey: string) => {
    setLocalDeafenKey(newKey)
    localStorage.setItem('echo-shortcut-deafen', newKey)
    onDeafenShortcutChange?.(newKey)
  }

  const handleAiDenoiseKeyChange = (newKey: string) => {
    setLocalAiDenoiseKey(newKey)
    localStorage.setItem('echo-shortcut-ai-denoise', newKey)
    onAiDenoiseShortcutChange?.(newKey)
  }

  const handleResetAllToDefaults = () => {
    handleMuteKeyChange('F8')
    handleDeafenKeyChange('F9')
    handleAiDenoiseKeyChange('F7')
    handlePttKeyRecorded('V')
  }

  return (
    <div className="settings-content-pane at-page">
      {/* Cabeçalho */}
      <div className="at-head">
        <div className="at-head-line">
          <h2>Teclas de atalho</h2>
          <span className="at-badge">GLOBAL E NO JOGO</span>
        </div>
        <p>Controle seu áudio, microfone e modos de transmissão em tempo real enquanto joga, sem precisar usar Alt+Tab para sair da partida.</p>
      </div>

      {/* Dica de teclados */}
      <div className="at-strip">
        <div className="at-strip-txt">
          <strong>Funciona em qualquer teclado</strong> (60%, TKL ou 100%). Você pode gravar teclas simples (como <code>F8</code>) ou combinações com modificadores (<code>Alt+M</code>, <code>Ctrl+Shift+M</code>).
        </div>
        <button type="button" className="at-strip-btn" onClick={handleResetAllToDefaults}>
          Restaurar padrões
        </button>
      </div>

      {/* Push-to-Talk */}
      <div className="at-ptt">
        <div className="at-strip at-ptt-strip">
          <span className="at-ptt-ic">{ICON_MIC}</span>
          <div className="at-strip-txt">
            <strong>Pressione para falar (Push-to-Talk)</strong>
            <span>Seu microfone só transmite áudio enquanto a tecla escolhida estiver pressionada.</span>
          </div>
          <label className="echo-switch">
            <input
              type="checkbox"
              checked={localPttMode}
              onChange={(e) => handlePttModeToggle(e.target.checked)}
              aria-label="Ativar Push-to-Talk"
            />
            <span className="echo-slider" />
          </label>
        </div>

        {localPttMode && (
          <div className="at-ptt-body">
            <div className="at-card-row">
              <span className="at-ptt-label">Tecla ativa de PTT</span>
              <kbd className="at-kbd big">{isRecordingPtt ? 'Pressione a tecla...' : pttKeyLabel(localPttKey)}</kbd>
              <button
                type="button"
                className="at-btn"
                onClick={() => setIsRecordingPtt(true)}
              >
                {!isRecordingPtt && <span className="at-btn-dot" />}
                {isRecordingPtt ? 'Aguardando tecla...' : 'Gravar tecla PTT'}
              </button>
              {isRecordingPtt && (
                <button type="button" className="at-btn ghost" onClick={() => setIsRecordingPtt(false)}>
                  Cancelar
                </button>
              )}
            </div>

            {/* Sugestões rápidas para PTT */}
            <div className="at-presets">
              <span className="at-presets-label">Sugestões</span>
              {['KeyV', 'KeyC', 'CapsLock', 'AltLeft', 'Space'].map(k => (
                <button
                  key={k}
                  type="button"
                  className={`at-chip${normalizePttKey(localPttKey) === k ? ' on' : ''}`}
                  onClick={() => handlePttKeyRecorded(k)}
                >
                  {pttKeyLabel(k)}
                </button>
              ))}
            </div>

            {/* Listener quando gravando PTT */}
            {isRecordingPtt && (
              <input
                type="text"
                autoFocus
                style={{ position: 'absolute', opacity: 0, pointerEvents: 'none' }}
                onKeyDown={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  if (e.key === 'Escape') {
                    setIsRecordingPtt(false)
                    return
                  }
                  if (!e.code) return
                  handlePttKeyRecorded(e.code)
                }}
              />
            )}
          </div>
        )}
      </div>

      {/* Atalhos globais */}
      <div className="at-section-head">
        <h3>Atalhos globais</h3>
        <span className="at-live">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
          Ativos mesmo em tela cheia
        </span>
      </div>

      <div className="at-list">
        <GlobalShortcutRecorder
          label="Mutar / Desmutar microfone"
          description="Alterna o microfone entre mudo e aberto em tempo real."
          value={localMuteKey}
          defaultValue="F8"
          actionKey="toggle-mute"
          popularPresets={['F8', 'Alt+M', 'Ctrl+Shift+M', 'Insert', 'Pause', 'PageDown']}
          accent="#ff6b52"
          icon={ICON_MIC}
          onChange={handleMuteKeyChange}
        />
        <GlobalShortcutRecorder
          label="Silenciar fone (Deafen)"
          description="Silencia o som de todos os membros do canal para foco no jogo."
          value={localDeafenKey}
          defaultValue="F9"
          actionKey="toggle-deafen"
          popularPresets={['F9', 'Alt+D', 'Ctrl+Shift+D', 'Delete', 'End', 'PageUp']}
          accent="#a78bfa"
          icon={ICON_HEAD}
          onChange={handleDeafenKeyChange}
        />
        <GlobalShortcutRecorder
          label="Filtro de ruído IA"
          description="Liga ou desliga a supressão de ruído por inteligência artificial."
          value={localAiDenoiseKey}
          defaultValue="F7"
          actionKey="toggle-ai-denoise"
          popularPresets={['F7', 'Alt+N', 'Ctrl+Shift+N', 'Home', 'ScrollLock']}
          accent="#6fe0d2"
          icon={ICON_SPARK}
          onChange={handleAiDenoiseKeyChange}
        />
      </div>
    </div>
  )
}
