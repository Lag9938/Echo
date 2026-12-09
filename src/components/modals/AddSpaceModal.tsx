import type { FormEvent } from 'react'
import { UsersIcon, SparklesIcon, LinkIcon } from '../icons'
import { HangingBat } from '../BatPoses'
import { WindowBand } from './WindowBand'

export function AddSpaceModal({
  isOpen,
  onClose,
  addSpaceModalTab,
  setAddSpaceModalTab,
  newSpace,
  setNewSpace,
  creating,
  createSpace,
  joinSpaceCode,
  setJoinSpaceCode,
  joining,
  joinSpace
}: {
  isOpen: boolean
  onClose: () => void
  addSpaceModalTab: 'options' | 'create' | 'join'
  setAddSpaceModalTab: (tab: 'options' | 'create' | 'join') => void
  newSpace: string
  setNewSpace: (val: string) => void
  creating: boolean
  createSpace: (e: FormEvent) => Promise<void> | void
  joinSpaceCode: string
  setJoinSpaceCode: (val: string) => void
  joining: boolean
  joinSpace: (e: FormEvent) => Promise<void> | void
}) {
  if (!isOpen) return null

  const heading = addSpaceModalTab === 'create'
    ? ['Criar seu espaço', 'Dê um nome; dá para mudar depois']
    : addSpaceModalTab === 'join'
      ? ['Entrar em um espaço', 'Cole o convite que um amigo mandou']
      : ['Adicionar um espaço', 'Onde você e a galera se reúnem']

  return (
    <div className="dj-overlay" onClick={onClose}>
      <div className="dj-window" onClick={(e) => e.stopPropagation()}>
        <WindowBand tone="sun" title={heading[0]} subtitle={heading[1]} mascot={<HangingBat />} hanging onClose={onClose} />
        <div className="dj-body">
          {addSpaceModalTab === 'options' && (
            <>
              <div className="dj-choices">
                <button type="button" className="dj-choice" onClick={() => setAddSpaceModalTab('create')}>
                  <SparklesIcon />
                  <strong>Criar o meu</strong>
                  <span>Um espaço novo para os amigos</span>
                </button>
                <button type="button" className="dj-choice violet" onClick={() => setAddSpaceModalTab('join')}>
                  <UsersIcon />
                  <strong>Entrar em um</strong>
                  <span>Com link ou código de convite</span>
                </button>
              </div>
              <button type="button" className="dj-btn ghost wide" onClick={onClose}>Cancelar</button>
            </>
          )}

          {addSpaceModalTab === 'create' && (
            <>
              <form
                className="dj-section"
                onSubmit={async (e) => {
                  e.preventDefault()
                  await createSpace(e)
                  onClose()
                }}
              >
                <label className="dj-field">
                  <input
                    value={newSpace}
                    onChange={(e) => setNewSpace(e.target.value)}
                    placeholder="Ex: Servidor dos Amigos"
                    aria-label="Nome do espaço"
                    required
                    minLength={2}
                    maxLength={80}
                    autoFocus
                  />
                </label>
                <button type="submit" className="dj-btn coral wide" disabled={creating}>
                  {creating ? 'Criando...' : 'Criar Espaço'}
                </button>
              </form>
              <button type="button" className="dj-btn ghost" onClick={() => setAddSpaceModalTab('options')}>← Voltar</button>
            </>
          )}

          {addSpaceModalTab === 'join' && (
            <>
              <form
                className="dj-section"
                onSubmit={async (e) => {
                  e.preventDefault()
                  await joinSpace(e)
                  onClose()
                }}
              >
                <label className="dj-field">
                  <LinkIcon style={{ width: '15px', height: '15px' }} />
                  <input
                    value={joinSpaceCode}
                    onChange={(e) => setJoinSpaceCode(e.target.value)}
                    placeholder="Cole o link de convite ou o código"
                    aria-label="Link de convite ou código"
                    required
                    autoFocus
                  />
                </label>
                <p className="dj-hint">Aceita links completos de convite (https://...), links echo:// ou o código do espaço.</p>
                <button type="submit" className="dj-btn coral wide" disabled={joining}>
                  {joining ? 'Entrando no Espaço...' : 'Entrar no Espaço'}
                </button>
              </form>
              <button type="button" className="dj-btn ghost" onClick={() => setAddSpaceModalTab('options')}>← Voltar</button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
