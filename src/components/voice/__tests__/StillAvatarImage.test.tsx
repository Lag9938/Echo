import { act, cleanup, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { StillAvatarImage } from '../StillAvatarImage'

/** Imitação do <img> do navegador: esvaziar o src também dispara "erro" */
let images: FakeImage[] = []
class FakeImage {
  onload: (() => void) | null = null
  onerror: (() => void) | null = null
  decoding = ''
  naturalWidth = 90
  naturalHeight = 90
  value = ''
  constructor() { images.push(this) }
  get src() { return this.value }
  set src(next: string) {
    this.value = next
    if (next === '') this.onerror?.()
  }
}

describe('StillAvatarImage', () => {
  beforeEach(() => {
    images = []
    vi.stubGlobal('Image', FakeImage)
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ drawImage: vi.fn() } as any)
  })
  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('continua mostrando a foto desenhada depois de soltar o arquivo', () => {
    const { container } = render(<StillAvatarImage src="foto.png" />)
    act(() => images[0].onload?.())
    expect(container.querySelector('canvas')).not.toBeNull()
    expect(container.querySelector('img')).toBeNull()
  })

  it('volta a desenhar na tela quando a foto troca depois de uma falha', () => {
    const { container, rerender } = render(<StillAvatarImage src="quebrada.png" />)
    act(() => images[0].onerror?.())
    expect(container.querySelector('img')).not.toBeNull()
    rerender(<StillAvatarImage src="nova.png" />)
    expect(container.querySelector('canvas')).not.toBeNull()
  })
})
