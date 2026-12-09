import { memo, useEffect, useRef } from 'react'
import type { User } from '@supabase/supabase-js'
import type { Space, ServerRole } from '../../../types'
import {
  CrownIcon,
  LockIcon,
  UserMinusIcon
} from '../../icons'
import { inkOn } from './tone'

export interface SpaceMembersTabProps {
  editingSpace: Space
  editingSpaceMembers: any[]
  loadingEditingMembers: boolean
  memberSearchQuery: string
  setMemberSearchQuery: (q: string) => void
  selectedMemberId: string | null
  setSelectedMemberId: (id: string | null) => void
  user: User
  getUserHighestRole: (spaceId: string, userId: string) => ServerRole | null
  memberRoleMap: Record<string, string[]>
  serverRoles: ServerRole[]
  canManageRole: (role: ServerRole) => boolean
  canManageMember: (memberUserId: string) => boolean
  canKickMember: (memberUserId: string) => boolean
  toggleMemberRole: (memberUserId: string, roleId: string, memberName?: string) => void
  handleRoleChange: (memberUserId: string, newRole: 'owner' | 'moderator' | 'member', memberName: string) => void
  handleKickMember: (memberId: string, memberName: string) => void
}

export const SpaceMembersTab = memo(function SpaceMembersTab({
  editingSpace,
  editingSpaceMembers,
  loadingEditingMembers,
  memberSearchQuery,
  setMemberSearchQuery,
  selectedMemberId,
  setSelectedMemberId,
  user,
  getUserHighestRole,
  memberRoleMap,
  serverRoles,
  canManageRole,
  canManageMember,
  canKickMember,
  toggleMemberRole,
  handleRoleChange,
  handleKickMember
}: SpaceMembersTabProps) {
  const assignableRoles = serverRoles.filter(r => !r.isEveryone)

  // A janelinha de opções fecha ao clicar fora dela
  const openRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!selectedMemberId) return
    const close = (e: MouseEvent) => {
      if (openRef.current && !openRef.current.contains(e.target as Node)) setSelectedMemberId(null)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [selectedMemberId, setSelectedMemberId])

  return (
    <div className="ea">
      <div className="ea-head">
        <div>
          <h2>Pessoas</h2>
          <p>{editingSpaceMembers.length} no espaço <strong>{editingSpace.name}</strong></p>
        </div>
        <label className="ea-search">
          <input type="text" value={memberSearchQuery} onChange={(e) => setMemberSearchQuery(e.target.value)} placeholder="Buscar pessoas…" aria-label="Buscar integrantes no espaço" />
        </label>
      </div>

      {loadingEditingMembers ? (
        <p className="ea-empty">Carregando lista de membros...</p>
      ) : (
        <div className="ea-people">
          {editingSpaceMembers
            .filter(m => !memberSearchQuery.trim() || m.user?.display_name?.toLowerCase().includes(memberSearchQuery.toLowerCase().trim()))
            .map(member => {
              const isOwner = member.user?.id === editingSpace.creator_id
              const isSelf = member.user?.id === user.id
              const highestRole = member.user?.id ? getUserHighestRole(editingSpace.id, member.user.id) : null
              const assignedRoleIds = memberRoleMap[member.user?.id] || []
              const assignedRoles = assignableRoles.filter(r => assignedRoleIds.includes(r.id))
              const canKick = !!member.user?.id && canKickMember(member.user.id)
              const memberManageable = !!member.user?.id && canManageMember(member.user.id)
              const isSelected = selectedMemberId === member.user?.id

              return (
                <div
                  key={member.user?.id}
                  className="ea-person-slot"
                  ref={isSelected ? openRef : undefined}
                  onKeyDown={(e) => { if (isSelected && e.key === 'Escape') { e.stopPropagation(); setSelectedMemberId(null) } }}
                >
                  <div className={`ea-person ${isSelected ? 'open' : ''}`} onClick={() => setSelectedMemberId(isSelected ? null : member.user?.id)}>
                    <span className="ea-avatar">
                      {member.user?.avatar_url ? <img src={member.user.avatar_url} alt="" /> : (member.user?.display_name || '?')[0].toUpperCase()}
                    </span>
                    <div className="ea-person-info">
                      <div>
                        <strong style={highestRole?.color ? { color: highestRole.color } : undefined}>{member.user?.display_name}</strong>
                        {isOwner && <span className="ea-tag sun"><CrownIcon /> Dono</span>}
                        {assignedRoles.map(r => <span key={r.id} className="ea-tag" style={{ background: r.color, color: inkOn(r.color) }}>{r.name}</span>)}
                      </div>
                      <small>
                        {isSelf && 'Você · '}
                        {member.joined_at ? `Entrou em ${new Date(member.joined_at).toLocaleDateString('pt-BR')}` : 'Membro'}
                      </small>
                    </div>
                    <button type="button" className={`ea-btn small ${isSelected ? 'coral' : ''}`} aria-expanded={isSelected}>
                      {isSelected ? 'Fechar ▴' : 'Opções ▾'}
                    </button>
                  </div>

                  {isSelected && (
                    <div className="ea-pop" role="dialog" aria-label={`Gerenciar ${member.user?.display_name}`} ref={node => node?.scrollIntoView?.({ block: 'nearest' })}>
                      <span className="ea-cap">Cargos no espaço</span>
                      {!memberManageable && (
                        <p className="ea-hint">
                          {isOwner
                            ? 'Os cargos do dono só podem ser alterados por ele mesmo.'
                            : 'Esta pessoa está no seu nível ou acima na hierarquia: você não pode alterar os cargos dela.'}
                        </p>
                      )}
                      <div className="ea-pop-list">
                        {assignableRoles.map(r => {
                          const hasRole = assignedRoleIds.includes(r.id)
                          const allowed = memberManageable && canManageRole(r)
                          return (
                            <button
                              key={r.id}
                              type="button"
                              className="ea-pop-item"
                              disabled={!allowed}
                              aria-pressed={hasRole}
                              title={allowed ? undefined : 'Só dá para atribuir cargos abaixo do seu cargo mais alto (e a quem está abaixo de você).'}
                              onClick={() => toggleMemberRole(member.user?.id, r.id, member.user?.display_name)}
                            >
                              <span className="ea-dot" style={{ background: r.color }} />
                              <span className="ea-pop-name">{r.name}</span>
                              {!allowed && <LockIcon style={{ width: 11, height: 11 }} />}
                              <span className="ea-pop-check" aria-hidden="true">{hasRole ? '✓' : ''}</span>
                            </button>
                          )
                        })}
                        {assignableRoles.length === 0 && <span className="ea-hint">Nenhum cargo personalizado criado neste espaço.</span>}
                      </div>

                      {/* Posse do espaço. (Moderador e outros cargos são os "Cargos do Espaço" acima: o banco só
                          conhece "dono" e "membro" como cargo básico, então não há mais "Cargo Básico: Moderador".) */}
                      {((editingSpace.creator_id === user.id && !isOwner) || canKick) && (
                        <div className="ea-pop-actions">
                          {editingSpace.creator_id === user.id && !isOwner && (
                            <button type="button" className="ea-pop-item" onClick={() => handleRoleChange(member.user?.id, 'owner', member.user?.display_name)}>
                              <span aria-hidden="true">👑</span>
                              <span className="ea-pop-name">Transferir posse</span>
                            </button>
                          )}
                          {canKick && (
                            <button type="button" className="ea-pop-item danger" onClick={() => handleKickMember(member.user?.id, member.user?.display_name)}>
                              <UserMinusIcon style={{ width: 14, height: 14 }} />
                              <span className="ea-pop-name">Expulsar do espaço</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          {editingSpaceMembers.length === 0 && <p className="ea-empty">Nenhum membro encontrado.</p>}
        </div>
      )}
    </div>
  )
})
