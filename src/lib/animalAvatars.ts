// Avatares prontos do Echo: bichos no mesmo traço do morcego (um olho aberto, o outro piscando e a presa).
// São desenhos próprios; ao escolher, viram um PNG enviado como qualquer foto de perfil.
const INK = '#1B1524'
const PAPER = '#FFF6EF'

const shape = (d: string, fill: string) => `<path d="${d}" fill="${fill}" stroke="${fill}" stroke-width="3" stroke-linejoin="round"/>`
const dot = (cx: number, cy: number, rx: number, ry: number, fill: string) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}"/>`
const line = (d: string, color: string, width: number) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`

/** Olho aberto à esquerda e piscadinha à direita, como no logo */
const eyes = (light: string, pupil: string, y = 55) =>
  dot(35, y, 8.5, 10, light) + dot(37, y + 1.5, 4.6, 4.6, pupil) + dot(38.8, y - 0.8, 1.6, 1.6, light) + line(`M57 ${y + 2} Q65 ${y - 7} 73 ${y + 1}`, light === PAPER ? PAPER : pupil, 4.5)
/** Sorriso torto com uma presa */
const smile = (color: string, y = 70) => line(`M39 ${y} Q50 ${y + 9} 62 ${y - 1}`, color, 3.6) + `<path d="M53.5 ${y + 4} L56.5 ${y + 11} L59.5 ${y + 2} Z" fill="${color}"/>`

const BAT_HEAD = 'M15 12 L39 31 Q50 27.5 61 31 L85 12 Q93 33 87 51 Q91 55 89 59 Q84 88 50 88 Q16 88 11 59 Q9 55 13 51 Q7 33 15 12 Z'
const ROUND_HEAD = 'M50 24 C76 24 90 40 90 58 C90 78 73 89 50 89 C27 89 10 78 10 58 C10 40 24 24 50 24 Z'

interface Animal {
  id: string
  label: string
  background: string
  art: string
}

const ANIMALS: Animal[] = [
  {
    id: 'morcego',
    label: 'Morcego',
    background: '#FF6B52',
    art:
      shape(BAT_HEAD, INK) +
      '<path d="M18 21 L33 33 Q25 36 20 43 Q16 32 18 21 Z M82 21 L67 33 Q75 36 80 43 Q84 32 82 21 Z" fill="#FF6B52"/>' +
      eyes(PAPER, INK) + smile(PAPER)
  },
  {
    id: 'raposa',
    label: 'Raposa',
    background: '#4FC9C0',
    art:
      shape('M14 10 L40 30 Q50 27 60 30 L86 10 Q92 34 88 50 L94 62 Q76 70 66 82 Q58 90 50 90 Q42 90 34 82 Q24 70 6 62 L12 50 Q8 34 14 10 Z', '#FF8A3D') +
      '<path d="M19 20 L33 32 Q25 35 20 42 Z M81 20 L67 32 Q75 35 80 42 Z" fill="#1B1524"/>' +
      `<path d="M8 62 Q30 60 42 70 Q50 66 58 70 Q70 60 92 62 Q74 72 66 82 Q58 90 50 90 Q42 90 34 82 Q26 72 8 62 Z" fill="${PAPER}"/>` +
      eyes(PAPER, INK, 52) + dot(50, 67, 5, 3.6, INK) + smile(INK, 74)
  },
  {
    id: 'gato',
    label: 'Gato',
    background: '#A78BFA',
    art:
      shape('M18 16 L40 29 Q50 26 60 29 L82 16 Q86 32 84 42 Q90 50 90 60 C90 79 73 89 50 89 C27 89 10 79 10 60 Q10 50 16 42 Q14 32 18 16 Z', INK) +
      '<path d="M22 24 L34 31 Q27 34 23 39 Z M78 24 L66 31 Q73 34 77 39 Z" fill="#FF8FB1"/>' +
      eyes(PAPER, INK) + '<path d="M46 65 L54 65 L50 70 Z" fill="#FF8FB1"/>' + smile(PAPER, 73) +
      line('M24 66 L5 63 M24 72 L7 76 M76 66 L95 63 M76 72 L93 76', PAPER, 2.2)
  },
  {
    id: 'coruja',
    label: 'Coruja',
    background: '#F5C451',
    art:
      shape('M16 12 L36 27 Q50 23 64 27 L84 12 Q82 28 86 38 Q92 48 92 58 C92 79 74 90 50 90 C26 90 8 79 8 58 Q8 48 14 38 Q18 28 16 12 Z', '#7A4B32') +
      dot(34, 53, 18, 19, PAPER) + dot(66, 53, 18, 19, PAPER) +
      dot(35, 54, 8, 9, INK) + dot(38, 50.5, 2.6, 2.6, PAPER) + line('M57 56 Q66 46 75 55', INK, 4.8) +
      '<path d="M43 66 L57 66 L50 79 Z" fill="#FF8A3D"/>'
  },
  {
    id: 'sapo',
    label: 'Sapo',
    background: '#FF8FB1',
    art:
      dot(30, 34, 18, 18, '#6FBF4A') + dot(70, 34, 18, 18, '#6FBF4A') + dot(50, 62, 43, 28, '#6FBF4A') +
      dot(30, 34, 11, 12, PAPER) + dot(32, 36, 6, 6.5, INK) + dot(34.5, 33, 2, 2, PAPER) + line('M61 37 Q70 26 79 36', INK, 4.8) +
      line('M26 66 Q50 84 74 64', INK, 4) + `<path d="M56 74 L60 82 L64 71 Z" fill="${PAPER}"/>` +
      dot(18, 62, 6, 4, '#FF8FB1') + dot(82, 62, 6, 4, '#FF8FB1')
  },
  {
    id: 'panda',
    label: 'Panda',
    background: '#8FB8FF',
    art:
      dot(23, 31, 14, 14, INK) + dot(77, 31, 14, 14, INK) + shape(ROUND_HEAD, PAPER) +
      '<ellipse cx="34" cy="54" rx="13" ry="16" fill="#1B1524" transform="rotate(30 34 54)"/><ellipse cx="66" cy="54" rx="13" ry="16" fill="#1B1524" transform="rotate(-30 66 54)"/>' +
      dot(36, 53, 6, 7, PAPER) + dot(37, 54, 3.4, 3.4, INK) + line('M59 56 Q66 48 73 55', PAPER, 4) +
      dot(50, 68, 5.5, 4, INK) + smile(INK, 75)
  },
  {
    id: 'coelho',
    label: 'Coelho',
    background: '#E0566B',
    art:
      '<ellipse cx="33" cy="24" rx="10" ry="24" fill="#FFF6EF" transform="rotate(-12 33 24)"/><ellipse cx="67" cy="24" rx="10" ry="24" fill="#FFF6EF" transform="rotate(12 67 24)"/>' +
      '<ellipse cx="33" cy="24" rx="4.5" ry="17" fill="#FF8FB1" transform="rotate(-12 33 24)"/><ellipse cx="67" cy="24" rx="4.5" ry="17" fill="#FF8FB1" transform="rotate(12 67 24)"/>' +
      dot(50, 64, 36, 28, PAPER) +
      dot(35, 58, 7, 9, INK) + dot(37, 55, 2.4, 2.4, PAPER) + line('M57 60 Q65 51 73 59', INK, 4.5) +
      '<path d="M46 68 L54 68 L50 73 Z" fill="#FF8FB1"/>' + line('M42 77 Q50 83 58 76', INK, 3.4) + `<path d="M46 80 H54 V87 H46 Z" fill="${PAPER}" stroke="${INK}" stroke-width="2"/>`
  },
  {
    id: 'urso',
    label: 'Urso',
    background: '#7BD14B',
    art:
      dot(22, 31, 14, 14, '#9A6240') + dot(78, 31, 14, 14, '#9A6240') + dot(22, 31, 6.5, 6.5, '#E0A77B') + dot(78, 31, 6.5, 6.5, '#E0A77B') +
      shape(ROUND_HEAD, '#9A6240') + dot(50, 73, 20, 14, '#E0A77B') + eyes(PAPER, INK) + dot(50, 66, 6, 4.2, INK) + smile(INK, 74)
  }
]

const svg = (a: Animal) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 100 100"><rect width="100" height="100" fill="${a.background}"/><g transform="translate(50 52) scale(0.74) translate(-50 -50)">${a.art}</g></svg>`

export const ANIMAL_AVATARS = ANIMALS.map((a) => ({ id: a.id, label: a.label, src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg(a))}` }))

/** Transforma o desenho num arquivo PNG, para subir como uma foto de perfil comum */
export function animalAvatarFile(id: string, src: string, size = 512): Promise<File> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = size
      const context = canvas.getContext('2d')
      if (!context) return reject(new Error('Não foi possível desenhar o avatar.'))
      context.drawImage(image, 0, 0, size, size)
      canvas.toBlob((blob) => (blob ? resolve(new File([blob], `${id}.png`, { type: 'image/png' })) : reject(new Error('Não foi possível gerar o avatar.'))), 'image/png')
    }
    image.onerror = () => reject(new Error('Não foi possível carregar o avatar.'))
    image.src = src
  })
}
