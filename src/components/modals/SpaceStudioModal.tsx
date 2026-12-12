import type { CSSProperties, FormEvent } from 'react'
import type { User } from '@supabase/supabase-js'
import type {
  Space,
  Channel,
  ServerRole,
  ServerEmoji,
  ServerAuditLog
} from '../../types'
import type { EffectivePermissions } from '../../lib/permissions'
import {
  getServerGradient,
  getServerInitials
} from '../../lib/formatters'
import {
  FileTextIcon,
  HashtagIcon,
  LinkIcon,
  SettingsIcon,
  ShieldIcon,
  SmileIcon,
  UserMinusIcon,
  UsersIcon,
  XIcon
} from '../icons'

import { SpaceOverviewTab, SERVER_BANNER_PRESETS } from './spaceStudio/SpaceOverviewTab'
import { SpaceRolesTab } from './spaceStudio/SpaceRolesTab'
import { SpaceChannelsTab } from './spaceStudio/SpaceChannelsTab'
import { SpaceEmojisTab } from './spaceStudio/SpaceEmojisTab'
import { SpaceMembersTab } from './spaceStudio/SpaceMembersTab'
import { SpaceAuditTab } from './spaceStudio/SpaceAuditTab'
import { SpaceInvitesTab } from './spaceStudio/SpaceInvitesTab'
import { SpaceDangerTab } from './spaceStudio/SpaceDangerTab'

export { SERVER_BANNER_PRESETS }

export interface SpaceStudioModalProps {
  isOpen: boolean
  onClose: () => void
  editingSpace: Space | null
  user: User
  profileDisplayName: string
  displayName?: string
  serverRoles: ServerRole[]
  serverEmojis: ServerEmoji[]
  serverAuditLogs: ServerAuditLog[]
  editingSpaceMembers: any[]
  loadingEditingMembers: boolean
  memberRoleMap: Record<string, string[]>
  spaceChannels: Record<string, Channel[]>
  mutedSpaces: Set<string>
  toggleMuteSpace: (spaceId: string) => void
  activeSpaceTab: 'geral' | 'roles' | 'emojis' | 'channels' | 'members' | 'audit' | 'invites' | 'danger'
  setActiveSpaceTab: (tab: 'geral' | 'roles' | 'emojis' | 'channels' | 'members' | 'audit' | 'invites' | 'danger') => void
  editingSpaceName: string
  setEditingSpaceName: (name: string) => void
  editingSpaceDescription: string
  setEditingSpaceDescription: (desc: string) => void
  editingSpaceIconUrl: string
  setEditingSpaceIconUrl: (url: string) => void
  editingSpaceBannerUrl: string
  setEditingSpaceBannerUrl: (url: string) => void
  editingSpaceBannerTheme: string
  setEditingSpaceBannerTheme: (theme: string) => void
  editingSpaceWelcomeChannelId: string
  setEditingSpaceWelcomeChannelId: (id: string) => void
  uploadingSpaceIcon: boolean
  uploadingSpaceBanner: boolean
  memberSearchQuery: string
  setMemberSearchQuery: (q: string) => void
  selectedRoleId: string | null
  setSelectedRoleId: (id: string | null) => void
  selectedMemberId: string | null
  setSelectedMemberId: (id: string | null) => void
  newEmojiName: string
  setNewEmojiName: (name: string) => void
  uploadingEmoji: boolean
  editingChannelSettingsId: string | null
  setEditingChannelSettingsId: (id: string | null) => void
  setShowNewChannel: (spaceId: string | null) => void
  setNewChannelCategory: (cat: string) => void
  setNewChannelName: (name: string) => void
  setNewChannelTopic: (topic: string) => void
  setNewChannelIsWelcome?: (isWelcome: boolean) => void
  handleToggleWelcomeChannel?: (channelId: string, enabled: boolean) => void
  handleSpaceIconUpload: (file: File) => void
  handleRemoveSpaceIcon: () => void
  handleSpaceBannerUpload: (file: File) => void
  handleRemoveSpaceBanner: () => void
  handleSaveSpaceSettings: (e?: FormEvent) => void
  handleCreateRole: () => Promise<ServerRole | null>
  handleUpdateRole: (roleId: string, updates: Partial<ServerRole>) => Promise<boolean>
  handleDeleteRole: (roleId: string) => Promise<boolean>
  moveRole: (roleId: string, direction: 'up' | 'down') => void
  handleCreateEmoji: (file: File, name: string) => void
  handleDeleteEmoji: (emojiId: string) => void
  moveChannel: (channelId: string, direction: 'up' | 'down') => void
  updateChannelSettings: (channelId: string, updates: Partial<Channel>) => void
  renameChannel: (channelId: string, newName: string) => void
  deleteChannel: (channelId: string) => void
  getUserHighestRole: (spaceId: string, userId: string) => ServerRole | null
  getMemberPermissions: (spaceId: string, userId: string) => EffectivePermissions
  canManageRole: (spaceId: string, role: ServerRole) => boolean
  canManageMember: (spaceId: string, targetUserId: string) => boolean
  canKickMember: (spaceId: string, targetUserId: string) => boolean
  toggleMemberRole: (memberUserId: string, roleId: string, memberName?: string) => void
  handleRoleChange: (memberUserId: string, newRole: 'owner' | 'moderator' | 'member', memberName: string) => void
  handleKickMember: (memberId: string, memberName: string) => void
  handleDeleteSpace: () => void
  loadSpaceEmojis: (spaceId: string) => void
  loadEditingSpaceMembers: (spaceId: string) => void
  showToast: (title: string, message: string, type?: any) => void
}

export function SpaceStudioModal({
  isOpen,
  onClose,
  editingSpace,
  user,
  profileDisplayName,
  displayName,
  serverRoles,
  serverEmojis,
  serverAuditLogs,
  editingSpaceMembers,
  loadingEditingMembers,
  memberRoleMap,
  spaceChannels,
  mutedSpaces,
  toggleMuteSpace,
  activeSpaceTab,
  setActiveSpaceTab,
  editingSpaceName,
  setEditingSpaceName,
  editingSpaceDescription,
  setEditingSpaceDescription,
  editingSpaceIconUrl,
  setEditingSpaceIconUrl,
  editingSpaceBannerUrl,
  setEditingSpaceBannerUrl,
  editingSpaceBannerTheme,
  setEditingSpaceBannerTheme,
  editingSpaceWelcomeChannelId,
  setEditingSpaceWelcomeChannelId,
  uploadingSpaceIcon,
  uploadingSpaceBanner,
  memberSearchQuery,
  setMemberSearchQuery,
  selectedRoleId,
  setSelectedRoleId,
  selectedMemberId,
  setSelectedMemberId,
  newEmojiName,
  setNewEmojiName,
  uploadingEmoji,
  editingChannelSettingsId,
  setEditingChannelSettingsId,
  setShowNewChannel,
  setNewChannelCategory,
  setNewChannelName,
  setNewChannelTopic,
  setNewChannelIsWelcome,
  handleToggleWelcomeChannel,
  handleSpaceIconUpload,
  handleRemoveSpaceIcon,
  handleSpaceBannerUpload,
  handleRemoveSpaceBanner,
  handleSaveSpaceSettings,
  handleCreateRole,
  handleUpdateRole,
  handleDeleteRole,
  moveRole,
  handleCreateEmoji,
  handleDeleteEmoji,
  moveChannel,
  updateChannelSettings,
  renameChannel,
  deleteChannel,
  getUserHighestRole,
  getMemberPermissions,
  canManageRole,
  canManageMember,
  canKickMember,
  toggleMemberRole,
  handleRoleChange,
  handleKickMember,
  handleDeleteSpace,
  loadSpaceEmojis,
  loadEditingSpaceMembers,
  showToast
}: SpaceStudioModalProps) {
  if (!isOpen || !editingSpace) return null

  // Como no Discord: cada aba aparece só para quem tem a permissão correspondente
  const myPerms = getMemberPermissions(editingSpace.id, user.id)
  const isOwner = editingSpace.creator_id === user.id
  const tabAllowed: Record<SpaceStudioModalProps['activeSpaceTab'], boolean> = {
    geral: myPerms.manageSpace,
    roles: myPerms.manageRoles,
    channels: myPerms.manageChannels,
    emojis: myPerms.manageEmojis,
    members: myPerms.kickMembers || myPerms.manageRoles,
    audit: myPerms.viewAuditLog,
    invites: myPerms.createInvite || myPerms.manageSpace,
    danger: isOwner
  }
  const tabOrder: SpaceStudioModalProps['activeSpaceTab'][] = ['geral', 'roles', 'channels', 'emojis', 'members', 'audit', 'invites', 'danger']
  const currentTab = tabAllowed[activeSpaceTab] ? activeSpaceTab : (tabOrder.find(t => tabAllowed[t]) ?? null)

  const space = editingSpace
  const memberTotal = editingSpaceMembers.length || 1
  // Menu do rodapé: cada seção com sua cor, na ordem de sempre
  const sections: Array<{ id: SpaceStudioModalProps['activeSpaceTab']; label: string; color: string; Icon: typeof SettingsIcon; count?: number; load?: () => void }> = [
    { id: 'geral', label: 'Identidade', color: '#ff6b52', Icon: SettingsIcon },
    { id: 'roles', label: 'Cargos', color: '#a78bfa', Icon: ShieldIcon, count: serverRoles.length },
    { id: 'channels', label: 'Canais', color: '#ffd166', Icon: HashtagIcon, count: (spaceChannels[space.id] ?? []).length },
    { id: 'emojis', label: 'Emojis', color: '#7bd14b', Icon: SmileIcon, count: serverEmojis.length, load: () => loadSpaceEmojis(space.id) },
    { id: 'members', label: 'Pessoas', color: '#8fb8ff', Icon: UsersIcon, count: memberTotal, load: () => loadEditingSpaceMembers(space.id) },
    { id: 'audit', label: 'Registro', color: '#f7a8d8', Icon: FileTextIcon },
    { id: 'invites', label: 'Convites', color: '#6fe0d2', Icon: LinkIcon },
    { id: 'danger', label: 'Encerrar', color: '#ff5d6c', Icon: UserMinusIcon }
  ]
  const facadeDirty = Boolean(
    space && (
      editingSpaceName.trim() !== (space.name || '').trim() ||
      (editingSpaceDescription || '').trim() !== (space.description || '').trim() ||
      (editingSpaceIconUrl || '') !== (space.icon_url || '') ||
      (editingSpaceBannerUrl || '') !== (space.banner_url || '') ||
      (editingSpaceBannerTheme || 'dark') !== (space.banner_theme || 'dark') ||
      (editingSpaceWelcomeChannelId || '') !== (space.welcome_channel_id || '')
    )
  )
  const resetFacade = () => {
    setEditingSpaceName(space.name)
    setEditingSpaceDescription(space.description || '')
    setEditingSpaceIconUrl(space.icon_url || '')
    setEditingSpaceBannerUrl(space.banner_url || '')
    setEditingSpaceBannerTheme(space.banner_theme || 'dark')
    setEditingSpaceWelcomeChannelId(space.welcome_channel_id || '')
  }
  const preset = SERVER_BANNER_PRESETS.find(p => p.id === editingSpaceBannerTheme) || SERVER_BANNER_PRESETS[0]

  return (
    <div className="est">
      <header className="est-header">
        <div>
          <h2>Estúdio do espaço</h2>
          <p>{currentTab === 'geral' ? 'Mexa direto na fachada: é assim que o convidado vê' : space.name}</p>
        </div>
        <button type="button" className="est-close" onClick={onClose} title="Fechar Configurações (ESC)" aria-label="Fechar">
          <span aria-hidden="true"><XIcon style={{ width: 18, height: 18 }} /></span>
          <small aria-hidden="true">esc</small>
        </button>
      </header>

      <div className={`est-body ${currentTab === 'geral' ? 'facade' : 'list'}`}>
        {currentTab !== 'geral' && (
          <aside className="est-mini">
            <button type="button" disabled={!tabAllowed.geral} onClick={() => setActiveSpaceTab('geral')} aria-label="Voltar à fachada">
              <span className="est-mini-cover" style={{ background: editingSpaceBannerUrl ? `url(${editingSpaceBannerUrl}) center/cover no-repeat` : preset.style }} />
              <span className="est-mini-photo" style={{ background: editingSpaceIconUrl ? '#10131a' : getServerGradient(space.name) }}>
                {editingSpaceIconUrl ? <img src={editingSpaceIconUrl} alt="" /> : getServerInitials(space.name)}
              </span>
              <strong>{space.name}</strong>
            </button>
            {tabAllowed.geral && <p>Clique no cartão para voltar à fachada</p>}
          </aside>
        )}
        <div className={currentTab === 'geral' ? 'est-main' : 'est-panel'}>
          {currentTab === 'geral' && (
            <SpaceOverviewTab
              editingSpace={editingSpace}
              editingSpaceName={editingSpaceName}
              setEditingSpaceName={setEditingSpaceName}
              editingSpaceDescription={editingSpaceDescription}
              setEditingSpaceDescription={setEditingSpaceDescription}
              editingSpaceIconUrl={editingSpaceIconUrl}
              editingSpaceBannerUrl={editingSpaceBannerUrl}
              setEditingSpaceBannerUrl={setEditingSpaceBannerUrl}
              editingSpaceBannerTheme={editingSpaceBannerTheme}
              setEditingSpaceBannerTheme={setEditingSpaceBannerTheme}
              editingSpaceWelcomeChannelId={editingSpaceWelcomeChannelId}
              setEditingSpaceWelcomeChannelId={setEditingSpaceWelcomeChannelId}
              uploadingSpaceIcon={uploadingSpaceIcon}
              uploadingSpaceBanner={uploadingSpaceBanner}
              handleSpaceIconUpload={handleSpaceIconUpload}
              handleRemoveSpaceIcon={handleRemoveSpaceIcon}
              handleSpaceBannerUpload={handleSpaceBannerUpload}
              handleRemoveSpaceBanner={handleRemoveSpaceBanner}
              handleSaveSpaceSettings={handleSaveSpaceSettings}
              spaceChannels={spaceChannels}
              mutedSpaces={mutedSpaces}
              toggleMuteSpace={toggleMuteSpace}
            />
          )}

          {currentTab === 'roles' && (
            <SpaceRolesTab
              editingSpace={editingSpace}
              user={user}
              serverRoles={serverRoles}
              memberRoleMap={memberRoleMap}
              editingSpaceMembers={editingSpaceMembers}
              selectedRoleId={selectedRoleId}
              setSelectedRoleId={setSelectedRoleId}
              handleCreateRole={handleCreateRole}
              handleUpdateRole={handleUpdateRole}
              handleDeleteRole={handleDeleteRole}
              moveRole={moveRole}
              myPermissions={myPerms}
              canManageRole={(role) => canManageRole(editingSpace.id, role)}
              canManageMember={(memberId) => canManageMember(editingSpace.id, memberId)}
              toggleMemberRole={toggleMemberRole}
              profileDisplayName={profileDisplayName}
              displayName={displayName}
              showToast={showToast}
            />
          )}

          {currentTab === 'channels' && (
            <SpaceChannelsTab
              editingSpace={editingSpace}
              spaceChannels={spaceChannels}
              serverRoles={serverRoles}
              editingChannelSettingsId={editingChannelSettingsId}
              setEditingChannelSettingsId={setEditingChannelSettingsId}
              setShowNewChannel={setShowNewChannel}
              setNewChannelCategory={setNewChannelCategory}
              setNewChannelName={setNewChannelName}
              setNewChannelTopic={setNewChannelTopic}
              setNewChannelIsWelcome={setNewChannelIsWelcome}
              welcomeChannelId={editingSpaceWelcomeChannelId || editingSpace.welcome_channel_id || null}
              onToggleWelcomeChannel={handleToggleWelcomeChannel}
              moveChannel={moveChannel}
              deleteChannel={deleteChannel}
              renameChannel={renameChannel}
              updateChannelSettings={updateChannelSettings}
            />
          )}

          {currentTab === 'emojis' && (
            <SpaceEmojisTab
              newEmojiName={newEmojiName}
              setNewEmojiName={setNewEmojiName}
              handleCreateEmoji={handleCreateEmoji}
              handleDeleteEmoji={handleDeleteEmoji}
              uploadingEmoji={uploadingEmoji}
              showToast={showToast}
              serverEmojis={serverEmojis}
            />
          )}

          {currentTab === 'members' && (
            <SpaceMembersTab
              editingSpace={editingSpace}
              editingSpaceMembers={editingSpaceMembers}
              loadingEditingMembers={loadingEditingMembers}
              memberSearchQuery={memberSearchQuery}
              setMemberSearchQuery={setMemberSearchQuery}
              selectedMemberId={selectedMemberId}
              setSelectedMemberId={setSelectedMemberId}
              user={user}
              getUserHighestRole={getUserHighestRole}
              memberRoleMap={memberRoleMap}
              serverRoles={serverRoles}
              canManageRole={(role) => canManageRole(editingSpace.id, role)}
              canManageMember={(memberId) => canManageMember(editingSpace.id, memberId)}
              canKickMember={(memberId) => canKickMember(editingSpace.id, memberId)}
              toggleMemberRole={toggleMemberRole}
              handleRoleChange={handleRoleChange}
              handleKickMember={handleKickMember}
            />
          )}

          {currentTab === 'audit' && (
            <SpaceAuditTab serverAuditLogs={serverAuditLogs} />
          )}

          {currentTab === 'invites' && (
            <SpaceInvitesTab
              editingSpace={editingSpace}
              showToast={showToast}
            />
          )}

          {currentTab === null && (
            <div className="space-settings-tab-pane">
              <div className="space-settings-pane-header">
                <h2>Sem acesso</h2>
                <p>Seus cargos não dão permissão para gerenciar nada neste espaço.</p>
              </div>
            </div>
          )}

          {currentTab === 'danger' && isOwner && (
            <SpaceDangerTab
              spaceName={space.name}
              totals={[
                [(spaceChannels[space.id] ?? []).length, 'canal', 'canais'],
                [editingSpaceMembers.length, 'pessoa', 'pessoas'],
                [serverRoles.filter(r => !r.isEveryone).length, 'cargo', 'cargos'],
                [serverEmojis.length, 'emoji', 'emojis']
              ]} handleDeleteSpace={handleDeleteSpace} />
          )}
        </div>
      </div>

      {facadeDirty && tabAllowed.geral && (
        <div className="est-unsaved" role="status">
          <span>{currentTab === 'geral' ? 'Você tem mudanças sem salvar' : 'A fachada tem mudanças sem salvar'}</span>
          <button type="button" onClick={resetFacade}>Redefinir</button>
          <button type="button" className="save" onClick={() => handleSaveSpaceSettings()}>Salvar</button>
        </div>
      )}

      <nav className="est-dock" aria-label="Seções do espaço">
        {sections.filter(section => tabAllowed[section.id]).map(({ id, label, color, Icon, count, load }) => (
          <button
            key={id}
            type="button"
            className={`est-dock-item ${id} ${currentTab === id ? 'active' : ''}`}
            style={{ '--est-tone': color } as CSSProperties}
            aria-current={currentTab === id ? 'page' : undefined}
            onClick={() => { setActiveSpaceTab(id); load?.() }}
          >
            <span className="est-dock-icon">
              <Icon style={{ width: 20, height: 20 }} />
              {count ? <small>{count}</small> : null}
            </span>
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}
