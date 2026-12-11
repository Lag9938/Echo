import { app, BrowserWindow, Menu, shell, globalShortcut, dialog } from 'electron'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import fs from 'node:fs'

import { safeHandle } from './utils/safeHandle.js'
import { setupDeeplink, setupDeeplinkIpc, setPendingInviteUrl } from './services/deeplink.js'
import { createTray, getTray, getHasShownTrayBalloon, setHasShownTrayBalloon } from './services/tray.js'
import { setupOverlayIpc } from './services/overlay.js'
import { setupShortcutsIpc } from './services/shortcuts.js'
import { scanRunningGames, setupGameDetectionIpc, getActiveGamePayload, setGameScanInterval, getGameScanInterval, GAME_SCAN_INTERVAL_MS } from './ipc/gameDetection.js'
import { setupLivekitIpc, ensureLocalLivekitServer, getLivekitProcess } from './ipc/livekit.js'
import { setupUpdatesIpc, checkForUpdatesFromTray, updateBeforeOpening } from './ipc/updates.js'
import { createSplash } from './services/splash.js'
import { readStoredTheme } from './services/themeProbe.js'
import { setupAudioIpc, stopAudioCapture } from './ipc/audio.js'
import { setupWindowIpc } from './ipc/window.js'
import { appendUpdateLog } from './services/updateRelaunch.js'
import { captureFeatures, readCaptureMode, setActiveCaptureMode, getActiveCaptureMode } from './services/captureMode.js'
import { takeCrashReports, watchProcessCrashes } from './services/crashReports.js'
import { bringWindowToFront, detectVersionChange } from './services/postUpdate.js'
import { SMOKE_PROBE, armSmokeDeadline, noteSmokeMainError, smokeTarget, startSmokeTest } from './services/smokeTest.js'
import { markHealthy, takeRollbackNotice } from './services/rollback.js'
import { setRendererHealthy } from './services/updateFallback.js'
// Teste de fumaça do app empacotado, antes de publicar (services/smokeTest.js). Fora dele, null.
const smokeFile = smokeTarget()
// Este arquivo é carregado pelo guarda de inicialização (electron-main.js). Ele precisa rodar ANTES de o
// Electron ficar pronto: as opções de linha de comando e a pasta de dados definidas abaixo só valem assim.
const readyBeforeMain = app.isReady()

process.on('uncaughtException', (err) => { console.error('[Echo Main] Uncaught Exception:', err); if (smokeFile) noteSmokeMainError(err) })
process.on('unhandledRejection', (reason) => { console.warn('[Echo Main] Unhandled Rejection:', reason); if (smokeFile) noteSmokeMainError(reason) })
if (smokeFile) armSmokeDeadline({ file: smokeFile, version: app.getVersion(), exit: (code) => app.exit(code) })

const isDevelopment = !app.isPackaged
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')

// Na Store o próprio pacote define o ID; trocar aqui quebraria as notificações
if (process.platform === 'win32' && !process.windowsStore) {
  // Precisa ser igual ao appId do electron-builder (package.json): é o que liga as notificações do Windows
  // ao atalho instalado. Com IDs diferentes o Windows pode não exibir os avisos ou agrupá-los à parte.
  // No desenvolvimento o ID é outro: com o mesmo, a barra de tarefas usa o ícone do atalho do Echo instalado
  // no computador, e não o de assets/.
  app.setAppUserModelId(app.isPackaged ? 'com.echo.app' : 'com.echo.app.dev')
}

if (smokeFile) {
  // Pasta de dados própria e descartável: o teste não lê nem altera nada de uma instalação de verdade, e não
  // esbarra na trava de "só uma janela do Echo" se houver um Echo aberto na máquina
  app.setPath('userData', path.join(app.getPath('temp'), `echo-smoke-${process.pid}`))
} else if (isDevelopment) {
  try {
    app.setPath('userData', path.join(app.getPath('appData'), 'Echo-Dev'))
  } catch (e) {
    console.warn('Unable to set dev userData path:', e)
  }
}

// Flags de aceleração por hardware e captura otimizada
// A versão mudou desde a última abertura? (primeira abertura depois de atualizar — services/postUpdate.js)
const updatedFromVersion = isDevelopment || smokeFile
  ? null
  : detectVersionChange(path.join(app.getPath('userData'), 'last-version.txt'), app.getVersion())

// O modo de captura de tela vem do arquivo salvo pela tela de transmissão (services/captureMode.js)
const startupCaptureMode = readCaptureMode(path.join(app.getPath('userData'), 'capture-mode.json'))
setActiveCaptureMode(startupCaptureMode)
app.commandLine.appendSwitch('enable-features', captureFeatures(startupCaptureMode))
app.commandLine.appendSwitch('enable-webrtc-hw-encoding')
app.commandLine.appendSwitch('enable-webrtc-hw-decoding')
app.commandLine.appendSwitch('enable-gpu-rasterization')
app.commandLine.appendSwitch('enable-zero-copy')
app.commandLine.appendSwitch('ignore-gpu-blocklist')
app.commandLine.appendSwitch('enable-accelerated-video-decode')
app.commandLine.appendSwitch('enable-accelerated-video-encode')
app.commandLine.appendSwitch('enable-accelerated-mjpeg-decode')
app.commandLine.appendSwitch('enable-native-gpu-memory-buffers')
app.commandLine.appendSwitch('force_high_performance_gpu')
app.commandLine.appendSwitch('disable-renderer-backgrounding')
app.commandLine.appendSwitch('disable-background-timer-throttling')
// Permite que o Chromium suspenda a composição de quadros quando a janela estiver 100% ocluída por um jogo em tela cheia

let mainWindow = null
let isQuitting = false

export function getMainWindow() { return mainWindow }
export function setIsQuitting(val) { isQuitting = val }

// Antes de instalar uma atualização: fecha o que seguraria o app aberto
function onInstallUpdate() {
  isQuitting = true
  const interval = getGameScanInterval()
  if (interval) clearInterval(interval)
  const tray = getTray()
  if (tray) {
    try { tray.destroy() } catch (e) {}
  }
  try { stopAudioCapture() } catch (e) {}
  const livekitProc = getLivekitProcess()
  if (livekitProc) {
    try { livekitProc.kill() } catch (e) {}
  }
  if (mainWindow && !mainWindow.isDestroyed()) {
    try { mainWindow.destroy() } catch (e) {}
  }
}

export function createWindow() {
  createTray(rootDir, getMainWindow, setIsQuitting, () => { checkForUpdatesFromTray() })

  // Logo depois de atualizar a janela sempre aparece, mesmo para quem inicia o Echo escondido com o Windows
  const shouldStartHidden = !updatedFromVersion && (process.argv.includes('--hidden') || process.argv.includes('--minimized'))
  const appIconPath = path.join(rootDir, 'assets', 'echo-icon.png')

  mainWindow = new BrowserWindow({
    icon: appIconPath,
    width: 1280,
    height: 760,
    minWidth: 900,
    minHeight: 600,
    show: !shouldStartHidden,
    backgroundColor: '#0e1118',
    autoHideMenuBar: true,
    titleBarStyle: 'hidden',
    webPreferences: {
      preload: path.join(rootDir, 'electron-preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false
    }
  })
  mainWindow.removeMenu()
  mainWindow.setMenu(null)

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.includes('/Echo/invite') || url.startsWith('echo://invite') || (url.includes('/invite') && (url.includes('code=') || url.includes('space=')))) {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('deep-link-invite', url)
      }
      return { action: 'deny' }
    }
    if (url.startsWith('http:') || url.startsWith('https:') || url.startsWith('mailto:')) {
      shell.openExternal(url).catch((err) => console.warn('[Shell] Falha ao abrir URL externa no navegador:', err))
    }
    return { action: 'deny' }
  })

  mainWindow.on('focus', () => {
    try {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.flashFrame(false)
      }
    } catch (e) {}
  })

  mainWindow.on('minimize', () => {
    try {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.session.clearCache().catch(() => {})
      }
    } catch (e) {}
  })

  mainWindow.on('close', (event) => {
    if (isDevelopment) {
      isQuitting = true
      app.quit()
      return
    }
    if (!isQuitting) {
      event.preventDefault()
      mainWindow.hide()
      try {
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.session.clearCache().catch(() => {})
        }
      } catch (e) {}
      const tray = getTray()
      if (tray && !getHasShownTrayBalloon()) {
        setHasShownTrayBalloon(true)
        try {
          tray.displayBalloon({
            title: 'Echo continua em segundo plano',
            content: 'O Echo agora está minimizado na bandeja do sistema. Suas chamadas e transmissões continuam ativas!'
          })
        } catch (e) {}
      }
      return false
    }
  })

  if (isDevelopment) {
    mainWindow.webContents.on('before-input-event', (event, input) => {
      if (input.key === 'F12' || (input.control && input.shift && input.key.toLowerCase() === 'i')) {
        mainWindow.webContents.toggleDevTools()
        event.preventDefault()
      }
      if (input.key === 'F5' || (input.control && input.key.toLowerCase() === 'r')) {
        mainWindow.reload()
        event.preventDefault()
      }
    })
  }

  mainWindow.once('ready-to-show', () => {
    if (shouldStartHidden) {
      mainWindow.minimize()
    } else if (updatedFromVersion) {
      // Reaberto pelo instalador depois de atualizar: sem isto a janela voltava atrás das outras
      const shown = bringWindowToFront(mainWindow)
      appendUpdateLog(path.join(app.getPath('userData'), 'update.log'),
        `primeira abertura depois de atualizar (${updatedFromVersion} -> ${app.getVersion()}): janela trazida para a frente (${shown ? 'ok' : 'falhou'})`)
    } else {
      mainWindow.show()
      mainWindow.focus()
    }
  })

  mainWindow.webContents.on('did-finish-load', () => {
    const activeGame = getActiveGamePayload()
    if (activeGame) {
      mainWindow.webContents.send('game-detected', activeGame)
    }
    setTimeout(() => scanRunningGames(getMainWindow, rootDir), 600)
  })

  mainWindow.on('enter-html-full-screen', () => {
    if (mainWindow && !mainWindow.isFullScreen()) mainWindow.setFullScreen(true)
  })
  mainWindow.on('leave-html-full-screen', () => {
    if (mainWindow && mainWindow.isFullScreen()) mainWindow.setFullScreen(false)
  })

  mainWindow.webContents.session.setPermissionRequestHandler((_webContents, permission, callback) => {
    callback(['media', 'microphone', 'audioCapture', 'display-capture'].includes(permission))
  })
  mainWindow.webContents.session.setPermissionCheckHandler((_webContents, permission) => {
    return ['media', 'microphone', 'audioCapture', 'display-capture'].includes(permission)
  })

  // Registro de todos os módulos de IPC
  setupWindowIpc(safeHandle, getMainWindow, setIsQuitting, rootDir, isDevelopment)
  setupAudioIpc(safeHandle, getMainWindow, rootDir, isDevelopment)
  setupOverlayIpc(safeHandle, rootDir, isDevelopment)
  setupShortcutsIpc(safeHandle, getMainWindow)
  setupGameDetectionIpc(safeHandle, getMainWindow, rootDir)
  setupLivekitIpc(safeHandle)
  setupDeeplinkIpc(safeHandle)

  let interval = getGameScanInterval()
  if (interval) clearInterval(interval)
  setGameScanInterval(setInterval(() => scanRunningGames(getMainWindow, rootDir), GAME_SCAN_INTERVAL_MS))
  setTimeout(() => scanRunningGames(getMainWindow, rootDir), 1500)

  const devUrl = 'http://127.0.0.1:5173'
  let retries = 0
  if (isDevelopment) {
    const loadDev = () => {
      mainWindow.loadURL(devUrl).catch(() => {
        if (retries++ < 15 && mainWindow && !mainWindow.isDestroyed()) {
          setTimeout(loadDev, 800)
        }
      })
    }
    loadDev()
  } else {
    mainWindow.loadFile(path.join(rootDir, 'dist', 'index.html')).catch(() => {
      mainWindow.loadFile('dist/index.html')
    })
  }

  mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription, validatedURL, isMainFrame) => {
    // Só a página principal importa; -3 (ERR_ABORTED) é recarregar (Ctrl+R) ou navegar no meio do carregamento, não uma falha
    if (isMainFrame === false || errorCode === -3) return
    console.error('Falha ao carregar conteúdo da janela:', errorCode, errorDescription, validatedURL)
    if (mainWindow && !mainWindow.isDestroyed()) {
      setTimeout(() => {
        if (!mainWindow || mainWindow.isDestroyed()) return
        if (isDevelopment) {
          // Em desenvolvimento nunca cai para o build antigo em dist (ele nunca mais mostraria as edições): tenta o Vite de novo
          if (retries++ < 15) mainWindow.loadURL(devUrl).catch(() => {})
          return
        }
        mainWindow.loadFile(path.join(rootDir, 'dist', 'index.html')).catch(() => {})
      }, 1000)
    }
  })

  if (!shouldStartHidden) {
    mainWindow.show()
  }

  if (smokeFile) {
    startSmokeTest({ win: mainWindow, file: smokeFile, version: app.getVersion(), exit: (code) => app.exit(code), earlyReady: readyBeforeMain })
  } else if (!isDevelopment) {
    watchStartupHealth(mainWindow)
  }
}

// Depois de uma atualização, o guarda de inicialização conta cada abertura como falha até a tela carregar.
// Aqui a tela é conferida (3 leituras boas seguidas) e a versão é aprovada (services/rollback.js).
function watchStartupHealth(win) {
  let goodReads = 0
  let checks = 0
  // Se o processo da tela cair depois, ela deixa de contar como saudável e a conferência recomeça
  win.webContents.once('render-process-gone', () => {
    setRendererHealthy(false)
    if (!win.isDestroyed()) watchStartupHealth(win)
  })
  const timer = setInterval(() => {
    if (++checks > 300 || !win || win.isDestroyed()) { clearInterval(timer); return }
    win.webContents.executeJavaScript(SMOKE_PROBE, true).then((probe) => {
      goodReads = probe && probe.rootChildren > 0 && probe.hasBridge ? goodReads + 1 : 0
      if (goodReads < 3) return
      clearInterval(timer)
      // O atualizador usa isto para saber se pode contar com a tela (services/updateFallback.js)
      setRendererHealthy(true)
      if (markHealthy(app.getPath('userData'), app.getVersion())) {
        appendUpdateLog(path.join(app.getPath('userData'), 'update.log'), `versão ${app.getVersion()} aprovada: a tela carregou`)
      }
    }).catch(() => { goodReads = 0 })
  }, 1000)
}

if (setupDeeplink(getMainWindow, createWindow)) {
  app.whenReady().then(() => {
    // Erro de certificado só é aceito para o servidor LiveKit LOCAL, e só em desenvolvimento. O servidor de
    // voz de produção (137-131-144-255.sslip.io) tem certificado válido da Let's Encrypt; a exceção que existia
    // para ele não servia para nada e deixava qualquer um que interceptasse a conexão (Wi-Fi público, por
    // exemplo) se passar pelo servidor de voz com um certificado falso.
    const TRUSTED_SELF_SIGNED_HOSTS = new Set(isDevelopment ? ['localhost', '127.0.0.1'] : [])
    app.on('certificate-error', (event, _webContents, url, _error, _certificate, callback) => {
      let hostname = ''
      try {
        hostname = new URL(url).hostname
      } catch {
        callback(false)
        return
      }
      if (TRUSTED_SELF_SIGNED_HOSTS.has(hostname)) {
        event.preventDefault()
        callback(true)
      } else {
        callback(false)
      }
    })

    app.on('web-contents-created', (_event, contents) => {
      contents.setWindowOpenHandler(({ url }) => {
        if (url.startsWith('http:') || url.startsWith('https:') || url.startsWith('mailto:')) {
          setImmediate(() => {
            shell.openExternal(url).catch((err) => console.warn('[Shell] Falha ao abrir URL externa:', err))
          })
        }
        return { action: 'deny' }
      })

      contents.on('will-navigate', (event, url) => {
        if (url.startsWith('http:') || url.startsWith('https:')) {
          try {
            const parsed = new URL(url)
            // localhost só em desenvolvimento (servidor do Vite). Na versão instalada o app é um arquivo local:
            // navegar para um servidor qualquer em localhost daria a essa página acesso às funções do app.
            if (!isDevelopment || !['localhost', '127.0.0.1'].includes(parsed.hostname)) {
              event.preventDefault()
              shell.openExternal(url).catch((err) => console.warn('[Shell] Falha ao abrir URL externa:', err))
            }
          } catch {
            event.preventDefault()
            shell.openExternal(url).catch(() => {})
          }
        }
      })
    })

    Menu.setApplicationMenu(null)
    ensureLocalLivekitServer(rootDir)
    // Quedas de processo (tela, placa de vídeo…) guardadas para a telemetria (services/crashReports.js)
    const crashFile = path.join(app.getPath('userData'), 'crash-reports.json')
    if (!smokeFile) watchProcessCrashes({ app, file: crashFile, getWindow: getMainWindow, getCaptureMode: getActiveCaptureMode })
    safeHandle('take-crash-reports', () => takeCrashReports(crashFile))
    // O atualizador é ligado ANTES da janela e não depende dela: se a janela falhar ao ser criada, o app ainda
    // busca, baixa e instala a correção (ipc/updates.js). No teste de fumaça o app não busca atualização.
    try {
      setupUpdatesIpc(safeHandle, isDevelopment || Boolean(smokeFile), onInstallUpdate, getMainWindow)
    } catch (err) {
      console.error('[Echo Main] Falha ao ligar o atualizador:', err)
      if (smokeFile) noteSmokeMainError(err)
    }
    const openMainWindow = () => {
      try {
        createWindow()
      } catch (err) {
        console.error('[Echo Main] Falha ao criar a janela:', err)
        if (smokeFile) noteSmokeMainError(err)
        if (!isDevelopment) {
          appendUpdateLog(path.join(app.getPath('userData'), 'update.log'), `a janela não pôde ser criada: ${String((err && err.stack) || err).slice(0, 400)}`)
        }
      }
    }
    // Atualiza antes de abrir. Fica de fora: desenvolvimento, teste de fumaça, Microsoft Store (quem atualiza é a
    // loja), início escondido com o Windows e a primeira abertura depois de atualizar
    const startsHidden = process.argv.includes('--hidden') || process.argv.includes('--minimized')
    if (isDevelopment || smokeFile || process.windowsStore || startsHidden || updatedFromVersion) {
      openMainWindow()
    } else {
      let splash = null
      const open = () => {
        if (isQuitting || getMainWindow()) return
        openMainWindow()
        splash?.close()
      }
      try {
        splash = createSplash({ rootDir, theme: readStoredTheme(app.getPath('userData')) })
        updateBeforeOpening(splash).then((action) => { if (action === 'open') open() }).catch(open)
      } catch (err) {
        console.error('[Echo Main] Falha na janelinha de abertura:', err)
        open()
      }
    }
    if (!isDevelopment) {
      appendUpdateLog(path.join(app.getPath('userData'), 'update.log'), `Echo iniciado (versão ${app.getVersion()})`)
    }
    if (!isDevelopment && !smokeFile) {
      // Uma atualização foi desfeita neste computador: avisa uma vez (não depende da tela do app)
      const notice = takeRollbackNotice(app.getPath('userData'), app.getVersion())
      if (notice) {
        appendUpdateLog(path.join(app.getPath('userData'), 'update.log'), `aviso mostrado: a ${notice.badVersion} foi desfeita e o app voltou para a ${notice.currentVersion}`)
        dialog.showMessageBox({
          type: 'info',
          title: 'Echo',
          message: `O Echo voltou para a versão ${notice.currentVersion}`,
          detail: `A atualização ${notice.badVersion} não abriu direito neste computador e foi desfeita automaticamente.\n\nVocê não precisa fazer nada: quando sair uma versão corrigida, ela será instalada normalmente.`,
          buttons: ['Entendi']
        }).catch(() => {})
      }
    }

    try {
      const autostartConfigFile = path.join(app.getPath('userData'), 'autostart_preference.json')
      if (!fs.existsSync(autostartConfigFile) && !smokeFile) {
        // Na Store o início com o Windows é declarado no pacote (addAutoLaunchExtension)
        if (app.isPackaged && !process.windowsStore) {
          app.setLoginItemSettings({
            openAtLogin: true,
            openAsHidden: false,
            path: process.execPath,
            args: []
          })
        }
        fs.writeFileSync(autostartConfigFile, JSON.stringify({ configured: true, openAtLogin: true, isDefault: true, timestamp: Date.now() }))
      }
    } catch (err) {
      console.warn('Não foi possível registrar autostart padrão:', err)
    }

    app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow() })

    app.on('open-url', (event, url) => {
      event.preventDefault()
      setPendingInviteUrl(url)
      const mainWindow = getMainWindow()
      if (mainWindow) {
        if (mainWindow.isMinimized()) mainWindow.restore()
        mainWindow.show()
        mainWindow.focus()
        if (!mainWindow.isDestroyed()) {
          mainWindow.webContents.send('deep-link-invite', url)
        }
      }
    })
  })

  app.on('before-quit', () => {
    isQuitting = true
  })

  app.on('will-quit', () => {
    const tray = getTray()
    if (tray) {
      try { tray.destroy() } catch (e) {}
    }
    const interval = getGameScanInterval()
    if (interval) clearInterval(interval)
    globalShortcut.unregisterAll()
    stopAudioCapture()
    const livekitProcess = getLivekitProcess()
    if (livekitProcess) {
      try { livekitProcess.kill() } catch (e) {}
    }
  })

  app.on('window-all-closed', () => {
    if (isQuitting && process.platform !== 'darwin') {
      app.quit()
    }
  })
}
