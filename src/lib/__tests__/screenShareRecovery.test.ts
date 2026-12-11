import { describe, expect, it, vi } from 'vitest'
import { createResolutionRecovery, resetResolutionAdaptation, FIRST_RETRY_MS, MAX_RETRY_MS, CPU_RETRY_MS } from '../screenShareRecovery'

const reduced = { sentHeight: 270, sourceHeight: 1080, availableBitrate: 9_000_000, maxBitrate: 8_000_000 }

describe('recuperação da resolução da transmissão', () => {
  it('espera a redução durar antes de tentar', () => {
    const recovery = createResolutionRecovery()
    expect(recovery.shouldReset({ ...reduced, now: 0 })).toBe(false)
    expect(recovery.shouldReset({ ...reduced, now: FIRST_RETRY_MS - 1 })).toBe(false)
    expect(recovery.shouldReset({ ...reduced, now: FIRST_RETRY_MS })).toBe(true)
  })

  it('dobra o intervalo a cada tentativa, até o teto', () => {
    const recovery = createResolutionRecovery()
    const tries: number[] = []
    for (let now = 0; now <= 600_000; now += 2000) {
      if (recovery.shouldReset({ ...reduced, now })) tries.push(now)
    }
    const gaps = tries.slice(1).map((at, index) => at - tries[index])
    expect(gaps.slice(0, 3)).toEqual([12_000, 24_000, MAX_RETRY_MS])
  })

  it('volta ao intervalo inicial quando a resolução cheia retorna', () => {
    const recovery = createResolutionRecovery()
    recovery.shouldReset({ ...reduced, now: 0 })
    recovery.shouldReset({ ...reduced, now: FIRST_RETRY_MS })
    recovery.shouldReset({ ...reduced, sentHeight: 1080, now: 30_000 })
    recovery.shouldReset({ ...reduced, now: 40_000 })
    expect(recovery.shouldReset({ ...reduced, now: 40_000 + FIRST_RETRY_MS })).toBe(true)
  })

  it('não tenta enquanto a banda continua curta', () => {
    const recovery = createResolutionRecovery()
    const poor = { ...reduced, availableBitrate: 1_000_000 }
    recovery.shouldReset({ ...poor, now: 0 })
    expect(recovery.shouldReset({ ...poor, now: 60_000 })).toBe(false)
  })

  it('recomeça do intervalo inicial quando a banda volta depois de faltar', () => {
    const recovery = createResolutionRecovery()
    for (let now = 0; now <= 100_000; now += 2000) recovery.shouldReset({ ...reduced, now })
    recovery.shouldReset({ ...reduced, availableBitrate: 1_000_000, now: 102_000 })
    recovery.shouldReset({ ...reduced, now: 104_000 })
    expect(recovery.shouldReset({ ...reduced, now: 104_000 + FIRST_RETRY_MS })).toBe(true)
  })

  it('espera mais quando o limite é o processador', () => {
    const recovery = createResolutionRecovery()
    const busy = { ...reduced, cpuLimited: true }
    recovery.shouldReset({ ...busy, now: 0 })
    expect(recovery.shouldReset({ ...busy, now: FIRST_RETRY_MS })).toBe(false)
    expect(recovery.shouldReset({ ...busy, now: CPU_RETRY_MS })).toBe(true)
  })

  it('passa por "balanced" e volta à preferência anterior', async () => {
    vi.useFakeTimers()
    let preference = 'maintain-framerate'
    const applied: string[] = []
    const sender = {
      getParameters: () => ({ degradationPreference: preference, encodings: [{}] }),
      setParameters: async (params: any) => {
        preference = params.degradationPreference
        applied.push(preference)
      }
    } as unknown as RTCRtpSender
    const done = resetResolutionAdaptation(sender)
    await vi.runAllTimersAsync()
    await done
    expect(applied).toEqual(['balanced', 'maintain-framerate'])
    vi.useRealTimers()
  })
})
