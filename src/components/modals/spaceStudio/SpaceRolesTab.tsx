import { memo, useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import type { User } from '@supabase/supabase-js'
import type { RolePermissions, ServerRole, Space } from '../../../types'
import { ROLE_COLOR_PRESETS } from '../../../lib/formatters'
import {
  PERMISSION_CATEGORIES,
  sanitizePermissions,
  type EffectivePermissions,
  type PermissionKey
} from '../../../lib/permissions'
import {
  ArrowDownIcon,
  ArrowUpIcon,
  LockIcon,
  PaletteIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
  XIcon
} from '../../icons'
import { Switch } from './Switch'
import { inkOn } from './tone'

export interface SpaceRolesTabProps {
  editingSpace: Space
  user: User
  serverRoles: ServerRole[]
  memberRoleMap: Record<string, string[]>
  editingSpaceMembers: any[]
  selectedRoleId: string | null
  setSelectedRoleId: (id: string | null) => void
  handleCreateRole: () => Promise<ServerRole | null>
  handleUpdateRole: (roleId: string, updates: Partial<ServerRole>) => Promise<boolean>
  handleDeleteRole: (roleId: string) => Promise<boolean>
  moveRole: (roleId: string, direction: 'up' | 'down') => void
  myPermissions: EffectivePermissions
  canManageRole: (role: ServerRole) => boolean
  canManageMember: (memberUserId: string) => boolean
  toggleMemberRole: (memberUserId: string, roleId: string, memberName?: string) => void
  profileDisplayName: string
  displayName?: string
  showToast: (title: string, message: string, type?: any) => void
}

type EditorTab = 'display' | 'permissions' | 'members'

function sameRole(a: ServerRole | null, b: ServerRole | null): boolean {
  if (!a || !b) return a === b
  const pa = sanitizePermissions(a.permissions)
  const pb = sanitizePermissions(b.permissions)
  return a.name === b.name
    && a.color === b.color
    && !!a.hoist === !!b.hoist
    && !!a.isDefault === !!b.isDefault
    && Object.keys(pa).length === Object.keys(pb).length
    && Object.keys(pa).every(k => pb[k as PermissionKey])
}

export const SpaceRolesTab = memo(function SpaceRolesTab({
  editingSpace,
  user,
  serverRoles,
  memberRoleMap,
  editingSpaceMembers,
  selectedRoleId,
  setSelectedRoleId,
  handleCreateRole,
  handleUpdateRole,
  handleDeleteRole,
  moveRole,
  myPermissions,
  canManageRole,
  canManageMember,
  toggleMemberRole,
  profileDisplayName,
  displayName,
  showToast
}: SpaceRolesTabProps) {
  const currentRole = serverRoles.find(r => r.id === selectedRoleId) || serverRoles[0] || null
  const editable = currentRole ? canManageRole(currentRole) : false

  const [editorTab, setEditorTab] = useState<EditorTab>('display')
  const [draft, setDraft] = useState<ServerRole | null>(currentRole)
  const [saving, setSaving] = useState(false)
  const [creating, setCreating] = useState(false)
  const [flashUnsaved, setFlashUnsaved] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [permSearch, setPermSearch] = useState('')
  const [memberSearch, setMemberSearch] = useState('')
  // Guardado com o id do cargo: ao trocar de cargo o painel fecha sozinho
  const [addMembersRoleId, setAddMembersRoleId] = useState<string | null>(null)
  const showAddMembers = !!currentRole && addMembersRoleId === currentRole.id
  const setShowAddMembers = (update: (v: boolean) => boolean) =>
    setAddMembersRoleId(update(showAddMembers) && currentRole ? currentRole.id : null)
  const lastServerRoleRef = useRef<ServerRole | null>(currentRole)

  // O rascunho acompanha o cargo do servidor enquanto não há edição pendente
  useEffect(() => {
    const previous = lastServerRoleRef.current
    lastServerRoleRef.current = currentRole
    setDraft(d => {
      if (!currentRole) return null
      if (!d || d.id !== currentRole.id || sameRole(d, previous)) return { ...currentRole, permissions: { ...currentRole.permissions } }
      return d
    })
  }, [currentRole])

  // O @everyone só tem a aba de permissões
  const activeEditorTab: EditorTab = currentRole?.isEveryone ? 'permissions' : editorTab

  const dirty = !!draft && !!currentRole && draft.id === currentRole.id && !sameRole(draft, currentRole)

  const nudgeUnsaved = () => {
    setFlashUnsaved(true)
    setTimeout(() => setFlashUnsaved(false), 700)
  }

  const selectRole = (roleId: string) => {
    if (roleId === currentRole?.id) return
    if (dirty) {
      nudgeUnsaved()
      return
    }
    setConfirmDeleteId(null)
    setMemberSearch('')
    setSelectedRoleId(roleId)
  }

  const onCreate = async () => {
    if (dirty) {
      nudgeUnsaved()
      return
    }
    setCreating(true)
    const created = await handleCreateRole()
    setCreating(false)
    if (created) setEditorTab('display')
  }

  const onSave = async () => {
    if (!draft || !currentRole) return
    if (!draft.name.trim()) {
      showToast('Nome obrigatório', 'Dê um nome ao cargo antes de salvar.', 'info')
      return
    }
    setSaving(true)
    const updates: Partial<ServerRole> = { permissions: draft.permissions }
    if (!currentRole.isEveryone) {
      updates.name = draft.name
      updates.color = draft.color
      updates.hoist = !!draft.hoist
      updates.isDefault = !!draft.isDefault
    }
    const ok = await handleUpdateRole(currentRole.id, updates)
    setSaving(false)
    if (ok) showToast('Cargo salvo', `As alterações em "${draft.name}" foram aplicadas.`, 'info')
  }

  const onReset = () => {
    if (currentRole) setDraft({ ...currentRole, permissions: { ...currentRole.permissions } })
  }

  const onDelete = async () => {
    if (!currentRole) return
    if (confirmDeleteId !== currentRole.id) {
      setConfirmDeleteId(currentRole.id)
      return
    }
    setConfirmDeleteId(null)
    await handleDeleteRole(currentRole.id)
  }

  const setPermission = (key: PermissionKey, value: boolean) => {
    setDraft(d => d ? { ...d, permissions: { ...d.permissions, [key]: value } } : d)
  }

  // Tirar permissões é sempre permitido (só conceder exige ter a permissão)
  const clearPermissions = () => {
    const none: RolePermissions = {}
    setDraft(d => d ? { ...d, permissions: none } : d)
  }

  const memberCountFor = (role: ServerRole) => {
    if (role.isEveryone) return editingSpaceMembers.length
    return Object.values(memberRoleMap).filter(ids => ids.includes(role.id)).length
  }

  // Seta para cima só se o cargo de cima também está abaixo de mim (não dá para subir além do próprio nível)
  const orderedRoles = useMemo(() => serverRoles.filter(r => !r.isEveryone), [serverRoles])

  const membersWithRole = useMemo(() => {
    if (!currentRole || currentRole.isEveryone) return []
    return editingSpaceMembers.filter(m => m.user?.id && (memberRoleMap[m.user.id] || []).includes(currentRole.id))
  }, [currentRole, editingSpaceMembers, memberRoleMap])

  const membersWithoutRole = useMemo(() => {
    if (!currentRole || currentRole.isEveryone) return []
    return editingSpaceMembers.filter(m => m.user?.id && !(memberRoleMap[m.user.id] || []).includes(currentRole.id))
  }, [currentRole, editingSpaceMembers, memberRoleMap])

  const permQuery = permSearch.trim().toLowerCase()
  const memberQuery = memberSearch.trim().toLowerCase()
  const previewName = profileDisplayName || displayName || 'Seu Nome'
  const shownRole = draft && currentRole && draft.id === currentRole.id ? draft : currentRole
  const isAdminDraft = !!shownRole?.permissions?.administrator

  return (
    <div className="ea">
      <div className="ea-head">
        <div>
          <h2>Cargos</h2>
          <p>Organize a turma e escolha o que cada um pode fazer. Quem está mais alto manda nos de baixo.</p>
        </div>
        <button type="button" className="ea-btn coral" onClick={onCreate} disabled={creating || !myPermissions.manageRoles}>
          <PlusIcon style={{ width: 14, height: 14 }} />
          <span>{creating ? 'Criando…' : 'Criar cargo'}</span>
        </button>
      </div>

      <div className="ea-roles">
        {/* Lista de cargos: topo da hierarquia em cima, @everyone sempre por último */}
        <div className="ea-role-list">
          <span className="ea-cap">Cargos · {orderedRoles.length}</span>
          {serverRoles.map(role => {
            const isSelected = currentRole?.id === role.id
            const manageable = canManageRole(role)
            const idx = orderedRoles.findIndex(r => r.id === role.id)
            const above = idx > 0 ? orderedRoles[idx - 1] : null
            const below = idx >= 0 && idx < orderedRoles.length - 1 ? orderedRoles[idx + 1] : null
            const tone = role.isEveryone ? '#9aa8b6' : role.color
            return (
              <div
                key={role.id}
                className={`ea-role ${isSelected ? 'active' : ''} ${role.isEveryone ? 'everyone' : ''}`}
                style={{ '--ea-tone': tone, ...(isSelected ? { color: inkOn(tone) } : {}) } as CSSProperties}
                onClick={() => selectRole(role.id)}
                title={manageable ? undefined : 'Este cargo está no seu nível ou acima: você não pode editá-lo'}
              >
                <span className="ea-dot" />
                <span className="ea-role-name">{role.name}</span>
                {role.isDefault && <span className="ea-tag coral">AUTO</span>}
                {!manageable && <LockIcon style={{ width: 12, height: 12, flexShrink: 0 }} />}
                <span className="ea-role-count" title="Membros com este cargo">{memberCountFor(role)}</span>
                {!role.isEveryone && (
                  <span className="ea-role-move">
                    <button type="button" onClick={(e) => { e.stopPropagation(); if (dirty) nudgeUnsaved(); else moveRole(role.id, 'up') }} disabled={!manageable || !above || !canManageRole(above)} title="Subir cargo">
                      <ArrowUpIcon style={{ width: 11, height: 11 }} />
                    </button>
                    <button type="button" onClick={(e) => { e.stopPropagation(); if (dirty) nudgeUnsaved(); else moveRole(role.id, 'down') }} disabled={!manageable || !below} title="Descer cargo">
                      <ArrowDownIcon style={{ width: 11, height: 11 }} />
                    </button>
                  </span>
                )}
              </div>
            )
          })}
          <p className="ea-hint">Quem tem mais de um cargo usa a cor do mais alto. O @everyone vale para todo mundo.</p>
        </div>

        {/* Editor do cargo selecionado */}
        {currentRole && shownRole && (
          <div className="ea-editor">
            <div className="ea-badge-row">
              <div className="ea-badge" style={{ background: currentRole.isEveryone ? '#9aa8b6' : shownRole.color, color: inkOn(currentRole.isEveryone ? '#9aa8b6' : shownRole.color) }}>
                <span className="ea-badge-cap">CARGO</span>
                {currentRole.isEveryone ? (
                  <strong>{shownRole.name}</strong>
                ) : (
                  <label className="ea-badge-name">
                    <input
                      type="text"
                      value={shownRole.name}
                      maxLength={64}
                      onChange={(e) => setDraft(d => d ? { ...d, name: e.target.value } : d)}
                      placeholder="Nome do cargo"
                      aria-label="Nome do cargo"
                      disabled={!editable}
                    />
                    {editable && <i aria-hidden="true">✎</i>}
                  </label>
                )}
              </div>
              {editable && !currentRole.isEveryone && (
                <button type="button" className={`ea-btn danger-line ${confirmDeleteId === currentRole.id ? 'confirming' : ''}`} onClick={onDelete} onBlur={() => setConfirmDeleteId(null)}>
                  <TrashIcon style={{ width: 13, height: 13 }} />
                  <span>{confirmDeleteId === currentRole.id ? 'Clique de novo para excluir' : 'Excluir cargo'}</span>
                </button>
              )}
            </div>

            {!editable && (
              <div className="ea-locked">
                <LockIcon style={{ width: 14, height: 14, flexShrink: 0 }} />
                <span>
                  {myPermissions.manageRoles
                    ? 'Este cargo está no mesmo nível ou acima do seu cargo mais alto. Só quem está acima dele pode editá-lo.'
                    : 'Você não tem a permissão "Gerenciar cargos".'}
                </span>
              </div>
            )}

            <div className="ea-segments">
              {!currentRole.isEveryone && (
                <button type="button" className={activeEditorTab === 'display' ? 'active' : ''} onClick={() => setEditorTab('display')}>Exibição</button>
              )}
              <button type="button" className={activeEditorTab === 'permissions' ? 'active' : ''} onClick={() => setEditorTab('permissions')}>Permissões</button>
              {!currentRole.isEveryone && (
                <button type="button" className={activeEditorTab === 'members' ? 'active' : ''} onClick={() => setEditorTab('members')}>
                  Membros ({membersWithRole.length})
                </button>
              )}
            </div>

            {currentRole.isEveryone && (
              <p className="ea-hint big">
                O <strong>@everyone</strong> é a base de permissões de todo mundo no espaço. Cargos só <em>somam</em> permissões a ele —
                para restringir algo para todos, desligue aqui.
              </p>
            )}

            {activeEditorTab === 'display' && !currentRole.isEveryone && (
              <>
                <div className="ea-box">
                  <span className="ea-cap">Cor do cargo</span>
                  <div className="ea-colors">
                    {ROLE_COLOR_PRESETS.map(c => (
                      <button
                        key={c}
                        type="button"
                        disabled={!editable}
                        onClick={() => setDraft(d => d ? { ...d, color: c } : d)}
                        className={`ea-color ${shownRole.color.toLowerCase() === c ? 'selected' : ''}`}
                        style={{ background: c }}
                        title={c}
                      />
                    ))}
                    <label className="ea-custom">
                      <PaletteIcon />
                      <span>outra cor</span>
                      <input type="color" value={shownRole.color} disabled={!editable} onChange={(e) => setDraft(d => d ? { ...d, color: e.target.value } : d)} title="Cor personalizada" />
                    </label>
                  </div>
                </div>

                <div className="ea-notes">
                  <div className="ea-note sun">
                    <div className="ea-note-row">
                      <h3>Grupo próprio</h3>
                      <Switch checked={!!shownRole.hoist} disabled={!editable} label="Exibir membros separadamente" onChange={v => setDraft(d => d ? { ...d, hoist: v } : d)} />
                    </div>
                    <p>Quem tem este cargo aparece separado na lista de quem está online.</p>
                  </div>
                  <div className="ea-note coral">
                    <div className="ea-note-row">
                      <h3>Cargo automático</h3>
                      <Switch checked={!!shownRole.isDefault} disabled={!editable} label="Cargo automático para novos membros" onChange={v => setDraft(d => d ? { ...d, isDefault: v } : d)} />
                    </div>
                    <p>Quem entrar por convite ganha este cargo na hora. Só um pode ser automático.</p>
                  </div>
                </div>

                {/* Prévia do nome e da insígnia no chat */}
                <div className="ea-box">
                  <span className="ea-cap">Prévia no chat</span>
                  <div className="ea-chat">
                    <span className="ea-avatar" style={{ background: '#ff6b52' }}>{previewName[0].toUpperCase()}</span>
                    <div>
                      <div className="ea-chat-meta">
                        <strong style={{ color: shownRole.color }}>{previewName}</strong>
                        <span className="ea-tag" style={{ background: shownRole.color, color: inkOn(shownRole.color) }}>{shownRole.name || 'Cargo'}</span>
                        <small>Hoje às 12:00</small>
                      </div>
                      <p>É assim que aparece quem tem este cargo.</p>
                    </div>
                  </div>
                </div>
              </>
            )}

            {activeEditorTab === 'permissions' && (
              <>
                <div className="ea-toolbar">
                  <label className="ea-search">
                    <SearchIcon style={{ width: 13, height: 13 }} />
                    <input value={permSearch} onChange={e => setPermSearch(e.target.value)} placeholder="Buscar permissões" />
                  </label>
                  {editable && <button type="button" className="ea-link" onClick={clearPermissions}>Limpar permissões</button>}
                </div>

                {PERMISSION_CATEGORIES.map(category => {
                  const perms = category.permissions.filter(p => !permQuery || p.label.toLowerCase().includes(permQuery) || p.description.toLowerCase().includes(permQuery))
                  if (perms.length === 0) return null
                  return (
                    <div key={category.id} className={`ea-perm-group ${category.id}`}>
                      <h3><span className="ea-dot" />{category.title}</h3>
                      <div className="ea-perm-grid">
                        {perms.map(p => {
                          const on = !!shownRole.permissions?.[p.key]
                          const coveredByAdmin = isAdminDraft && p.key !== 'administrator'
                          // Ninguém concede o que não tem (mas pode tirar)
                          const cannotGrant = !on && !myPermissions[p.key]
                          const disabled = !editable || coveredByAdmin || cannotGrant
                          return (
                            <div key={p.key} className={`role-perm-card ea-perm ${p.key === 'administrator' ? 'admin' : ''}`}>
                              <div>
                                <strong>{p.label}</strong>
                                <span>
                                  {p.description}
                                  {cannotGrant && editable && !coveredByAdmin && <em> Você não tem esta permissão, então não pode concedê-la.</em>}
                                </span>
                              </div>
                              <Switch checked={on || coveredByAdmin} disabled={disabled} label={p.label} title={coveredByAdmin ? 'Incluída em Administrador' : undefined} onChange={v => setPermission(p.key, v)} />
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )
                })}
              </>
            )}

            {activeEditorTab === 'members' && !currentRole.isEveryone && (
              <>
                <div className="ea-toolbar">
                  <label className="ea-search">
                    <SearchIcon style={{ width: 13, height: 13 }} />
                    <input value={memberSearch} onChange={e => setMemberSearch(e.target.value)} placeholder="Buscar membros" />
                  </label>
                  {editable && (
                    <button type="button" className="ea-btn coral" onClick={() => setShowAddMembers(v => !v)} aria-expanded={showAddMembers}>
                      <PlusIcon style={{ width: 13, height: 13 }} />
                      <span>Adicionar membros</span>
                    </button>
                  )}
                </div>

                {showAddMembers && editable && (
                  <div className="ea-box">
                    <span className="ea-cap">Toque para dar o cargo</span>
                    <div className="ea-picks">
                      {membersWithoutRole.filter(m => !memberQuery || m.user.display_name?.toLowerCase().includes(memberQuery)).map(m => {
                        const allowed = canManageMember(m.user.id)
                        return (
                          <button
                            key={m.user.id}
                            type="button"
                            className="ea-pick"
                            disabled={!allowed}
                            title={allowed ? undefined : 'Esta pessoa está no seu nível ou acima'}
                            onClick={() => toggleMemberRole(m.user.id, currentRole.id, m.user.display_name)}
                          >
                            <span className="ea-avatar small">
                              {m.user.avatar_url ? <img src={m.user.avatar_url} alt="" /> : (m.user.display_name || '?')[0].toUpperCase()}
                            </span>
                            <span>{m.user.display_name}</span>
                            {allowed ? <PlusIcon style={{ width: 12, height: 12 }} /> : <LockIcon style={{ width: 12, height: 12 }} />}
                          </button>
                        )
                      })}
                      {membersWithoutRole.length === 0 && <span className="ea-hint">Todos os membros já têm este cargo.</span>}
                    </div>
                  </div>
                )}

                <div className="ea-have">
                  {membersWithRole.filter(m => !memberQuery || m.user.display_name?.toLowerCase().includes(memberQuery)).map(m => {
                    const allowed = editable && canManageMember(m.user.id)
                    return (
                      <div key={m.user.id} className="ea-have-row">
                        <span className="ea-avatar small">
                          {m.user.avatar_url ? <img src={m.user.avatar_url} alt="" /> : (m.user.display_name || '?')[0].toUpperCase()}
                        </span>
                        <span className="ea-have-name">
                          {m.user.display_name}
                          {m.user.id === user.id && <small> (Você)</small>}
                          {m.user.id === editingSpace.creator_id && <small> 👑</small>}
                        </span>
                        {allowed && (
                          <button type="button" className="ea-remove" title={`Remover o cargo de ${m.user.display_name}`} onClick={() => toggleMemberRole(m.user.id, currentRole.id, m.user.display_name)}>
                            <XIcon style={{ width: 12, height: 12 }} />
                          </button>
                        )}
                      </div>
                    )
                  })}
                  {membersWithRole.length === 0 && <span className="ea-hint">Ninguém tem este cargo ainda.</span>}
                </div>
              </>
            )}

            {dirty && editable && (
              <div className={`ea-unsaved ${flashUnsaved ? 'flash' : ''}`}>
                <span>Este cargo tem alterações que não foram salvas</span>
                <button type="button" onClick={onReset} disabled={saving}>Redefinir</button>
                <button type="button" className="save" onClick={onSave} disabled={saving}>{saving ? 'Salvando…' : 'Salvar alterações'}</button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
})
