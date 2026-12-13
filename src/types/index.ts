import type { User } from '@supabase/supabase-js'
import type { VoiceParticipant } from '../lib/useVoiceChannel'

// Chaves iguais às do banco (space_permission_keys em migration_11_discord_roles.sql)
export interface RolePermissions {
  administrator?: boolean;
  viewChannels?: boolean;
  manageChannels?: boolean;
  manageRoles?: boolean;
  manageEmojis?: boolean;
  viewAuditLog?: boolean;
  manageSpace?: boolean;
  createInvite?: boolean;
  kickMembers?: boolean;
  sendMessages?: boolean;
  sendInAnnouncementChannels?: boolean;
  attachFiles?: boolean;
  manageMessages?: boolean;
  connect?: boolean;
  speak?: boolean;
  muteMembers?: boolean;
  moveMembers?: boolean;
  disconnectMembers?: boolean;
}

export interface ServerRole {
  id: string;
  name: string;
  color: string;
  /** 0 é o topo da hierarquia */
  position: number;
  permissions: RolePermissions;
  /** Atribuído automaticamente a quem entra no espaço */
  isDefault?: boolean;
  /** Cargo @everyone: vale para todos os membros, sem atribuição */
  isEveryone?: boolean;
  /** Exibir os membros separadamente na lista de membros */
  hoist?: boolean;
}

export interface ServerAuditLog {
  id: string;
  timestamp: string;
  author_name: string;
  action: string;
  details?: string;
}

export interface ServerEmoji {
  id: string;
  name: string;
  url: string;
  created_at: string;
  creator_id?: string;
}

export interface PinnedMessage {
  id: string;
  channel_id: string;
  message_id: string;
  body: string;
  author_name: string;
  author_avatar?: string;
  created_at: string;
  pinned_at: string;
  pinned_by_name: string;
  attachment_url?: string;
  attachment_type?: string;
}

export interface Space { 
  id: string; 
  name: string; 
  description: string; 
  creator_id: string; 
  created_at?: string;
  icon_url?: string | null;
  banner_url?: string | null;
  banner_theme?: string | null;
  welcome_channel_id?: string | null;
  member_count?: number;
  roles?: ServerRole[];
  emojis?: ServerEmoji[];
}

export interface Channel { 
  id: string; 
  name: string; 
  type: 'text' | 'voice'; 
  space_id: string;
  topic?: string;
  position?: number;
  is_announcement?: boolean;
  user_limit?: number;
  slowmode_seconds?: number;
  category?: string;
  is_private?: boolean;
  allowed_role_ids?: string[];
}

export interface Message { 
  id: string; 
  tempId?: string;
  channel_id?: string;
  body: string; 
  created_at: string; 
  author_id: string; 
  profile?: { display_name: string; avatar_url?: string; avatar_decoration?: string | null; profile_effect?: string | null; is_premium?: boolean; premium_until?: string | null };
  attachment_url?: string;
  attachment_type?: string;
  status?: 'sending' | 'sent' | 'failed';
  reply_to_message_id?: string | null;
  /** Resposta de tópico: id da mensagem-raiz. null/ausente = mensagem comum do canal */
  thread_root_id?: string | null;
  is_edited?: boolean;
  message_type?: string;
  updated_at?: string;
}

export interface DirectMessage {
  id: string;
  sender_id: string;
  receiver_id: string;
  body: string;
  attachment_url?: string;
  attachment_type?: string;
  created_at: string;
  read_at?: string | null;
}

export interface Toast {
  id: string;
  title: string;
  message: string;
  type?: 'info' | 'message' | 'friend' | 'mention' | 'voice' | 'success' | 'warning' | 'error';
  data?: any;
  avatarUrl?: string;
  avatarDecoration?: string | null;
  badgeLabel?: string;
  duration?: number;
  timestamp?: number;
  onClick?: () => void;
  onQuickReply?: (replyText: string) => void | Promise<void>;
  /** Botão de ação do aviso (ex.: "Desfazer" ao excluir uma mensagem) */
  actionLabel?: string;
  onAction?: () => void;
}

export interface FriendshipRequest {
  id: string
  user: { id: string; display_name: string; avatar_url?: string; avatar_decoration?: string | null; profile_effect?: string | null; is_premium?: boolean; premium_until?: string | null }
  status: 'pending' | 'accepted'
  initiatorId: string
}

export interface SavedMessageItem {
  id: string;
  sourceType: 'channel' | 'dm';
  sourceName: string;
  spaceId?: string;
  channelId?: string;
  dmUserId?: string;
  authorName: string;
  authorAvatar?: string;
  authorId: string;
  body: string;
  attachmentUrl?: string;
  attachmentType?: string;
  createdAt: string;
  savedAt: number;
}

export interface MemberProfileModalProps {
  inspectedMember: {
    user: { 
      id: string; 
      display_name: string; 
      avatar_url?: string; 
      avatar_decoration?: string | null; 
      profile_effect?: string | null; 
      is_premium?: boolean; 
      premium_until?: string | null;
      banner_url?: string | null;
      banner_preset?: string | null;
      bio?: string | null;
      pronouns?: string | null;
      custom_status?: string | null;
    }
    joined_at?: string
    roleName?: string
    roleColor?: string
    roles?: ServerRole[]
    bannerCustom?: string | null
    bannerPreset?: string | null
  }
  onClose: () => void
  currentUser: User | null
  isOnline: boolean
  userPresenceStatus: string
  validCustomStatus: string | null
  memberClanTag: string | null
  memberClanTagColor: string
  activeGame: string | null
  activeGameStartedAt?: number | null
  isVoiceUser: boolean
  voiceChannelName?: string
  isServerOwner: boolean
  avatarDecoration?: string | null
  profileEffect?: string | null
  bannerCustom?: string | null
  bannerPreset?: string | null
  onOpenDM: (targetId: string) => void
  onAdjustVolume?: (peer: VoiceParticipant) => void
  voicePeer?: VoiceParticipant
  showToast: (title: string, message: string, type?: 'info' | 'message' | 'friend') => void
  friendships?: FriendshipRequest[]
  spaces?: Space[]
  onAddFriend?: (targetUserId: string, targetName: string) => Promise<void>
  onAcceptFriend?: (friendshipId: string) => Promise<void>
  onBlockUser?: (targetId: string, targetName: string) => Promise<void>
  onUnblockUser?: (targetId: string, targetName: string) => Promise<void>
  blockedUserIds?: Set<string>
  setPage?: (page: Page) => void
}

export type Page = 'Amigos' | 'Mensagens' | 'Servidores' | 'Descobrir' | 'Configurações' | 'Loja'

// ── GROUP DMs ──────────────────────────────────────────────

export interface GroupChatMember {
  id: string
  group_chat_id: string
  user_id: string
  joined_at: string
  profile?: {
    display_name: string
    avatar_url?: string
    avatar_decoration?: string | null
  }
}

export interface GroupChat {
  id: string
  name: string
  creator_id: string
  avatar_url?: string | null
  created_at: string
  members?: GroupChatMember[]
}

export interface GroupMessage {
  id: string
  group_chat_id: string
  sender_id: string
  body: string
  attachment_url?: string
  attachment_type?: string
  created_at: string
  profile?: {
    display_name: string
    avatar_url?: string
  }
}
