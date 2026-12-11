import { useState } from 'react'
import { CheckIcon, EchoLogo } from '../icons'

export interface UpdateBannerProps {
  updateStatus: 'idle' | 'downloading' | 'ready' | string
  updateVersion: string
  updateProgress?: number
  onRestart: () => void
}

export function UpdateBanner({ updateStatus, updateVersion, onRestart }: UpdateBannerProps) {
  const [isApplying, setIsApplying] = useState(false)

  // O download é silencioso: a pessoa só vê algo quando a versão está pronta (ou na janelinha ao abrir o app)
  if (updateStatus !== 'ready' && !isApplying) return null

  const handleRestart = () => {
    setIsApplying(true)
    onRestart()
  }

  return (
    <>
      {!isApplying && (
        <div className="update-banner is-ready" role="status" aria-live="polite">
          <div className="update-banner-icon" aria-hidden="true">
            <CheckIcon style={{ width: 16, height: 16 }} />
          </div>
          <div className="update-banner-body">
            <div className="update-banner-line">
              <strong>Nova versão {updateVersion} pronta</strong>
            </div>
            <span className="update-banner-sub">Reinicie o Echo para usar as novidades.</span>
          </div>
          <button className="update-restart-btn" onClick={handleRestart}>
            Reiniciar para atualizar
          </button>
        </div>
      )}

      {isApplying && (
        <div className="update-applying-overlay">
          <div className="update-applying-modal">
            <div className="update-applying-orbit" aria-hidden="true">
              <span className="update-applying-ring" />
              <span className="update-applying-ring is-outer" />
              <EchoLogo size={44} />
            </div>
            <h3>Atualizando o Echo</h3>
            <p>Aplicando a versão {updateVersion} em segundo plano…</p>
            <div className="update-applying-track" aria-hidden="true">
              <span className="update-applying-bar" />
            </div>
            <span className="update-applying-note">O aplicativo reinicia sozinho em instantes.</span>
          </div>
        </div>
      )}
    </>
  )
}
