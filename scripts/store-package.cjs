// Gera o pacote da Microsoft Store (dist-desktop/EchoLobby-<versão>.appx).
// Uso: npm run store:package. O pacote vai sem assinatura: quem assina é a Store.
const { execSync, execFileSync } = require('node:child_process')
const { cpSync, existsSync, mkdtempSync, readdirSync, rmSync } = require('node:fs')
const os = require('node:os')
const path = require('node:path')

const root = path.resolve(__dirname, '..')
const { version } = require('../package.json')
const output = path.join('dist-desktop', `EchoLobby-${version}.appx`)
const mapping = path.join('dist-desktop', '__appx-x64', 'mapping.txt')
process.chdir(root)
rmSync(output, { force: true })
rmSync(mapping, { force: true })

try {
  execSync('npx electron-builder --win appx --x64 --publish never', { stdio: 'inherit' })
} catch (error) {
  // Em alguns Windows o makeappx não abre de dentro do cache do electron-builder ("spawn UNKNOWN",
  // erro de configuração lado a lado). A mesma ferramenta, copiada para uma pasta nova, funciona.
  if (!existsSync(mapping)) throw error
  const cache = path.join(process.env.LOCALAPPDATA, 'electron-builder', 'Cache', 'winCodeSign')
  const base = existsSync(cache) ? cache : `${cache}-2.6.0`
  const kit = readdirSync(base)
    .map((name) => path.join(base, name, 'windows-10', 'x64'))
    .find((dir) => existsSync(path.join(dir, 'makeappx.exe')))
  if (!kit) throw error
  const copy = mkdtempSync(path.join(os.tmpdir(), 'echo-makeappx-'))
  try {
    cpSync(kit, copy, { recursive: true })
    execFileSync(path.join(copy, 'makeappx.exe'), ['pack', '/o', '/f', mapping, '/p', output], { stdio: ['ignore', 'ignore', 'inherit'] })
  } finally {
    rmSync(copy, { recursive: true, force: true })
  }
}
console.log(`Pacote para a Microsoft Store: ${path.join(root, output)}`)
