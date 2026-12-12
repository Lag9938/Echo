// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from 'vitest'
import net from 'node:net'
import { setupAudioIpc, stopAudioCapture, findFreePort, connectTcpWithRetry } from '../ipc/audio.js'

describe('Electron IPC - Audio Capture', () => {
  let handlers = {}
  let mockMainWindow
  const safeHandle = (channel, handler) => {
    handlers[channel] = handler
  }

  beforeEach(() => {
    handlers = {}
    mockMainWindow = {
      isDestroyed: vi.fn().mockReturnValue(false),
      webContents: {
        send: vi.fn()
      }
    }
    setupAudioIpc(safeHandle, () => mockMainWindow, process.cwd(), true)
  })

  it('registra os canais de captura e parada de áudio', () => {
    expect(handlers['start-process-audio-capture']).toBeTypeOf('function')
    expect(handlers['stop-process-audio-capture']).toBeTypeOf('function')
  })

  it('rejeita sourceId nulo ou inválido', async () => {
    const result = await handlers['start-process-audio-capture'](null, null)
    expect(result).toEqual({ success: false, reason: 'Invalid sourceId' })
  })

  it('rejeita tipo de source não suportado', async () => {
    const result = await handlers['start-process-audio-capture'](null, 'custom:unsupported-device')
    expect(result).toEqual({ success: false, reason: 'Unsupported source type' })
  })

  it('rejeita window sem HWND especificado', async () => {
    const result = await handlers['start-process-audio-capture'](null, 'window:')
    expect(result).toEqual({ success: false, reason: 'Invalid HWND' })
  })

  it('para o processo de captura de áudio com sucesso', async () => {
    const result = await handlers['stop-process-audio-capture']()
    expect(result).toEqual({ success: true })
  })

  it('findFreePort encontra uma porta livre válida', async () => {
    const port = await findFreePort(8092)
    expect(typeof port).toBe('number')
    expect(port).toBeGreaterThan(0)
  })

  it('connectTcpWithRetry reconecta quando o helper demora para subir a porta TCP', async () => {
    const { EventEmitter } = await import('node:events')
    let attempts = 0
    const spy = vi.spyOn(net, 'createConnection').mockImplementation((_opts, onConnect) => {
      attempts++
      const sock = new EventEmitter()
      sock.setNoDelay = vi.fn()
      sock.destroy = vi.fn()
      if (attempts < 3) {
        setTimeout(() => sock.emit('error', new Error('connect ECONNREFUSED 127.0.0.1:8092')), 15)
      } else {
        setTimeout(() => onConnect?.(), 15)
      }
      return sock
    })

    try {
      const res = await connectTcpWithRetry({
        port: 8092,
        host: '127.0.0.1',
        timeoutMs: 2000,
        retryMs: 25
      })
      expect(res.success).toBe(true)
      expect(attempts).toBe(3)
      expect(res.socket).toBeDefined()
    } finally {
      spy.mockRestore()
    }
  })

  it('connectTcpWithRetry interrompe cedo quando o helper já encerrou', async () => {
    const port = await findFreePort(0)
    const res = await connectTcpWithRetry({
      port,
      host: '127.0.0.1',
      timeoutMs: 2000,
      retryMs: 50,
      isCancelled: () => true
    })
    expect(res).toEqual({ success: false, reason: 'Helper exited before TCP connection' })
  })
})
