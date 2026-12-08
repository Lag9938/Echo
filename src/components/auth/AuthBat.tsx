// O morcego grande da tela de login. É o mesmo desenho de icons/EchoLogo.tsx, sem o quadrado de fundo e com os
// dois olhos desenhados abertos e fechados, para ele reagir ao que a pessoa está digitando. Cores em styles/auth.css.

/** wink: parado, piscando como no logo · open: atento ao que está sendo escrito · shut: não espia a senha */
export type BatEyes = 'wink' | 'open' | 'shut'

const HEAD = 'M15 12 L39 31 Q50 27.5 61 31 L85 12 Q93 33 87 51 Q91 55 89 59 Q84 88 50 88 Q16 88 11 59 Q9 55 13 51 Q7 33 15 12 Z'

export function AuthBat({ eyes }: { eyes: BatEyes }) {
  return (
    <svg className="auth-bat" data-eyes={eyes} viewBox="2 6 96 88" role="img" aria-label="Morcego do Echo">
      <path className="bat-head" d={HEAD} strokeWidth="3" strokeLinejoin="round" />
      <path className="bat-ear" d="M18 21 L33 33 Q25 36 20 43 Q16 32 18 21 Z" />
      <path className="bat-ear" d="M82 21 L67 33 Q75 36 80 43 Q84 32 82 21 Z" />
      <g className="bat-left-open">
        <ellipse className="bat-face" cx="35" cy="55" rx="8.5" ry="10" />
        <circle className="bat-pupil" cx="37" cy="56.5" r="4.6" />
        <circle className="bat-face" cx="38.8" cy="54.2" r="1.6" />
      </g>
      <path className="bat-line bat-left-shut" d="M27 56 Q35 48 43 57" strokeWidth="4.5" />
      <g className="bat-right-open">
        <ellipse className="bat-face" cx="65" cy="55" rx="8.5" ry="10" />
        <circle className="bat-pupil" cx="63" cy="56.5" r="4.6" />
        <circle className="bat-face" cx="64.8" cy="54.2" r="1.6" />
      </g>
      <path className="bat-line bat-right-shut" d="M57 57 Q65 48 73 56" strokeWidth="4.5" />
      <path className="bat-line" d="M39 70 Q50 79 62 69" strokeWidth="3.6" />
      <path className="bat-face" d="M53.5 74 L56.5 81 L59.5 72 Z" />
    </svg>
  )
}
