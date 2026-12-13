import React from 'react'
import { AvatarDecoration } from './AvatarDecoration'
import { StatusGlyph } from './StatusGlyph'

interface DecoratedAvatarProps {
  avatarUrl?: string | null
  displayName?: string
  decorationId?: string | null
  size?: number
  status?: 'online' | 'idle' | 'dnd' | 'offline' | 'invisible'
  isSpeaking?: boolean
  className?: string
  style?: React.CSSProperties
  onClick?: () => void
  title?: string
}

export function DecoratedAvatar({
  avatarUrl,
  displayName = 'U',
  decorationId,
  size = 40,
  status,
  isSpeaking,
  className = '',
  style,
  onClick,
  title
}: DecoratedAvatarProps) {
  const initial = (displayName || 'U').slice(0, 1).toUpperCase()

  return (
    <div
      className={`echo-decorated-avatar-wrap ${className}`}
      onClick={onClick}
      title={title}
      style={{
        position: 'relative',
        width: `${size}px`,
        height: `${size}px`,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        ...style
      }}
    >
      {/* Speaking Glow Ring */}
      {isSpeaking && (
        <div
          className="avatar-speaking-indicator"
          style={{
            position: 'absolute',
            inset: '-3px',
            borderRadius: '50%',
            boxShadow: '0 0 0 2px #22c55e, 0 0 10px rgba(34, 197, 94, 0.6)',
            zIndex: 1,
            pointerEvents: 'none',
            animation: 'avatar-speak-pulse 1s infinite alternate'
          }}
        />
      )}

      {/* Inner Avatar Base (circle) */}
      <div
        className="echo-avatar-core"
        style={{
          width: '100%',
          height: '100%',
          borderRadius: '50%',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #374151, #1f2937)',
          color: '#f9fafb',
          fontWeight: 600,
          fontSize: `${Math.max(12, Math.round(size * 0.42))}px`,
          userSelect: 'none',
          position: 'relative',
          zIndex: 0
        }}
      >
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={displayName}
            loading="lazy"
            decoding="async"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover'
            }}
          />
        ) : (
          <span>{initial}</span>
        )}
      </div>

      {/* Overlaid Animated Decoration */}
      {decorationId && decorationId !== 'none' && (
        <AvatarDecoration decorationId={decorationId} />
      )}

      {/* Status Dot */}
      {status && status !== 'invisible' && (
        <span
          className={`echo-avatar-status-dot status-${status}`}
          style={{
            position: 'absolute',
            bottom: '-2px',
            right: '-2px',
            width: `${Math.max(16, Math.round(size * 0.34))}px`,
            height: `${Math.max(16, Math.round(size * 0.34))}px`,
            borderRadius: '50%',
            backgroundColor:
              status === 'online' ? '#7bd14b' :
              status === 'idle' ? '#ffd166' :
              status === 'dnd' ? '#ff5d6c' : '#231c30',
            border: '2px solid #17131f',
            zIndex: 3,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: status === 'online' ? '0 0 8px rgba(123, 209, 75, 0.42)' : '0 2px 6px rgba(0, 0, 0, 0.45)'
          }}
        >
          <StatusGlyph
            status={status}
            size={Math.max(11, Math.round(size * 0.24))}
            inverted={status !== 'offline'}
          />
        </span>
      )}
    </div>
  )
}
