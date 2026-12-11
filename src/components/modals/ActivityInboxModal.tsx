import { useState, useMemo, useEffect, memo } from 'react'
import type { NotificationHistoryItem } from '../../hooks/useEchoToasts'
import {
  BellOffIcon,
  HashtagIcon,
  UserIcon,
  UsersIcon,
  HeadphonesIcon,
  TrashIcon,
  CheckIcon,
  XIcon
} from '../icons'

export interface ActivityInboxModalProps {
  isOpen: boolean
  onClose: () => void
  notifications: NotificationHistoryItem[]
  onJumpToNotification: (item: NotificationHistoryItem) => void
  onMarkAllAsRead: () => void
  onClearHistory: () => void
}

function formatRelativeTime(isoString: string): string {
  try {
    const diffMs = Date.now() - new Date(isoString).getTime()
    const diffSec = Math.floor(diffMs / 1000)
    if (diffSec < 60) return 'agora'
    const diffMin = Math.floor(diffSec / 60)
    if (diffMin < 60) return `há ${diffMin} min`
    const diffHours = Math.floor(diffMin / 60)
    if (diffHours < 24) return `há ${diffHours}h`
    const diffDays = Math.floor(diffHours / 24)
    return `há ${diffDays}d`
  } catch {
    return 'recente'
  }
}

/** Em que bloco do dia a notificação entra: hoje, ontem ou antes */
function dayGroup(isoString: string, now = new Date()): 'Hoje' | 'Ontem' | 'Antes' {
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return 'Antes'
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const day = 24 * 60 * 60 * 1000
  const time = date.getTime()
  if (time >= startOfToday) return 'Hoje'
  if (time >= startOfToday - day) return 'Ontem'
  return 'Antes'
}

const GROUP_ORDER = ['Hoje', 'Ontem', 'Antes'] as const

export const ActivityInboxModal = memo(function ActivityInboxModal({
  isOpen,
  onClose,
  notifications,
  onJumpToNotification,
  onMarkAllAsRead,
  onClearHistory
}: ActivityInboxModalProps) {
  const [activeTab, setActiveTab] = useState<'all' | 'mentions' | 'dms' | 'friends'>('all')

  const filteredNotifications = useMemo(() => {
    return notifications.filter((item) => {
      if (activeTab === 'mentions') {
        return item.type === 'mention' || item.data?.type === 'channel'
      }
      if (activeTab === 'dms') {
        return item.type === 'message' || item.data?.type === 'dm' || item.data?.type === 'group'
      }
      if (activeTab === 'friends') {
        return item.type === 'friend' || item.data?.type === 'friend'
      }
      return true
    })
  }, [notifications, activeTab])

  const groups = useMemo(() => {
    const byGroup = new Map<string, NotificationHistoryItem[]>()
    filteredNotifications.forEach((item) => {
      const key = dayGroup(item.createdAt)
      byGroup.set(key, [...(byGroup.get(key) ?? []), item])
    })
    return GROUP_ORDER.filter((key) => byGroup.has(key)).map((key) => ({ key, items: byGroup.get(key) ?? [] }))
  }, [filteredNotifications])

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const unreadCount = notifications.filter((n) => !n.read).length
  const mentionsCount = notifications.filter((n) => n.type === 'mention' || n.data?.type === 'channel').length
  const dmsCount = notifications.filter((n) => n.type === 'message' || n.data?.type === 'dm' || itemIsGroup(n)).length
  const friendsCount = notifications.filter((n) => n.type === 'friend').length

  function itemIsGroup(n: NotificationHistoryItem): boolean {
    return n.data?.type === 'group'
  }

  const tabs = [
    { id: 'all', label: 'Todas', count: notifications.length },
    { id: 'mentions', label: 'Menções', count: mentionsCount },
    { id: 'dms', label: 'Mensagens', count: dmsCount },
    { id: 'friends', label: 'Amizades', count: friendsCount }
  ] as const

  return (
    <div
      className="screen-picker-overlay confirm-modal-overlay inbox-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Central de Notificações"
    >
      <div className="activity-inbox-modal-card inbox-card" onClick={(e) => e.stopPropagation()}>
        <div className="inbox-head">
          <h3 className="inbox-title">Notificações</h3>
          {unreadCount > 0 && (
            <span className="inbox-new-pill">
              {unreadCount} nova{unreadCount > 1 ? 's' : ''}
            </span>
          )}
          <button type="button" className="inbox-close" onClick={onClose} title="Fechar" aria-label="Fechar">
            <XIcon style={{ width: '18px', height: '18px' }} />
          </button>
        </div>

        <div className="inbox-tabs" role="tablist">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`tab-filter-btn inbox-tab${activeTab === tab.id ? ' active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
              <span className="inbox-tab-count">{tab.count}</span>
            </button>
          ))}
        </div>

        <div className="inbox-list">
          {filteredNotifications.length === 0 ? (
            <div className="inbox-empty">
              <div className="inbox-empty-icon">
                <BellOffIcon style={{ width: '24px', height: '24px' }} />
              </div>
              <strong>Tudo em dia!</strong>
              <span>Nenhuma notificação nesta categoria no momento.</span>
            </div>
          ) : (
            groups.map((group) => (
              <section key={group.key} className="inbox-group">
                <span className="inbox-group-title">{group.key}</span>
                {group.items.map((item) => {
                  const isMention = item.type === 'mention' || item.data?.type === 'channel'
                  const isFriend = item.type === 'friend'
                  const isVoice = item.type === 'voice'
                  const kind = isMention ? 'mention' : isFriend ? 'friend' : isVoice ? 'voice' : 'other'
                  const kindIcon = isMention ? (
                    <HashtagIcon style={{ width: '18px', height: '18px' }} />
                  ) : isFriend ? (
                    <UserIcon style={{ width: '18px', height: '18px' }} />
                  ) : isVoice ? (
                    <HeadphonesIcon style={{ width: '18px', height: '18px' }} />
                  ) : (
                    <UsersIcon style={{ width: '18px', height: '18px' }} />
                  )

                  return (
                    <div
                      key={item.id}
                      role="button"
                      tabIndex={0}
                      className={`inbox-item-row inbox-item${item.read ? '' : ' unread'}`}
                      onClick={() => {
                        onJumpToNotification(item)
                        onClose()
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          onJumpToNotification(item)
                          onClose()
                        }
                      }}
                    >
                      <div className="inbox-avatar">
                        {item.avatarUrl ? (
                          <>
                            <img src={item.avatarUrl} alt={item.title} />
                            <span className={`inbox-badge ${kind}`}>{kindIcon}</span>
                          </>
                        ) : (
                          <span className={`inbox-kind ${kind}`}>{kindIcon}</span>
                        )}
                      </div>
                      <div className="inbox-body">
                        <span className="inbox-item-title">{item.title}</span>
                        <p className="inbox-item-text">{item.message}</p>
                      </div>
                      <span className="inbox-time">{formatRelativeTime(item.createdAt)}</span>
                    </div>
                  )
                })}
              </section>
            ))
          )}
        </div>

        {notifications.length > 0 && (
          <div className="inbox-foot">
            {unreadCount > 0 && (
              <button type="button" className="inbox-mark" onClick={onMarkAllAsRead}>
                <CheckIcon style={{ width: '17px', height: '17px' }} />
                Marcar lidas
              </button>
            )}
            <button type="button" className="inbox-clear" onClick={onClearHistory} title="Limpar histórico">
              <TrashIcon style={{ width: '15px', height: '15px' }} />
              Limpar
            </button>
          </div>
        )}
      </div>
    </div>
  )
})
