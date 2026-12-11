import { useState, useEffect } from 'react'
import { ColoredWindowsIcon, ColoredTrayIcon } from '../../components/ColoredIcons'

export interface WindowsTabProps {}

export function WindowsTab(_props: WindowsTabProps) {
  const [autoStartEnabled, setAutoStartEnabled] = useState(false)
  const [openAsHidden, setOpenAsHidden] = useState(false)
  const [loadingAutoStart, setLoadingAutoStart] = useState(false)
  const [autoStartToast, setAutoStartToast] = useState<string | null>(null)

  // Na versão da Microsoft Store o Windows é quem liga e desliga o início automático
  const [managedByWindows, setManagedByWindows] = useState(false)

  useEffect(() => {
    async function loadAutoStart() {
      try {
        if (window.electronAPI?.getAutoStartSettings) {
          const res = await window.electronAPI.getAutoStartSettings()
          setAutoStartEnabled(Boolean(res?.openAtLogin))
          setManagedByWindows(Boolean(res?.managedByWindows))
        }
      } catch (err) {
        console.warn('Erro ao carregar autostart settings:', err)
      }
    }
    loadAutoStart()
  }, [])

  const handleToggleAutoStart = async (checked: boolean) => {
    setLoadingAutoStart(true)
    try {
      if (window.electronAPI?.setAutoStartSettings) {
        await window.electronAPI.setAutoStartSettings({
          openAtLogin: checked,
          openAsHidden: openAsHidden,
        })
        setAutoStartEnabled(checked)
        setAutoStartToast(
          checked
            ? 'Echo configurado para iniciar junto com o Windows!'
            : 'Inicialização automática com o Windows desativada.'
        )
        setTimeout(() => setAutoStartToast(null), 3500)
      }
    } catch (e) {
      console.error('Falha ao salvar inicialização:', e)
    } finally {
      setLoadingAutoStart(false)
    }
  }

  const handleToggleHidden = async (checked: boolean) => {
    setOpenAsHidden(checked)
    if (autoStartEnabled && window.electronAPI?.setAutoStartSettings) {
      try {
        await window.electronAPI.setAutoStartSettings({
          openAtLogin: true,
          openAsHidden: checked,
        })
      } catch (e) {
        console.error('Falha ao salvar hidden autostart:', e)
      }
    }
  }

  if (managedByWindows) {
    return (
      <div className="settings-container">
        <h2>Inicialização & Windows</h2>
        <p>Para o Echo abrir junto com o Windows, ligue ou desligue em Configurações do Windows &gt; Aplicativos &gt; Inicialização.</p>
      </div>
    )
  }

  return (
    <div className="settings-container wn-page">
      <h2>Inicialização & Windows</h2>
      <p className="wn-sub">Gerencie como o Echo é iniciado no Windows ao ligar o computador ou fazer login.</p>

      {autoStartToast && (
        <div className="wn-toast" role="status">
          <span>✓</span>
          <span>{autoStartToast}</span>
        </div>
      )}

      {/* Iniciar com o Windows */}
      <div className={`wn-card wn-coral${autoStartEnabled ? ' on' : ''}`}>
        <div className="wn-card-main">
          <span className="wn-card-ic"><ColoredWindowsIcon size={26} /></span>
          <div className="wn-card-txt">
            <div className="wn-card-title">
              <h3>Iniciar o Echo com o Windows</h3>
              <span className="wn-tag">NATIVO</span>
            </div>
            <p>
              Abre o Echo automaticamente toda vez que você liga o computador e inicia o Windows. Fique sempre conectado com seus amigos para chamadas e conversas sem precisar abrir o app manualmente.
            </p>
          </div>
          <label className="echo-switch wn-switch">
            <input
              type="checkbox"
              checked={autoStartEnabled}
              disabled={loadingAutoStart}
              onChange={(e) => handleToggleAutoStart(e.target.checked)}
              aria-label="Iniciar o Echo com o Windows"
            />
            <span className="echo-slider"></span>
          </label>
        </div>
        <div className="wn-card-foot">
          <span className="wn-pill">{autoStartEnabled ? 'Ativado' : 'Desativado'}</span>
        </div>
      </div>

      {/* Iniciar Minimizado na Bandeja */}
      <div className={`wn-card wn-lilac${autoStartEnabled ? ' on' : ' locked'}`}>
        <div className="wn-card-main">
          <span className="wn-card-ic"><ColoredTrayIcon size={26} /></span>
          <div className="wn-card-txt">
            <div className="wn-card-title">
              <h3>Iniciar minimizado na bandeja</h3>
            </div>
            <p>
              Ao ligar o Windows, o Echo inicia silenciosamente em segundo plano direto na bandeja do sistema, sem abrir uma janela grande na frente da sua tela.
            </p>
          </div>
          <label className="echo-switch wn-switch">
            <input
              type="checkbox"
              checked={openAsHidden}
              disabled={!autoStartEnabled}
              onChange={(e) => handleToggleHidden(e.target.checked)}
              aria-label="Iniciar minimizado na bandeja"
            />
            <span className="echo-slider"></span>
          </label>
        </div>
        {!autoStartEnabled && (
          <div className="wn-card-foot">
            <span className="wn-pill">Bloqueado</span>
            <span className="wn-hint">Ligue "Iniciar o Echo com o Windows" para liberar</span>
          </div>
        )}
      </div>
    </div>
  )
}
