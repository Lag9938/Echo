// Gera todos os ícones do Echo (morcego) a partir de um único desenho.
// Uso: npm run icons  (roda no Electron, que já sabe desenhar SVG; nenhuma dependência extra).
// O mesmo desenho está em src/components/icons/EchoLogo.tsx: ao mudar um, mude o outro.
const { app, BrowserWindow } = require('electron')
const fs = require('node:fs')
const path = require('node:path')

const ROOT = path.join(__dirname, '..')
const CORAL = '#FF6B52'
const INK = '#1B1524'
const PAPER = '#FFF6EF'

const HEAD = 'M15 12 L39 31 Q50 27.5 61 31 L85 12 Q93 33 87 51 Q91 55 89 59 Q84 88 50 88 Q16 88 11 59 Q9 55 13 51 Q7 33 15 12 Z'

// simple: versão para tamanhos pequenos, só silhueta e olhos
function bat(simple) {
  const head = `<path d="${HEAD}" fill="${INK}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`
  if (simple) {
    return head + `<ellipse cx="35" cy="57" rx="9" ry="11" fill="${PAPER}"/><ellipse cx="65" cy="57" rx="9" ry="11" fill="${PAPER}"/>`
  }
  return head + `
<path d="M18 21 L33 33 Q25 36 20 43 Q16 32 18 21 Z" fill="${CORAL}"/>
<path d="M82 21 L67 33 Q75 36 80 43 Q84 32 82 21 Z" fill="${CORAL}"/>
<ellipse cx="35" cy="55" rx="8.5" ry="10" fill="${PAPER}"/>
<circle cx="37" cy="56.5" r="4.6" fill="${INK}"/><circle cx="38.8" cy="54.2" r="1.6" fill="${PAPER}"/>
<path d="M57 57 Q65 48 73 56" fill="none" stroke="${PAPER}" stroke-width="4.5" stroke-linecap="round"/>
<path d="M39 70 Q50 79 62 69" fill="none" stroke="${PAPER}" stroke-width="3.6" stroke-linecap="round"/>
<path d="M53.5 74 L56.5 81 L59.5 72 Z" fill="${PAPER}"/>`
}

// shape: 'tile' (quadrado arredondado), 'circle' ou 'none' (fundo transparente)
function icon(size, { shape = 'tile', scale, simple = size <= 32 } = {}) {
  const s = scale ?? (simple ? 0.92 : 0.8)
  const bg = shape === 'tile' ? `<rect width="100" height="100" rx="23" fill="${CORAL}"/>`
    : shape === 'circle' ? `<circle cx="50" cy="50" r="50" fill="${CORAL}"/>` : ''
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100">${bg}<g transform="translate(50 50) scale(${s}) translate(-50 -50)">${bat(simple)}</g></svg>`
}

// Fundo coral inteiro com o morcego no centro (splash do Android e bloco largo da loja)
function banner(w, h, ratio) {
  const side = Math.round(Math.min(w, h) * ratio)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${CORAL}"/><svg x="${(w - side) / 2}" y="${(h - side) / 2}" width="${side}" height="${side}" viewBox="0 0 100 100">${bat(false)}</svg></svg>`
}

// Arquivo .ico com um PNG por tamanho, para o Windows não precisar reduzir o desenho detalhado
function buildIco(images) {
  const header = Buffer.alloc(6 + images.length * 16)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(images.length, 4)
  let offset = header.length
  images.forEach(({ size, png }, i) => {
    const at = 6 + i * 16
    header.writeUInt8(size % 256, at)
    header.writeUInt8(size % 256, at + 1)
    header.writeUInt16LE(1, at + 4)
    header.writeUInt16LE(32, at + 6)
    header.writeUInt32LE(png.length, at + 8)
    header.writeUInt32LE(offset, at + 12)
    offset += png.length
  })
  return Buffer.concat([header, ...images.map((image) => image.png)])
}

async function main() {
  const win = new BrowserWindow({ show: false })
  await win.loadURL('data:text/html,<meta charset="utf-8">')

  const render = async (svg, w, h = w) => {
    const url = 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64')
    const data = await win.webContents.executeJavaScript(`new Promise((resolve, reject) => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        canvas.width = ${w}; canvas.height = ${h}
        canvas.getContext('2d').drawImage(img, 0, 0, ${w}, ${h})
        resolve(canvas.toDataURL('image/png'))
      }
      img.onerror = () => reject(new Error('SVG inválido'))
      img.src = ${JSON.stringify(url)}
    })`)
    return Buffer.from(data.split(',')[1], 'base64')
  }

  const write = (file, content) => {
    const target = path.join(ROOT, file)
    fs.mkdirSync(path.dirname(target), { recursive: true })
    fs.writeFileSync(target, content)
    console.log('ok', file)
  }
  const png = async (file, svg, w, h) => write(file, await render(svg, w, h))

  // Windows: instalador, janela e bandeja
  await png('assets/echo-icon.png', icon(512), 512)
  await png('assets/echo-tray.png', icon(32), 32)
  const ico = []
  for (const size of [16, 20, 24, 32, 40, 48, 64, 128, 256]) {
    ico.push({ size, png: await render(icon(size), size) })
  }
  write('assets/echo-icon.ico', buildIco(ico))

  // Microsoft Store
  // Os nomes são os que o electron-builder procura em <buildResources>/appx
  for (const [name, size] of [['StoreLogo', 50], ['Square44x44Logo', 44], ['Square150x150Logo', 150]]) {
    await png(`assets/store/appx/${name}.png`, icon(size, { simple: false }), size)
  }
  await png('assets/store/appx/Wide310x150Logo.png', banner(310, 150, 0.8), 310, 150)

  // App (favicon e notificações) e site
  write('public/favicon.svg', icon(64, { simple: true }) + '\n')
  await png('public/echo-icon.png', icon(256), 256)
  await png('docs/assets/echo-icon.png', icon(512), 512)

  // Android
  const res = 'android/app/src/main/res'
  for (const [density, factor] of Object.entries({ mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 })) {
    const legacy = 48 * factor
    const adaptive = 108 * factor
    await png(`${res}/mipmap-${density}/ic_launcher.png`, icon(legacy, { simple: false }), legacy)
    await png(`${res}/mipmap-${density}/ic_launcher_round.png`, icon(legacy, { shape: 'circle', scale: 0.72, simple: false }), legacy)
    // O Android recorta as bordas: o morcego fica dentro da área segura central
    await png(`${res}/mipmap-${density}/ic_launcher_foreground.png`, icon(adaptive, { shape: 'none', scale: 0.58, simple: false }), adaptive)
  }
  write(`${res}/values/ic_launcher_background.xml`, `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">${CORAL}</color>
</resources>
`)
  const splashes = {
    drawable: [480, 320],
    'drawable-land-mdpi': [480, 320], 'drawable-land-hdpi': [800, 480], 'drawable-land-xhdpi': [1280, 720],
    'drawable-land-xxhdpi': [1600, 960], 'drawable-land-xxxhdpi': [1920, 1280],
    'drawable-port-mdpi': [320, 480], 'drawable-port-hdpi': [480, 800], 'drawable-port-xhdpi': [720, 1280],
    'drawable-port-xxhdpi': [960, 1600], 'drawable-port-xxxhdpi': [1280, 1920],
  }
  for (const [folder, [w, h]] of Object.entries(splashes)) {
    await png(`${res}/${folder}/splash.png`, banner(w, h, 0.4), w, h)
  }
}

app.whenReady().then(main).then(
  () => app.exit(0),
  (error) => { console.error(error); app.exit(1) },
)
