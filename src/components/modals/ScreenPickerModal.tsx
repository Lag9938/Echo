import { useEffect, useState } from 'react'
import { WindowBand } from './WindowBand'
import {
  ColoredRefreshIcon,
  ColoredWindowsIcon,
  ColoredMonitorIcon,
  ColoredGamepadIcon
} from '../ColoredIcons'

export interface ScreenSource {
  id: string
  name: string
  type?: string
  thumbnail?: string
  appIcon?: string
  isGame?: boolean
  isMinimized?: boolean
}

export function ScreenPickerModal({
  isOpen,
  onClose,
  screenSources,
  setScreenSources,
  screenPickerTab,
  setScreenPickerTab,
  selectedPickerSourceId,
  setSelectedPickerSourceId,
  selectScreenSource,
  screenQuality,
  setScreenQuality,
  screenFps,
  setScreenFps,
  isPremiumUser: _isPremiumUser = false,
  onOpenSubscription: _onOpenSubscription
}: {
  isOpen: boolean
  onClose: () => void
  screenSources: ScreenSource[]
  setScreenSources: (sources: ScreenSource[]) => void
  screenPickerTab: 'windows' | 'screens'
  setScreenPickerTab: (tab: 'windows' | 'screens') => void
  selectedPickerSourceId: string | null
  setSelectedPickerSourceId: (id: string | null) => void
  selectScreenSource: (sourceId: string) => void
  screenQuality: '720p' | '1080p' | 'native'
  setScreenQuality: (q: '720p' | '1080p' | 'native') => void
  screenFps: number
  setScreenFps: (fps: 15 | 30 | 60) => void
  isPremiumUser?: boolean
  onOpenSubscription?: () => void
}) {
  const selectedSource = screenSources.find(s => s.id === selectedPickerSourceId)
  const isScreenTab = screenPickerTab === 'screens' || selectedSource?.type === 'screen' || Boolean(selectedPickerSourceId?.startsWith('screen:'))
  const isGame = Boolean(selectedSource?.isGame || (selectedSource?.name || '').toLowerCase().includes('(jogo)'))
  const is60Allowed = isScreenTab || isGame

  useEffect(() => {
    if (isOpen && !is60Allowed && screenFps === 60) {
      setScreenFps(30)
    }
  }, [isOpen, is60Allowed, screenFps, setScreenFps])

  // Modo de captura (só no app de desktop): gravado pelo Electron e aplicado na próxima abertura
  const [captureMode, setCaptureMode] = useState<{ mode: 'fast' | 'compat'; active: 'fast' | 'compat' } | null>(null)
  useEffect(() => {
    if (!isOpen) return
    let cancelled = false
    window.electronAPI?.getCaptureMode?.().then((state) => { if (!cancelled && state) setCaptureMode(state) }).catch(() => {})
    return () => { cancelled = true }
  }, [isOpen])
  const changeCaptureMode = (mode: 'fast' | 'compat') => {
    window.electronAPI?.setCaptureMode?.(mode).then((state) => { if (state) setCaptureMode(state) }).catch(() => {})
  }

  if (!isOpen) return null

  const isWindowSource = (s: ScreenSource) => s.type === 'window' || s.id.startsWith('window:')
  const isScreenSource = (s: ScreenSource) => s.type === 'screen' || s.id.startsWith('screen:')
  const windows = screenSources.filter(isWindowSource)
  const screens = screenSources.filter(isScreenSource)
  const visible = screenPickerTab === 'windows' ? windows : screens
  const openTab = (tab: 'windows' | 'screens') => {
    setScreenPickerTab(tab)
    const first = (tab === 'windows' ? windows : screens)[0]
    if (first) setSelectedPickerSourceId(first.id)
  }

  return (
    <div className="dj-overlay" onClick={onClose}>
      <div className="dj-window dj-picker" onClick={e => e.stopPropagation()}>
        <WindowBand title="Transmitir jogo ou tela" subtitle="Com som estéreo para a galera" onClose={onClose} />
        <div className="dj-body">
          <div className="dj-chips">
            <button type="button" className={`dj-chip tab ${screenPickerTab === 'windows' ? 'active' : ''}`} onClick={() => openTab('windows')}>
              Janelas de jogos e apps · {windows.length}
            </button>
            <button type="button" className={`dj-chip tab ${screenPickerTab === 'screens' ? 'active' : ''}`} onClick={() => openTab('screens')}>
              Telas inteiras · {screens.length}
            </button>
            <span className="dj-spacer" />
            <button
              type="button"
              className="dj-chip"
              onClick={async () => {
                if ((window as any).electronAPI) {
                  const raw = await (window as any).electronAPI.getSources()
                  const seenNames = new Set<string>()
                  const sources: ScreenSource[] = []
                  for (const s of (raw || [])) {
                    if (s.type === 'screen' || (s.id && s.id.startsWith('screen:'))) {
                      sources.push(s)
                      continue
                    }
                    const cleanKey = (s.name || '').toLowerCase().replace(/\s*\(jogo\)\s*/i, '').trim()
                    if (!cleanKey || seenNames.has(cleanKey)) continue
                    seenNames.add(cleanKey)
                    sources.push(s)
                  }
                  setScreenSources(sources)
                }
              }}
              title="Atualizar lista de janelas e jogos"
            >
              <ColoredRefreshIcon size={14} /> Atualizar
            </button>
          </div>

          {screenPickerTab === 'windows' && (
            <p className="dj-hint">
              💡 <strong>Não achou o jogo?</strong> Jogos em tela cheia exclusiva (PES, eFootball, CS2…) precisam ir pela aba <strong>Telas inteiras</strong>, ou use o <em>modo janela sem bordas</em> nas opções do jogo.
            </p>
          )}

          <div className="dj-sources">
            {visible.map(source => {
              const isSelected = selectedPickerSourceId === source.id
              return (
                <button
                  key={source.id}
                  type="button"
                  className={`dj-source ${isSelected ? 'selected' : ''}`}
                  aria-pressed={isSelected}
                  onClick={() => {
                    setSelectedPickerSourceId(source.id)
                    const isThisGame = Boolean(source.isGame || (source.name || '').toLowerCase().includes('(jogo)'))
                    const isThisScreen = screenPickerTab === 'screens' || isScreenSource(source)
                    if (!isThisGame && !isThisScreen && screenFps === 60) {
                      setScreenFps(30)
                    }
                  }}
                  onDoubleClick={() => selectScreenSource(source.id)}
                >
                  <span className="dj-thumb">
                    {source.thumbnail ? (
                      <img src={source.thumbnail} alt={source.name} className="shot" />
                    ) : source.appIcon ? (
                      <img src={source.appIcon} alt="" className="icon" />
                    ) : screenPickerTab === 'screens' ? (
                      <ColoredMonitorIcon size={32} />
                    ) : source.isGame ? (
                      <ColoredGamepadIcon size={32} />
                    ) : (
                      <ColoredWindowsIcon size={32} />
                    )}
                    {source.isGame ? (
                      <span className="dj-tag">JOGO DETECTADO</span>
                    ) : source.isMinimized ? (
                      <span className="dj-tag minimized">MINIMIZADA</span>
                    ) : null}
                    {isSelected && <span className="dj-tag picked">✓ Selecionado</span>}
                  </span>
                  <span className="dj-source-name">
                    {source.appIcon && <img src={source.appIcon} alt="" />}
                    <span title={source.name}>{source.name}</span>
                  </span>
                </button>
              )
            })}
            {visible.length === 0 && (
              <div className="dj-empty">
                Nenhuma {screenPickerTab === 'windows' ? 'janela aberta' : 'tela'} encontrada no momento.
              </div>
            )}
          </div>

          <div className="dj-quality">
            <div>
              <span className="dj-label">Resolução</span>
              <div className="dj-chips">
                {(['720p', '1080p', 'native'] as const).map(q => (
                  <button key={q} type="button" className={`dj-chip ${screenQuality === q ? 'active' : ''}`} aria-pressed={screenQuality === q} onClick={() => setScreenQuality(q)}>
                    {q === '720p' ? '720p HD' : q === '1080p' ? '1080p Full HD' : 'Fonte (nativa)'}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <span className="dj-label">Quadros por segundo</span>
              <div className="dj-chips">
                {([15, 30, 60] as const).map(f => {
                  const isLocked = f === 60 && !is60Allowed
                  return (
                    <button
                      key={f}
                      type="button"
                      disabled={isLocked}
                      className={`dj-chip ${screenFps === f ? 'active' : ''}`}
                      aria-pressed={screenFps === f}
                      onClick={() => { if (!isLocked) setScreenFps(f) }}
                      title={isLocked ? '60 FPS liberado apenas para jogos e telas inteiras (economiza recursos em navegadores e planilhas)' : undefined}
                    >
                      {f} FPS
                    </button>
                  )
                })}
              </div>
              {!is60Allowed && <span className="dj-hint">🔒 60 FPS só para jogos e telas inteiras</span>}
            </div>
          </div>

          {captureMode && (
            <label className="dj-check" title="Mantém os quadros capturados na placa de vídeo. Desligue só se a transmissão sair preta ou com defeito.">
              <input
                type="checkbox"
                checked={captureMode.mode === 'fast'}
                onChange={(e) => changeCaptureMode(e.target.checked ? 'fast' : 'compat')}
              />
              <span>Captura acelerada (mais quadros com jogo aberto)</span>
              {captureMode.mode !== captureMode.active && <em>Vale depois de fechar e abrir o Echo</em>}
            </label>
          )}

          <div className="dj-row">
            <span className="dj-spacer" />
            <button type="button" className="dj-btn ghost" onClick={onClose}>Cancelar</button>
            <button
              type="button"
              className="dj-btn coral"
              disabled={!selectedPickerSourceId && screenSources.length === 0}
              onClick={() => {
                const targetId = selectedPickerSourceId || (screenSources[0]?.id)
                if (targetId) selectScreenSource(targetId)
              }}
            >
              Iniciar transmissão
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
