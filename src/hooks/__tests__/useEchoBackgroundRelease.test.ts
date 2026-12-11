import { afterEach, describe, expect, it, vi } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useEchoBackgroundRelease } from '../useEchoBackgroundRelease'

describe('useEchoBackgroundRelease', () => {
  afterEach(() => { delete (window as any).electronAPI })

  it('libera a memória quando não há chamada e segura enquanto houver', () => {
    const setBackgroundRelease = vi.fn().mockResolvedValue(true)
    ;(window as any).electronAPI = { setBackgroundRelease }
    const { rerender } = renderHook(({ busy }) => useEchoBackgroundRelease(busy), { initialProps: { busy: false } })
    expect(setBackgroundRelease).toHaveBeenLastCalledWith(true)
    rerender({ busy: true })
    expect(setBackgroundRelease).toHaveBeenLastCalledWith(false)
    rerender({ busy: false })
    expect(setBackgroundRelease).toHaveBeenLastCalledWith(true)
  })

  it('não faz nada fora do app de computador', () => {
    expect(() => renderHook(() => useEchoBackgroundRelease(false))).not.toThrow()
  })
})
