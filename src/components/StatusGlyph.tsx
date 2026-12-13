import React from 'react'

export type EchoStatusType = 'online' | 'idle' | 'dnd' | 'invisible' | 'offline' | string

export interface StatusGlyphProps {
  status: EchoStatusType
  size?: number
  className?: string
  style?: React.CSSProperties
  withGlow?: boolean
  /** Quando o ícone está sobre um botão sólido colorido (ex.: pílula ativa), usa tinta escura #1b1524 */
  inverted?: boolean
}

const COLORS = {
  online: '#7bd14b',
  idle: '#ffd166',
  dnd: '#ff5d6c',
  invisible: '#b8aed0'
} as const

const INK = '#1b1524'

// Silhueta simplificada da cabeça do morcego do EchoLogo, desenhada para ficar legível de 13px a 40px
const BAT_HEAD =
  'M4.2 4.5 L9.2 8.8 Q12 8 14.8 8.8 L19.8 4.5 Q21.5 9.5 20.3 13.5 Q19.5 19.8 12 19.8 Q4.5 19.8 3.7 13.5 Q2.5 9.5 4.2 4.5 Z'

/**
 * Selos de status do Echo — Morceguinhos expressivos:
 * Online = acordado · Ausente = cochilando · Não perturbe = focado/bravo · Invisível = contorno fantasma tracejado.
 */
export const StatusGlyph: React.FC<StatusGlyphProps> = ({
  status,
  size = 15,
  className = '',
  style,
  withGlow = false,
  inverted = false
}) => {
  const normStatus = (status || 'offline').toLowerCase()
  const kind: keyof typeof COLORS =
    normStatus === 'online' || normStatus === 'idle' || normStatus === 'dnd' ? normStatus : 'invisible'
  const color = COLORS[kind]
  const fill = inverted ? INK : color
  const detail = inverted ? color : INK

  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    'aria-hidden': true as const,
    className: `status-glyph glyph-${kind} ${className}`.trim(),
    style: {
      flexShrink: 0,
      filter: withGlow && !inverted ? `drop-shadow(0 0 5px ${color})` : undefined,
      ...style
    }
  }

  switch (kind) {
    case 'online':
      // Morceguinho acordado
      return (
        <svg {...common}>
          <path d={BAT_HEAD} fill={fill} />
          <circle cx="9.2" cy="13.2" r="1.85" fill={detail} />
          <circle cx="14.8" cy="13.2" r="1.85" fill={detail} />
        </svg>
      )

    case 'idle':
      // Morceguinho cochilando
      return (
        <svg {...common}>
          <path d={BAT_HEAD} fill={fill} />
          <path d="M7.3 13.2 Q9.2 15.1 11.1 13.2" stroke={detail} strokeWidth="1.9" strokeLinecap="round" fill="none" />
          <path d="M12.9 13.2 Q14.8 15.1 16.7 13.2" stroke={detail} strokeWidth="1.9" strokeLinecap="round" fill="none" />
        </svg>
      )

    case 'dnd':
      // Morceguinho focado / não perturbe
      return (
        <svg {...common}>
          <path d={BAT_HEAD} fill={fill} />
          <path d="M7.4 11.6 L10.9 13.5" stroke={detail} strokeWidth="2.1" strokeLinecap="round" />
          <path d="M16.6 11.6 L13.1 13.5" stroke={detail} strokeWidth="2.1" strokeLinecap="round" />
        </svg>
      )

    default:
      // Morceguinho fantasma (invisível / offline)
      return (
        <svg {...common}>
          <path
            d={BAT_HEAD}
            fill="none"
            stroke={fill}
            strokeWidth="2.3"
            strokeLinejoin="round"
            strokeDasharray="3.3 2.1"
          />
        </svg>
      )
  }
}
