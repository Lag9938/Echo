// Poses do morcego usadas nas janelas do dia a dia. O desenho base é o de icons/EchoLogo.tsx.
import { BatMascot } from './icons/EchoLogo'

const INK = '#1B1524'
const PAPER = '#FFF6EF'
const HEAD = 'M15 12 L39 31 Q50 27.5 61 31 L85 12 Q93 33 87 51 Q91 55 89 59 Q84 88 50 88 Q16 88 11 59 Q9 55 13 51 Q7 33 15 12 Z'

/** Dois morcegos juntos: a janela de adicionar amigo */
export function PairBats() {
  return (
    <span style={{ display: 'flex', alignItems: 'flex-end' }} aria-hidden="true">
      <span style={{ transform: 'rotate(-10deg)' }}><BatMascot size={60} ear={PAPER} /></span>
      <span style={{ transform: 'rotate(12deg) translateY(6px)', marginLeft: -10 }}><BatMascot size={47} ear="#A78BFA" face="#3A2D4D" /></span>
    </span>
  )
}

/** De cabeça para baixo, pendurado no topo: "em casa". Os olhos e a boca ficam de pé para o sorriso não virar bico. */
export function HangingBat({ size = 54 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" style={{ display: 'block', overflow: 'visible' }}>
      <path d="M40 -4 V16 M60 -4 V16" stroke={INK} strokeWidth="6" strokeLinecap="round" />
      <g transform="translate(0 100) scale(1 -1)">
        <path d={HEAD} fill={INK} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M18 21 L33 33 Q25 36 20 43 Q16 32 18 21 Z" fill={PAPER} />
        <path d="M82 21 L67 33 Q75 36 80 43 Q84 32 82 21 Z" fill={PAPER} />
      </g>
      {[35, 65].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="45" rx="8.5" ry="10" fill={PAPER} />
          <circle cx={x + 1} cy="46.5" r="4.6" fill={INK} />
        </g>
      ))}
      <path d="M40 63 Q50 71 60 63" fill="none" stroke={PAPER} strokeWidth="3.6" strokeLinecap="round" />
    </svg>
  )
}
