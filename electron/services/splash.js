import { BrowserWindow } from 'electron'
import path from 'node:path'

/** A janelinha de abertura (electron/splash.html): aparece enquanto o Echo procura e instala atualização. */
export function createSplash({ rootDir, theme }) {
  const win = new BrowserWindow({
    width: 320,
    height: 380,
    frame: false,
    transparent: true,
    resizable: false,
    maximizable: false,
    fullscreenable: false,
    show: false,
    title: 'Echo',
    icon: path.join(rootDir, 'assets', 'echo-icon.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true }
  })
  win.removeMenu?.()
  win.once('ready-to-show', () => win.show())
  const loaded = win.loadFile(path.join(rootDir, 'electron', 'splash.html'), { hash: theme }).catch(() => {})

  return {
    setStatus(status) {
      loaded.then(() => {
        if (!win.isDestroyed()) win.webContents.executeJavaScript(`window.setStatus(${JSON.stringify(status)})`).catch(() => {})
      })
    },
    close() {
      if (!win.isDestroyed()) win.destroy()
    }
  }
}
