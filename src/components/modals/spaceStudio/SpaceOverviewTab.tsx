import { memo, useState } from 'react'
import type { FormEvent } from 'react'
import type { Space, Channel } from '../../../types'
import {
  getServerGradient,
  getServerInitials,
  SERVER_BANNER_PRESETS
} from '../../../lib/formatters'
import { CameraIcon } from '../../icons'

export { SERVER_BANNER_PRESETS }

export interface SpaceOverviewTabProps {
  editingSpace: Space
  editingSpaceName: string
  setEditingSpaceName: (name: string) => void
  editingSpaceDescription: string
  setEditingSpaceDescription: (desc: string) => void
  editingSpaceIconUrl: string
  editingSpaceBannerUrl: string
  setEditingSpaceBannerUrl: (url: string) => void
  editingSpaceBannerTheme: string
  setEditingSpaceBannerTheme: (theme: string) => void
  editingSpaceWelcomeChannelId: string
  setEditingSpaceWelcomeChannelId: (id: string) => void
  uploadingSpaceIcon: boolean
  uploadingSpaceBanner: boolean
  handleSpaceIconUpload: (file: File) => void
  handleRemoveSpaceIcon: () => void
  handleSpaceBannerUpload: (file: File) => void
  handleRemoveSpaceBanner: () => void
  handleSaveSpaceSettings: (e?: FormEvent) => void
  spaceChannels: Record<string, Channel[]>
  mutedSpaces: Set<string>
  toggleMuteSpace: (spaceId: string) => void
}

export const SpaceOverviewTab = memo(function SpaceOverviewTab({
  editingSpace,
  editingSpaceName,
  setEditingSpaceName,
  editingSpaceDescription,
  setEditingSpaceDescription,
  editingSpaceIconUrl,
  editingSpaceBannerUrl,
  setEditingSpaceBannerUrl,
  editingSpaceBannerTheme,
  setEditingSpaceBannerTheme,
  editingSpaceWelcomeChannelId,
  setEditingSpaceWelcomeChannelId,
  uploadingSpaceIcon,
  uploadingSpaceBanner,
  handleSpaceIconUpload,
  handleRemoveSpaceIcon,
  handleSpaceBannerUpload,
  handleRemoveSpaceBanner,
  handleSaveSpaceSettings,
  spaceChannels,
  mutedSpaces,
  toggleMuteSpace
}: SpaceOverviewTabProps) {
  const activePreset = SERVER_BANNER_PRESETS.find(p => p.id === editingSpaceBannerTheme) || SERVER_BANNER_PRESETS[0]
  const textChannels = (spaceChannels[editingSpace.id] ?? []).filter(c => c.type === 'text')
  const channelCount = (spaceChannels[editingSpace.id] ?? []).length
  const welcome = textChannels.find(c => c.id === editingSpaceWelcomeChannelId)
  const muted = mutedSpaces.has(editingSpace.id)
  const [welcomeOpen, setWelcomeOpen] = useState(false)

  const pickFile = (id: string) => document.getElementById(id)?.click()

  return (
    <div className="est-facade">
      <input type="file" id="server-banner-file-input" hidden accept="image/*" onChange={(e) => {
        const file = e.target.files?.[0]
        if (file) handleSpaceBannerUpload(file)
        e.target.value = ''
      }} />
      <input type="file" id="server-icon-file-input" hidden accept="image/*" onChange={(e) => {
        const file = e.target.files?.[0]
        if (file) handleSpaceIconUpload(file)
        e.target.value = ''
      }} />

      <div className="est-stage">
        <form className="est-card" onSubmit={handleSaveSpaceSettings} aria-label="Fachada do espaço">
          <div className="est-cover" style={{ background: editingSpaceBannerUrl ? `url(${editingSpaceBannerUrl}) center/cover no-repeat` : activePreset.style }}>
            <div className="est-cover-actions">
              <button type="button" className="est-glass" onClick={() => pickFile('server-banner-file-input')} disabled={uploadingSpaceBanner}>
                {uploadingSpaceBanner ? 'Enviando...' : 'Trocar capa (foto ou GIF)'}
              </button>
              {editingSpaceBannerUrl && <button type="button" className="est-glass danger" onClick={handleRemoveSpaceBanner}>Remover</button>}
            </div>
            <div className="est-dots" role="group" aria-label="Cor da capa, usada quando não há foto">
              {SERVER_BANNER_PRESETS.map(preset => {
                const active = !editingSpaceBannerUrl && editingSpaceBannerTheme === preset.id
                return (
                  <button
                    key={preset.id}
                    type="button"
                    className={`est-dot ${active ? 'active' : ''}`}
                    style={{ background: preset.style }}
                    title={preset.name}
                    aria-label={preset.name}
                    aria-pressed={active}
                    onClick={() => { setEditingSpaceBannerTheme(preset.id); setEditingSpaceBannerUrl('') }}
                  />
                )
              })}
            </div>
          </div>

          <div className="est-card-body">
            <div className="est-photo-row">
              <button
                type="button"
                className="est-photo"
                style={{ background: editingSpaceIconUrl ? '#10131a' : getServerGradient(editingSpaceName || editingSpace.name) }}
                onClick={() => pickFile('server-icon-file-input')}
                aria-label="Mudar a foto do espaço"
                title="Clique para alterar a foto do espaço"
              >
                {editingSpaceIconUrl
                  ? <img src={editingSpaceIconUrl} alt="" />
                  : <span>{getServerInitials(editingSpaceName || editingSpace.name)}</span>}
                <span className="est-photo-hint"><CameraIcon style={{ width: 18, height: 18 }} />{uploadingSpaceIcon ? 'Enviando...' : 'Mudar foto'}</span>
              </button>
              {editingSpaceIconUrl && <button type="button" className="est-remove-photo" onClick={handleRemoveSpaceIcon}>Remover foto</button>}
            </div>

            <label className="est-edit name">
              <input value={editingSpaceName} onChange={(e) => setEditingSpaceName(e.target.value)} aria-label="Nome do Espaço" placeholder="Nome do espaço" required minLength={2} maxLength={80} />
              <small>{editingSpaceName.length}/80</small>
              <i aria-hidden="true">✎</i>
            </label>
            <label className="est-edit">
              <textarea value={editingSpaceDescription} onChange={(e) => setEditingSpaceDescription(e.target.value)} aria-label="Descrição do Espaço" placeholder="Conte o que é este espaço, o que vocês jogam ou as regras..." maxLength={280} rows={3} />
              <small>{editingSpaceDescription.length}/280</small>
              <i aria-hidden="true">✎</i>
            </label>

            <div className="est-card-foot">
              <span>{channelCount} {channelCount === 1 ? 'canal' : 'canais'}</span>
              <span className="est-sample" aria-hidden="true">Entrar</span>
            </div>
          </div>
        </form>

        <div className="est-notes">
          <div className="est-note sun">
            <h3>Quem chega</h3>
            <p>O sistema dá oi nesse canal quando alguém entra.</p>
            <div
              className="est-select"
              onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setWelcomeOpen(false) }}
              onKeyDown={(e) => { if (e.key === 'Escape' && welcomeOpen) { e.stopPropagation(); setWelcomeOpen(false) } }}
            >
              <button type="button" className="est-select-button" aria-haspopup="menu" aria-expanded={welcomeOpen} aria-label="Canal de boas-vindas" onClick={() => setWelcomeOpen(!welcomeOpen)}>
                <span>{welcome ? `# ${welcome.name}` : 'Nenhum canal'}</span>
                <span aria-hidden="true">▾</span>
              </button>
              {welcomeOpen && (
                <div className="est-select-list" role="menu">
                  {[{ id: '', name: '' }, ...textChannels].map(ch => (
                    <button
                      key={ch.id || 'none'}
                      type="button"
                      role="menuitemradio"
                      aria-checked={(editingSpaceWelcomeChannelId || '') === ch.id}
                      onClick={() => { setEditingSpaceWelcomeChannelId(ch.id); setWelcomeOpen(false) }}
                    >
                      {ch.id ? `# ${ch.name}` : 'Nenhum canal'}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="est-note violet">
            <div className="est-note-row">
              <h3>Silenciar</h3>
              <label className="est-switch">
                <input type="checkbox" checked={muted} onChange={() => toggleMuteSpace(editingSpace.id)} aria-label="Silenciar notificações" />
                <span aria-hidden="true" />
              </label>
            </div>
            <p>{muted ? 'Este espaço está mudo no seu app.' : 'Sem som de aviso deste espaço, só no seu app.'}</p>
          </div>
        </div>
      </div>
    </div>
  )
})
