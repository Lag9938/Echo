import { spawn } from 'node:child_process'
import net from 'node:net'
import path from 'node:path'

let audioHelperProcess = null
let audioTcpClient = null

const CONNECT_RETRY_MS = 120
const CONNECT_TIMEOUT_MS = 5000

export function getAudioHelperProcess() {
  return audioHelperProcess
}

export function stopAudioCapture() {
  const client = audioTcpClient
  audioTcpClient = null
  if (client) {
    try {
      client.destroy()
    } catch (e) {}
  }
  const proc = audioHelperProcess
  audioHelperProcess = null
  if (proc) {
    try {
      proc.kill('SIGTERM')
    } catch (e) {}
  }
}

export function findFreePort(fallbackPort = 8092) {
  return new Promise((resolve) => {
    const srv = net.createServer()
    srv.unref()
    srv.on('error', () => resolve(fallbackPort))
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address()
      const port = addr && typeof addr === 'object' ? addr.port : fallbackPort
      srv.close(() => resolve(port))
    })
  })
}

export function connectTcpWithRetry({
  port,
  host = '127.0.0.1',
  timeoutMs = CONNECT_TIMEOUT_MS,
  retryMs = CONNECT_RETRY_MS,
  isCancelled = () => false,
  onData,
  onCloseAfterConnect
}) {
  return new Promise((resolve) => {
    const deadline = Date.now() + timeoutMs
    let settled = false
    let retryTimer = null
    let activeSocket = null

    const finish = (result) => {
      if (settled) return
      settled = true
      if (retryTimer) {
        clearTimeout(retryTimer)
        retryTimer = null
      }
      resolve(result)
    }

    const attempt = () => {
      if (settled) return
      if (isCancelled()) {
        finish({ success: false, reason: 'Helper exited before TCP connection' })
        return
      }
      if (Date.now() >= deadline) {
        finish({ success: false, reason: 'Connection timeout' })
        return
      }

      let connected = false
      let failed = false
      const socket = net.createConnection({ port, host }, () => {
        if (attemptTimer) {
          clearTimeout(attemptTimer)
          attemptTimer = null
        }
        if (settled || isCancelled() || failed) {
          try { socket.destroy() } catch (e) {}
          finish({ success: false, reason: 'Capture cancelled' })
          return
        }
        connected = true
        socket.setNoDelay(true)
        finish({ success: true, socket })
      })
      activeSocket = socket

      const retryAfterFailure = (reason) => {
        if (connected || failed) return
        failed = true
        if (attemptTimer) {
          clearTimeout(attemptTimer)
          attemptTimer = null
        }
        try { socket.destroy() } catch (e) {}
        if (activeSocket === socket) activeSocket = null

        if (settled) return
        if (isCancelled()) {
          finish({ success: false, reason: 'Helper exited before TCP connection' })
          return
        }
        if (Date.now() + retryMs >= deadline) {
          finish({ success: false, reason: reason || 'Connection timeout' })
          return
        }
        retryTimer = setTimeout(attempt, retryMs)
      }

      // No Windows, um SYN para porta fechada pode segurar ~1-2s antes do ECONNREFUSED;
      // cortar cada tentativa cedo faz o retry conectar assim que o helper abre a porta.
      let attemptTimer = setTimeout(() => retryAfterFailure('Connection attempt timeout'), 350)

      socket.on('data', (chunk) => {
        if (connected && onData) onData(chunk)
      })

      socket.on('error', (err) => {
        if (connected) {
          console.warn('[AudioCaptureHelper] TCP socket error after connect:', err.message)
          return
        }
        retryAfterFailure(err.message)
      })

      socket.on('close', () => {
        if (connected && onCloseAfterConnect) {
          onCloseAfterConnect(socket)
        }
      })
    }

    attempt()
  })
}

export function setupAudioIpc(safeHandle, getMainWindow, rootDir, isDevelopment) {
  safeHandle('start-process-audio-capture', async (_event, sourceId) => {
    stopAudioCapture()
    if (!sourceId || typeof sourceId !== 'string') {
      return { success: false, reason: 'Invalid sourceId' }
    }

    let helperArgs = []
    if (sourceId.startsWith('window:')) {
      const parts = sourceId.split(':')
      const hwnd = parts[1]
      if (!hwnd) {
        return { success: false, reason: 'Invalid HWND' }
      }
      helperArgs = ['--hwnd', hwnd]
    } else if (sourceId.startsWith('screen:') || sourceId === 'screen') {
      helperArgs = ['--exclude-pid', process.pid.toString()]
    } else {
      return { success: false, reason: 'Unsupported source type' }
    }

    try {
      const port = await findFreePort(8092)
      helperArgs.push(port.toString())

      const helperPath = isDevelopment
        ? path.join(rootDir, 'src', 'native', 'AudioCaptureHelper', 'bin', 'AudioCaptureHelper.exe')
        : path.join(process.resourcesPath, 'AudioCaptureHelper.exe')

      const proc = spawn(helperPath, helperArgs, {
        windowsHide: true,
        stdio: ['ignore', 'pipe', 'pipe']
      })
      audioHelperProcess = proc

      let exited = false
      let fatalReason = null

      // Drena stdout/stderr para nunca travar o pipe e registrar erros reais do WASAPI
      proc.stdout?.on('data', (buf) => {
        const text = buf.toString('utf8').trim()
        if (text) console.log('[AudioCaptureHelper]', text)
        if (text.includes('Fatal Error:')) {
          fatalReason = text
        }
      })
      proc.stderr?.on('data', (buf) => {
        const text = buf.toString('utf8').trim()
        if (text) console.warn('[AudioCaptureHelper stderr]', text)
      })

      proc.on('error', (err) => {
        exited = true
        fatalReason = err.message
        console.warn('[AudioCaptureHelper] Process error:', err)
        if (audioHelperProcess === proc) {
          stopAudioCapture()
        }
      })

      proc.on('exit', (code) => {
        exited = true
        console.log(`[AudioCaptureHelper] Process exited with code ${code}`)
        if (audioHelperProcess === proc) {
          stopAudioCapture()
        }
      })

      const result = await connectTcpWithRetry({
        port,
        host: '127.0.0.1',
        timeoutMs: CONNECT_TIMEOUT_MS,
        retryMs: CONNECT_RETRY_MS,
        isCancelled: () => exited || proc.killed || audioHelperProcess !== proc,
        onData: (chunk) => {
          const mainWindow = getMainWindow()
          if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.webContents.send('screenshare-audio-chunk', chunk)
          }
        },
        onCloseAfterConnect: (socket) => {
          console.log('[AudioCaptureHelper] TCP socket closed.')
          if (audioTcpClient === socket) {
            stopAudioCapture()
          }
        }
      })

      if (!result.success) {
        if (audioHelperProcess === proc) {
          stopAudioCapture()
        }
        return { success: false, reason: fatalReason || result.reason }
      }

      audioTcpClient = result.socket
      console.log(`[AudioCaptureHelper] Connected to TCP audio stream on port ${port}!`)
      return { success: true }
    } catch (err) {
      console.warn('[AudioCaptureHelper] Failed to start process audio capture:', err)
      stopAudioCapture()
      return { success: false, error: err.message }
    }
  })

  safeHandle('stop-process-audio-capture', async () => {
    stopAudioCapture()
    return { success: true }
  })
}
