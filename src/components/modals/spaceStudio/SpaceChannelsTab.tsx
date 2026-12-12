import { memo } from 'react'
import type { CSSProperties } from 'react'
import type { Space, Channel, ServerRole } from '../../../types'
import {
  ArrowDownIcon,
  ArrowUpIcon,
  HashtagIcon,
  MegaphoneIcon,
  PlusIcon,
  SettingsIcon,
  TrashIcon,
  VolumeIcon
} from '../../icons'
import { Switch } from './Switch'
import { inkOn } from './tone'

const SLOWMODE: Array<[number, string]> = [[0, 'Desligado'], [5, '5s'], [10, '10s'], [15, '15s'], [30, '30s'], [60, '1 min'], [120, '2 min'], [300, '5 min']]
const USER_LIMIT: Array<[number, string]> = [[0, 'Sem limite'], [2, '2 · duplas'], [4, '4 · squad'], [8, '8'], [10, '10'], [25, '25']]

export interface SpaceChannelsTabProps {
  editingSpace: Space
  spaceChannels: Record<string, Channel[]>
  serverRoles: ServerRole[]
  editingChannelSettingsId: string | null
  setEditingChannelSettingsId: (id: string | null) => void
  setShowNewChannel: (spaceId: string | null) => void
  setNewChannelCategory: (cat: string) => void
  setNewChannelName: (name: string) => void
  setNewChannelTopic: (topic: string) => void
  setNewChannelIsWelcome?: (isWelcome: boolean) => void
  welcomeChannelId?: string | null
  onToggleWelcomeChannel?: (channelId: string, enabled: boolean) => void
  moveChannel: (channelId: string, direction: 'up' | 'down') => void
  deleteChannel: (channelId: string) => void
  renameChannel: (channelId: string, newName: string) => void
  updateChannelSettings: (channelId: string, updates: Partial<Channel>) => void
}

export const SpaceChannelsTab = memo(function SpaceChannelsTab({
  editingSpace,
  spaceChannels,
  serverRoles,
  editingChannelSettingsId,
  setEditingChannelSettingsId,
  setShowNewChannel,
  setNewChannelCategory,
  setNewChannelName,
  setNewChannelTopic,
  setNewChannelIsWelcome,
  welcomeChannelId,
  onToggleWelcomeChannel,
  moveChannel,
  deleteChannel,
  renameChannel,
  updateChannelSettings
}: SpaceChannelsTabProps) {
  // Liberar o @everyone num canal privado equivaleria a torná-lo público
  const accessRoles = serverRoles.filter(r => !r.isEveryone)
  return (
    <div className="ea">
      <div className="ea-head">
        <div>
          <h2>Canais</h2>
          <p>Crie, ordene e ajuste os canais de texto e de voz.</p>
        </div>
        <button
          type="button"
          className="ea-btn coral"
          onClick={() => {
            setNewChannelName('')
            setNewChannelCategory('')
            setNewChannelTopic('')
            setNewChannelIsWelcome?.(false)
            setShowNewChannel(editingSpace.id)
          }}
        >
          <PlusIcon style={{ width: 15, height: 15 }} />
          <span>Criar canal</span>
        </button>
      </div>

      <div className="ea-channels">
        {(spaceChannels[editingSpace.id] ?? []).map((ch, idx) => {
          const isOpen = editingChannelSettingsId === ch.id
          const total = (spaceChannels[editingSpace.id] ?? []).length
          const tone = ch.is_announcement ? '#ff6b52' : ch.type === 'text' ? '#ffd166' : '#a78bfa'
          return (
            <div key={ch.id} className={`ea-channel ${isOpen ? 'open' : ''}`}>
              <div className="ea-channel-row">
                <span className="ea-channel-icon" style={{ background: tone }}>
                  {ch.is_announcement ? <MegaphoneIcon /> : ch.type === 'text' ? <HashtagIcon /> : <VolumeIcon />}
                </span>
                <strong>{ch.name}</strong>
                {ch.category && <span className="ea-tag">{ch.category}</span>}
                {ch.name === 'Geral' && <span className="ea-tag green">Padrão</span>}
                {welcomeChannelId === ch.id && <span className="ea-tag teal">👋 Boas-vindas</span>}
                {ch.is_announcement && <span className="ea-tag coral">📢 Anúncios</span>}
                {ch.is_private && <span className="ea-tag pink">🔒 Privado</span>}
                {ch.slowmode_seconds ? <span className="ea-tag teal">⏱ {ch.slowmode_seconds}s</span> : null}
                {ch.type === 'voice' && ch.user_limit ? <span className="ea-tag blue">👥 Máx: {ch.user_limit}</span> : null}
                <span className="ea-grow" />
                <button type="button" className="ea-icon-btn" onClick={() => moveChannel(ch.id, 'up')} disabled={idx === 0} title="Mover para cima">
                  <ArrowUpIcon style={{ width: 13, height: 13 }} />
                </button>
                <button type="button" className="ea-icon-btn" onClick={() => moveChannel(ch.id, 'down')} disabled={idx === total - 1} title="Mover para baixo">
                  <ArrowDownIcon style={{ width: 13, height: 13 }} />
                </button>
                <button type="button" className={`ea-icon-btn ${isOpen ? 'active' : ''}`} onClick={() => setEditingChannelSettingsId(isOpen ? null : ch.id)} title="Configurações do canal" aria-expanded={isOpen}>
                  <SettingsIcon style={{ width: 13, height: 13 }} />
                </button>
                {ch.name !== 'Geral' && (
                  <button type="button" className="ea-icon-btn danger" onClick={() => deleteChannel(ch.id)} title="Excluir Canal">
                    <TrashIcon style={{ width: 13, height: 13 }} />
                  </button>
                )}
              </div>

              {isOpen && (
                <div className="ea-channel-settings">
                  <label className="ea-field">
                    <span className="ea-cap">Nome do canal</span>
                    <input
                      type="text"
                      defaultValue={ch.name}
                      onBlur={(e) => {
                        if (e.target.value.trim() && e.target.value.trim() !== ch.name) renameChannel(ch.id, e.target.value.trim())
                      }}
                      onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }}
                      placeholder="Nome do canal"
                    />
                  </label>
                  <label className="ea-field">
                    <span className="ea-cap">Categoria</span>
                    <input
                      type="text"
                      defaultValue={ch.category || ''}
                      onBlur={(e) => updateChannelSettings(ch.id, { category: e.target.value.trim() })}
                      onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }}
                      placeholder="Ex: Geral, Jogos, Call"
                    />
                  </label>

                  {ch.type === 'text' && (
                    <>
                      <label className="ea-field wide">
                        <span className="ea-cap">Tópico / descrição</span>
                        <input
                          type="text"
                          defaultValue={ch.topic || ''}
                          onBlur={(e) => updateChannelSettings(ch.id, { topic: e.target.value.trim() })}
                          onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }}
                          placeholder="Regras ou propósito deste canal..."
                        />
                      </label>
                      <div className="ea-field wide">
                        <span className="ea-cap">Modo lento</span>
                        <div className="ea-chips" role="group" aria-label="Modo lento">
                          {SLOWMODE.map(([value, text]) => (
                            <button key={value} type="button" aria-pressed={(ch.slowmode_seconds || 0) === value} onClick={() => updateChannelSettings(ch.id, { slowmode_seconds: value })}>{text}</button>
                          ))}
                        </div>
                      </div>
                      <div className="ea-option">
                        <div>
                          <strong>📢 Somente leitura</strong>
                          <span>Canal de anúncios</span>
                        </div>
                        <Switch checked={!!ch.is_announcement} label="Somente leitura (anúncios)" onChange={v => updateChannelSettings(ch.id, { is_announcement: v })} />
                      </div>
                      {onToggleWelcomeChannel && (
                        <div className="ea-option">
                          <div>
                            <strong>👋 Canal de boas-vindas</strong>
                            <span>Anuncia neste canal quando novos membros entrarem no espaço</span>
                          </div>
                          <Switch
                            checked={welcomeChannelId === ch.id}
                            label="Canal de boas-vindas"
                            onChange={v => onToggleWelcomeChannel(ch.id, v)}
                          />
                        </div>
                      )}
                    </>
                  )}

                  {ch.type === 'voice' && (
                    <div className="ea-field wide">
                      <span className="ea-cap">Limite de pessoas</span>
                      <div className="ea-chips" role="group" aria-label="Limite de pessoas">
                        {USER_LIMIT.map(([value, text]) => (
                          <button key={value} type="button" aria-pressed={(ch.user_limit || 0) === value} onClick={() => updateChannelSettings(ch.id, { user_limit: value })}>{text}</button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="ea-option">
                    <div>
                      <strong>🔒 Canal privado</strong>
                      <span>Só os cargos escolhidos, administradores e o dono veem e acessam</span>
                    </div>
                    <Switch checked={!!ch.is_private} label="Canal privado" onChange={v => updateChannelSettings(ch.id, { is_private: v })} />
                  </div>

                  {ch.is_private && (
                    <div className="ea-field wide">
                      <span className="ea-cap">Quem entra</span>
                      {accessRoles.length === 0 ? (
                        <p className="ea-hint">Nenhum cargo criado neste espaço. Crie cargos na seção Cargos.</p>
                      ) : (
                        <div className="ea-chips">
                          {accessRoles.map(role => {
                            const allowed = (ch.allowed_role_ids || []).includes(role.id)
                            const tone = role.color || '#9aa8b6'
                            return (
                              <button
                                key={role.id}
                                type="button"
                                className="role"
                                style={{ '--ea-tone': tone, '--ea-ink': inkOn(tone) } as CSSProperties}
                                aria-pressed={allowed}
                                onClick={() => {
                                  const current = ch.allowed_role_ids || []
                                  updateChannelSettings(ch.id, { allowed_role_ids: allowed ? current.filter(id => id !== role.id) : [...current, role.id] })
                                }}
                              >
                                {allowed ? '✓' : '+'} {role.name}
                              </button>
                            )
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
})
