import React, { useEffect } from 'react'
import {
  UserPlusIcon,
  LinkIcon,
  CopyIcon,
  UsersIcon,
  SearchIcon
} from '../icons'
import { PairBats } from '../BatPoses'
import { WindowBand } from './WindowBand'

export interface AddFriendModalProps {
  onClose: () => void
  profileDisplayName: string
  copyFriendLink: () => void
  friendSearchQuery: string
  setFriendSearchQuery: (val: string) => void
  sendFriendRequest: (event: React.FormEvent) => void
  friendSearchNotice: string
  suggestedMembers: Array<{
    user: {
      id: string
      display_name: string
      avatar_url?: string
    }
  }>
}

/**
 * Janela de "Adicionar amigo": no mesmo formato da janela de convidar amigos para um espaço
 * (abre sobre a tela, em vez de ocupar a aba inteira). Tem o link de amigo, o pedido por nome
 * e as sugestões de jogadores dos espaços da pessoa.
 */
export function AddFriendModal({
  onClose,
  profileDisplayName,
  copyFriendLink,
  friendSearchQuery,
  setFriendSearchQuery,
  sendFriendRequest,
  friendSearchNotice,
  suggestedMembers
}: AddFriendModalProps) {
  // Esc fecha, como nas outras janelas
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const success = friendSearchNotice.includes('sucesso')

  return (
    <div className="dj-overlay top" onClick={onClose}>
      <div
        className="dj-window"
        role="dialog"
        aria-modal="true"
        aria-label="Adicionar amigo"
        onClick={e => e.stopPropagation()}
      >
        <WindowBand tone="violet" title="Adicionar amigo" subtitle="Pelo nome ou pelo seu link" mascot={<PairBats />} onClose={onClose} />
        <div className="dj-body">
          <span className="dj-label">Nome de exibição</span>
          <form className="dj-row" onSubmit={sendFriendRequest}>
            <label className="dj-field">
              <SearchIcon style={{ width: '15px', height: '15px' }} />
              <input
                value={friendSearchQuery}
                onChange={e => setFriendSearchQuery(e.target.value)}
                placeholder="Ex: Lag9938"
                aria-label="Nome de exibição do amigo"
                required
                minLength={2}
                autoFocus
              />
            </label>
            <button type="submit" className="dj-btn coral">
              <UserPlusIcon style={{ width: '15px', height: '15px' }} />
              <span>Enviar pedido</span>
            </button>
          </form>
          {friendSearchNotice && (
            <div className={`dj-notice ${success ? 'success' : 'error'}`} role="status">{friendSearchNotice}</div>
          )}

          <span className="dj-label">Seu link de amigo</span>
          <div className="dj-row">
            <label className="dj-field">
              <LinkIcon style={{ width: '15px', height: '15px' }} />
              <input readOnly aria-label="Seu link de amigo" value={`echo.lobby/add/@${profileDisplayName || 'gamer'}`} onClick={e => (e.target as HTMLInputElement).select()} />
            </label>
            <button type="button" className="dj-btn paper" onClick={copyFriendLink}>
              <CopyIcon style={{ width: '15px', height: '15px' }} />
              <span>Copiar link</span>
            </button>
          </div>
          <p className="dj-hint">Quem abrir o link adiciona você com 1 clique.</p>

          {suggestedMembers.length > 0 && (
            <>
              <span className="dj-label">
                <UsersIcon style={{ width: '13px', height: '13px' }} /> Sugestões dos seus espaços
              </span>
              {suggestedMembers.map(m => (
                <div key={m.user.id} className="dj-person">
                  <span className="dj-avatar">
                    {m.user.avatar_url ? (
                      <img src={m.user.avatar_url} alt={m.user.display_name} />
                    ) : (
                      m.user.display_name.slice(0, 1).toUpperCase()
                    )}
                  </span>
                  <strong>{m.user.display_name}</strong>
                  <button
                    type="button"
                    className="dj-btn small"
                    onClick={() => setFriendSearchQuery(m.user.display_name)}
                    title="Preencher o nome acima"
                  >
                    + Adicionar
                  </button>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
