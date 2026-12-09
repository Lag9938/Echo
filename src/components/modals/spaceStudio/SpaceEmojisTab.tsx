import { memo } from 'react'
import type { ServerEmoji } from '../../../types'
import { SmileIcon, TrashIcon } from '../../icons'

export interface SpaceEmojisTabProps {
  newEmojiName: string
  setNewEmojiName: (name: string) => void
  handleCreateEmoji: (file: File, name: string) => void
  handleDeleteEmoji: (emojiId: string) => void
  uploadingEmoji: boolean
  showToast: (title: string, message: string, type?: any) => void
  serverEmojis: ServerEmoji[]
}

export const SpaceEmojisTab = memo(function SpaceEmojisTab({
  newEmojiName,
  setNewEmojiName,
  handleCreateEmoji,
  handleDeleteEmoji,
  uploadingEmoji,
  showToast,
  serverEmojis
}: SpaceEmojisTabProps) {
  const pickFile = () => {
    if (!newEmojiName.trim()) {
      showToast("Nome do Emoji", "Digite um nome para o emoji antes de escolher o arquivo.", "info")
      return
    }
    document.getElementById('server-emoji-file-input')?.click()
  }

  return (
    <div className="ea">
      <div className="ea-head">
        <div>
          <h2>Emojis e figurinhas</h2>
          <p>Imagens ou <strong>GIFs animados</strong> com código :nome: para usar no chat deste espaço.</p>
        </div>
        <span className="ea-count">{serverEmojis.length} no espaço</span>
      </div>

      <div className="ea-upload">
        <button type="button" className="ea-upload-drop" onClick={pickFile} disabled={uploadingEmoji} aria-label="Escolher arquivo do emoji">+</button>
        <div>
          <h3>Colar um emoji novo</h3>
          <div className="ea-upload-row">
            <input
              type="text"
              value={newEmojiName}
              onChange={(e) => setNewEmojiName(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
              placeholder="Nome do emoji (ex: pepe, hype, gg)"
              aria-label="Nome do emoji"
              maxLength={32}
            />
            <input
              type="file"
              id="server-emoji-file-input"
              hidden
              accept="image/*"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) handleCreateEmoji(f, newEmojiName.trim() ? newEmojiName : f.name.split('.')[0].toLowerCase().replace(/[^a-z0-9_]/g, '_'))
                e.target.value = ''
              }}
            />
            <button type="button" className="ea-btn coral" disabled={uploadingEmoji} onClick={pickFile}>
              <SmileIcon />
              <span>{uploadingEmoji ? 'Enviando...' : 'Carregar imagem / GIF'}</span>
            </button>
          </div>
          <small>.png, .gif, .jpg ou .webp · ideal 128×128 com fundo transparente</small>
        </div>
      </div>

      <div className="ea-stickers">
        {serverEmojis.map(emoji => (
          <div key={emoji.id} className="ea-sticker">
            <img src={emoji.url} alt={emoji.name} />
            <strong>:{emoji.name}:</strong>
            <small>{new Date(emoji.created_at).toLocaleDateString('pt-BR')}</small>
            <button type="button" onClick={() => handleDeleteEmoji(emoji.id)} title="Excluir Emoji">
              <TrashIcon style={{ width: 12, height: 12 }} />
            </button>
          </div>
        ))}
      </div>
      {serverEmojis.length === 0 && <p className="ea-empty">Nenhum emoji personalizado cadastrado ainda.</p>}
    </div>
  )
})
