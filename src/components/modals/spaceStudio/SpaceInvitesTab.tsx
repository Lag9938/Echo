import { memo, useState } from 'react'
import type { Space } from '../../../types'
import { copyToClipboard } from '../../../lib/clipboard'
import { supabase } from '../../../lib/supabase'
import { revokeAllSpaceInvites } from '../../../lib/spaceInvites'
import { useSpaceInviteLink } from '../../../hooks/useSpaceInviteLink'
import {
  CopyIcon,
  LinkIcon
} from '../../icons'

export interface SpaceInvitesTabProps {
  editingSpace: Space
  showToast: (title: string, message: string, type?: any) => void
}

export const SpaceInvitesTab = memo(function SpaceInvitesTab({
  editingSpace,
  showToast
}: SpaceInvitesTabProps) {
  const { code, url, loading, error, reload } = useSpaceInviteLink(editingSpace.id)
  const [confirmRevoke, setConfirmRevoke] = useState(false)
  const [revoking, setRevoking] = useState(false)

  const fieldValue = loading ? 'Gerando link de convite...' : (url || error || 'Não foi possível gerar o link de convite.')

  const handleRevokeAll = async () => {
    if (!supabase) return
    setRevoking(true)
    try {
      const count = await revokeAllSpaceInvites(supabase, editingSpace.id)
      showToast(
        'Links revogados',
        count > 0
          ? `${count} ${count === 1 ? 'link de convite foi revogado' : 'links de convite foram revogados'}. Um novo link foi gerado.`
          : 'Não havia links ativos. Um novo link foi gerado.',
        'info'
      )
      reload()
    } catch (err: any) {
      showToast('Erro ao revogar', err?.message || 'Não foi possível revogar os links.', 'info')
    } finally {
      setRevoking(false)
      setConfirmRevoke(false)
    }
  }

  const inviteMsg = `Entre no meu espaço "${editingSpace.name}" no Echo!\nLink Direto: ${url}\nCódigo de convite: ${code}`

  return (
    <div className="ea">
      <div className="ea-head">
        <div>
          <h2>Convites</h2>
          <p>Chame a turma com um clique.</p>
        </div>
      </div>

      <div className="ea-ticket">
        <span className="ea-cap">Ingresso · link de convite</span>
        <div>
          <input type="text" value={fieldValue} readOnly aria-label="Link de convite" />
          <button
            type="button"
            className="ea-btn ink"
            disabled={!url}
            onClick={() => {
              if (!url) return
              copyToClipboard(url)
              showToast("Link Copiado!", "Link de convite do espaço copiado com sucesso.", "info")
            }}
          >
            <LinkIcon style={{ width: 14, height: 14 }} />
            Copiar link
          </button>
        </div>
        <small>Só entra quem recebe o link.</small>
      </div>

      <div className="ea-invite-row">
        <div className="ea-message">
          <span className="ea-cap">Mensagem pronta</span>
          <p>{url ? inviteMsg : fieldValue}</p>
          <button
            type="button"
            className="ea-btn strong"
            disabled={!url}
            onClick={() => {
              if (!url) return
              copyToClipboard(inviteMsg)
              showToast("Mensagem Copiada!", "Texto de convite com link e código copiado para a área de transferência.", "info")
            }}
          >
            <CopyIcon style={{ width: 14, height: 14 }} />
            <span>Copiar mensagem de convite pronta</span>
          </button>
        </div>
        <div className="ea-note sun">
          <h3>Como funciona</h3>
          <p>A pessoa clica no link e entra. Se preferir, cola o link ou o código em <strong>“Entrar em um Espaço”</strong>, no menu de cima do Echo.</p>
        </div>
      </div>

      <div className={`ea-security ${confirmRevoke ? 'confirming' : ''}`}>
        <div>
          <strong>O link foi parar em mãos erradas?</strong>
          <span>Revogue todos: os links atuais param de funcionar e um novo é gerado.</span>
        </div>
        {confirmRevoke ? (
          <>
            <button type="button" className="ea-btn red" disabled={revoking} onClick={handleRevokeAll}>
              {revoking ? 'Revogando...' : 'Sim, revogar todos os links'}
            </button>
            <button type="button" className="ea-btn" disabled={revoking} onClick={() => setConfirmRevoke(false)}>Cancelar</button>
          </>
        ) : (
          <button type="button" className="ea-btn" onClick={() => setConfirmRevoke(true)}>Revogar todos os links de convite</button>
        )}
      </div>
    </div>
  )
})
