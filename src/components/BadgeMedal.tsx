const INK = '#1B1524'

/** Desenhos das insígnias do perfil, em formato de medalha */
const SYMBOLS: Record<string, (color: string) => React.ReactNode> = {
  owner: () => <path d="M26 62 L22 34 L38 46 L50 26 L62 46 L78 34 L74 62 Z M27 68 H73 V76 H27 Z" />,
  vip: (color) => (
    <>
      <path d="M32 28 H68 L82 45 L50 78 L18 45 Z" />
      <path d="M18 45 H82 M32 28 L42 45 L50 78 L58 45 L68 28" fill="none" stroke={color} strokeWidth="3.5" />
    </>
  ),
  early: () => <path d="M30 22 H38 V80 H30 Z M40 26 C54 18 62 34 78 26 V56 C62 64 54 48 40 56 Z" />,
  gamer: (color) => (
    <>
      <path d="M50 20 L77 30 V50 C77 66 65 76 50 82 C35 76 23 66 23 50 V30 Z" />
      <path d="M50 36 L55 46 L66 47 L58 55 L60 66 L50 60 L40 66 L42 55 L34 47 L45 46 Z" fill={color} />
    </>
  ),
  podcaster: () => (
    <>
      <rect x="40" y="20" width="20" height="38" rx="10" />
      <path d="M28 46 C28 76 72 76 72 46 M50 68 V80 M36 80 H64" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" />
    </>
  )
}

export const BADGE_COLORS: Record<string, string> = {
  owner: '#F5C451',
  vip: '#A78BFA',
  early: '#FF6B52',
  gamer: '#4FC9C0',
  podcaster: '#FF8FB1'
}

export function BadgeMedal({ id, size = 76, color = BADGE_COLORS[id] }: { id: string; size?: number; color?: string }) {
  const symbol = SYMBOLS[id]
  if (!symbol) return null
  return (
    <svg className="badge-medal" width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="48" fill={color} />
      <circle cx="50" cy="50" r="42" fill="none" stroke={INK} strokeWidth="3" strokeDasharray="2 7" strokeLinecap="round" />
      <g fill={INK}>{symbol(color)}</g>
    </svg>
  )
}

/** A mesma insígnia do álbum em miniatura, para ficar ao lado do nome: borda creme, cor cheia e o desenho escuro */
export function BadgeCoin({ id, size = 20 }: { id: string; size?: number }) {
  const symbol = SYMBOLS[id]
  if (!symbol) return null
  const color = BADGE_COLORS[id]
  return (
    <svg className="badge-coin" width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" style={{ flexShrink: 0 }}>
      <circle cx="50" cy="50" r="50" fill="#FFF6EF" />
      <circle cx="50" cy="50" r="42" fill={color} />
      <g fill={INK} transform="translate(13 13.3) scale(0.74)">{symbol(color)}</g>
    </svg>
  )
}
