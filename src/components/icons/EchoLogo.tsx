// Logo do Echo: o morcego no quadrado coral. As cores são da marca e não mudam com o tema.
// O mesmo desenho está em scripts/generate-icons.cjs (ícones do sistema): ao mudar um, mude o outro.
const CORAL = '#FF6B52'
const INK = '#1B1524'
const PAPER = '#FFF6EF'

const HEAD = 'M15 12 L39 31 Q50 27.5 61 31 L85 12 Q93 33 87 51 Q91 55 89 59 Q84 88 50 88 Q16 88 11 59 Q9 55 13 51 Q7 33 15 12 Z'

export function EchoLogo({ className, style, size = 32 }: { className?: string; style?: React.CSSProperties; size?: number }) {
  // Em tamanhos pequenos os detalhes viram borrão: ficam só a silhueta e os olhos
  const simple = size <= 20
  return (
    <svg className={className} style={style} width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <rect width="100" height="100" rx="23" fill={CORAL} />
      <g transform={`translate(50 50) scale(${simple ? 0.92 : 0.8}) translate(-50 -50)`}>
        <path d={HEAD} fill={INK} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        {simple ? (
          <>
            <ellipse cx="35" cy="57" rx="9" ry="11" fill={PAPER} />
            <ellipse cx="65" cy="57" rx="9" ry="11" fill={PAPER} />
          </>
        ) : (
          <>
            <path d="M18 21 L33 33 Q25 36 20 43 Q16 32 18 21 Z" fill={CORAL} />
            <path d="M82 21 L67 33 Q75 36 80 43 Q84 32 82 21 Z" fill={CORAL} />
            <ellipse cx="35" cy="55" rx="8.5" ry="10" fill={PAPER} />
            <circle cx="37" cy="56.5" r="4.6" fill={INK} />
            <circle cx="38.8" cy="54.2" r="1.6" fill={PAPER} />
            <path d="M57 57 Q65 48 73 56" fill="none" stroke={PAPER} strokeWidth="4.5" strokeLinecap="round" />
            <path d="M39 70 Q50 79 62 69" fill="none" stroke={PAPER} strokeWidth="3.6" strokeLinecap="round" />
            <path d="M53.5 74 L56.5 81 L59.5 72 Z" fill={PAPER} />
          </>
        )}
      </g>
    </svg>
  )
}

/** O morcego solto (sem o quadrado), usado como mascote. `sleeping` fecha os olhos (offline); `awake` abre os dois, rindo (online). */
export function BatMascot({ className, size = 48, sleeping = false, awake = false, face = INK, eye = PAPER, ear = CORAL }: {
  className?: string
  size?: number
  sleeping?: boolean
  awake?: boolean
  face?: string
  eye?: string
  ear?: string
}) {
  return (
    <svg className={className} width={size} height={Math.round(size * 0.955)} viewBox="5 6 90 86" aria-hidden="true">
      <path d={HEAD} fill={face} stroke={face} strokeWidth="3" strokeLinejoin="round" />
      <path d="M18 21 L33 33 Q25 36 20 43 Q16 32 18 21 Z" fill={ear} />
      <path d="M82 21 L67 33 Q75 36 80 43 Q84 32 82 21 Z" fill={ear} />
      {awake ? (
        <>
          {[34, 66].map((x) => (
            <g key={x}>
              <ellipse cx={x} cy="54" rx="10.5" ry="12" fill={eye} />
              <circle cx={x} cy="56" r="6" fill={INK} />
              <circle cx={x + 2.5} cy="53" r="2.2" fill={eye} />
            </g>
          ))}
          <path d="M37 71 Q50 74 63 71 Q60 85 50 85 Q40 85 37 71 Z" fill={INK} />
          <path d="M41 72 L44.5 78 L48 73 Z M52 73 L55.5 78 L59 72 Z" fill={eye} />
        </>
      ) : sleeping ? (
        <g fill="none" stroke={eye} strokeLinecap="round">
          <path d="M27 55 Q35 63 43 55" strokeWidth="4.5" />
          <path d="M57 55 Q65 63 73 55" strokeWidth="4.5" />
          <path d="M45 73 Q50 76 55 73" strokeWidth="3.6" />
        </g>
      ) : (
        <>
          <ellipse cx="35" cy="55" rx="8.5" ry="10" fill={eye} />
          <circle cx="37" cy="56.5" r="4.6" fill={face} />
          <circle cx="38.8" cy="54.2" r="1.6" fill={eye} />
          <path d="M57 57 Q65 48 73 56" fill="none" stroke={eye} strokeWidth="4.5" strokeLinecap="round" />
          <path d="M39 70 Q50 79 62 69" fill="none" stroke={eye} strokeWidth="3.6" strokeLinecap="round" />
          <path d="M53.5 74 L56.5 81 L59.5 72 Z" fill={eye} />
        </>
      )}
    </svg>
  )
}

/** O morcego de fone e microfone, rindo: é o da janela de chamar a galera. `accent` pinta o miolo das orelhas. */
export function HeadsetBat({ className, size = 104, accent = CORAL }: { className?: string; size?: number; accent?: string }) {
  return (
    <svg className={className} width={size} height={Math.round(size * 0.885)} viewBox="-4 0 108 96" aria-hidden="true">
      <path d={HEAD} fill={INK} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M18 21 L33 33 Q25 36 20 43 Q16 32 18 21 Z" fill={accent} />
      <path d="M82 21 L67 33 Q75 36 80 43 Q84 32 82 21 Z" fill={accent} />
      {[34, 66].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="54" rx="10.5" ry="12" fill={PAPER} />
          <circle cx={x + 1} cy="56" r="6" fill={INK} />
          <circle cx={x + 3.5} cy="53" r="2.2" fill={PAPER} />
        </g>
      ))}
      <path d="M38 71 Q50 80 62 71" fill="none" stroke={PAPER} strokeWidth="3.6" strokeLinecap="round" />
      <path d="M43 74 L46 81 L49 76 Z M51 76 L54 81 L57 74 Z" fill={PAPER} />
      <path d="M8 56 C2 -4 98 -4 92 56" fill="none" stroke={PAPER} strokeWidth="6" strokeLinecap="round" />
      <rect x="-1" y="45" width="18" height="30" rx="9" fill={PAPER} />
      <rect x="83" y="45" width="18" height="30" rx="9" fill={PAPER} />
      <path d="M8 72 Q8 92 34 87" fill="none" stroke={PAPER} strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="38" cy="86" rx="7" ry="5" fill={PAPER} />
    </svg>
  )
}
