import { describe, it, expect, vi, afterEach } from 'vitest'
import { EventEmitter } from 'node:events'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { alreadyTried, rememberAttempt, waitForStartupUpdate } from '../services/startupUpdate.js'

const start = (extra = {}) => {
  const updater = new EventEmitter()
  const onStatus = vi.fn()
  const result = waitForStartupUpdate({ updater, canInstall: () => true, onStatus, checkTimeoutMs: 1000, stallTimeoutMs: 2000, ...extra })
  return { updater, onStatus, result }
}

afterEach(() => vi.useRealTimers())

describe('atualizar antes de abrir', () => {
  it('abre quando não há versão nova ou a busca falha, e solta os ouvintes', async () => {
    for (const event of ['update-not-available', 'error']) {
      const { updater, result } = start()
      updater.emit(event, new Error('sem internet'))
      expect(await result).toEqual({ action: 'open' })
      expect(updater.listenerCount('download-progress')).toBe(0)
    }
  })

  it('baixa mostrando a porcentagem e instala ao terminar', async () => {
    const { updater, onStatus, result } = start()
    updater.emit('update-available', { version: '9.0.0' })
    updater.emit('download-progress', { percent: 64.4 })
    updater.emit('update-downloaded', { version: '9.0.0' })
    expect(await result).toEqual({ action: 'install', version: '9.0.0' })
    expect(onStatus).toHaveBeenLastCalledWith({ stage: 'downloading', percent: 64 })
  })

  it('não instala uma versão recusada (desfeita ou já tentada)', async () => {
    const { updater, result } = start({ canInstall: () => false })
    updater.emit('update-available', { version: '9.0.0' })
    expect(await result).toEqual({ action: 'open' })
  })

  it('abre se a busca não responder ou o download parar', async () => {
    vi.useFakeTimers()
    const slow = start()
    vi.advanceTimersByTime(1000)
    expect(await slow.result).toEqual({ action: 'open' })

    const stalled = start()
    stalled.updater.emit('update-available', { version: '9.0.0' })
    vi.advanceTimersByTime(1999)
    stalled.updater.emit('download-progress', { percent: 10 })
    vi.advanceTimersByTime(2000)
    expect(await stalled.result).toEqual({ action: 'open' })
  })

  it('lembra a versão que já tentou instalar', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'echo-abre-'))
    expect(alreadyTried(dir, '9.0.0')).toBe(false)
    rememberAttempt(dir, '9.0.0')
    expect(alreadyTried(dir, '9.0.0')).toBe(true)
    expect(alreadyTried(dir, '9.0.1')).toBe(false)
    fs.rmSync(dir, { recursive: true, force: true })
  })
})
