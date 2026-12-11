// Atualizar antes de abrir: decide, enquanto a janelinha de abertura está na tela, se o Echo abre ou se instala
// a versão nova. Quem busca e baixa continua sendo o atualizador (ipc/updates.js); aqui só se espera por ele.
// Nunca pode prender a pessoa do lado de fora: sem internet, erro ou demora, o app abre.
import fs from 'node:fs'
import path from 'node:path'

export const CHECK_TIMEOUT_MS = 8000
export const STALL_TIMEOUT_MS = 20000

const ATTEMPT_FILE = 'startup-install.json'

/** A instalação desta versão já foi tentada ao abrir? Se ela falhou, tentar de novo a cada abertura viraria um ciclo. */
export function alreadyTried(dir, version) {
  try {
    return JSON.parse(fs.readFileSync(path.join(dir, ATTEMPT_FILE), 'utf8'))?.version === version
  } catch {
    return false
  }
}

export function rememberAttempt(dir, version) {
  try {
    fs.writeFileSync(path.join(dir, ATTEMPT_FILE), JSON.stringify({ version }))
    return true
  } catch {
    return false
  }
}

/**
 * Espera o resultado da busca que já está em andamento. Resolve `{ action: 'open' }` ou
 * `{ action: 'install', version }`. `canInstall(version)` recusa versões desfeitas ou já tentadas.
 */
export function waitForStartupUpdate({ updater, canInstall, onStatus = () => {}, checkTimeoutMs = CHECK_TIMEOUT_MS, stallTimeoutMs = STALL_TIMEOUT_MS }) {
  return new Promise((resolve) => {
    let timer = null
    const listeners = []
    const finish = (result) => {
      clearTimeout(timer)
      for (const [event, listener] of listeners) updater.removeListener(event, listener)
      resolve(result)
    }
    const on = (event, listener) => { listeners.push([event, listener]); updater.on(event, listener) }
    const wait = (ms) => { clearTimeout(timer); timer = setTimeout(() => finish({ action: 'open' }), ms) }

    on('update-not-available', () => finish({ action: 'open' }))
    on('error', () => finish({ action: 'open' }))
    on('update-available', (info) => {
      if (!canInstall(info.version)) return finish({ action: 'open' })
      onStatus({ stage: 'downloading', percent: 0, version: info.version })
      wait(stallTimeoutMs)
    })
    on('download-progress', (progress) => {
      onStatus({ stage: 'downloading', percent: Math.round(progress.percent) })
      wait(stallTimeoutMs)
    })
    on('update-downloaded', (info) => {
      finish(canInstall(info.version) ? { action: 'install', version: info.version } : { action: 'open' })
    })
    wait(checkTimeoutMs)
  })
}
