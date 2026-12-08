// @vitest-environment happy-dom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import { DmBanner } from '../dmParts'
import { startsGroup } from '../dmGrouping'

afterEach(cleanup)

const banner = (showSidebar: boolean, onShowSidebar = () => {}) => (
  <DmBanner avatar={null} title="lordking" subtitle="Online" showSidebar={showSidebar} onShowSidebar={onShowSidebar} onClose={() => {}}>
    {null}
  </DmBanner>
)

// Bug real: com a barra de conversas oculta, o botão de reexibir sumia em janela de largura normal
describe('faixa da conversa', () => {
  it('oferece reexibir a barra de conversas quando ela está oculta', () => {
    const onShow = vi.fn()
    render(banner(false, onShow))
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar barra de conversas' }))
    expect(onShow).toHaveBeenCalled()
  })

  it('não mostra o botão com a barra aberta', () => {
    render(banner(true))
    expect(screen.queryByRole('button', { name: 'Mostrar barra de conversas' })).toBeNull()
  })
})

describe('agrupamento de mensagens', () => {
  const at = (sender_id: string, minute: number) => ({ sender_id, created_at: new Date(2026, 0, 1, 20, minute).toISOString() })

  it('junta mensagens seguidas da mesma pessoa e separa o resto', () => {
    expect(startsGroup(undefined, at('a', 0), false)).toBe(true)
    expect(startsGroup(at('a', 0), at('a', 1), false)).toBe(false)
    expect(startsGroup(at('a', 0), at('b', 1), false)).toBe(true)
    expect(startsGroup(at('a', 0), at('a', 9), false)).toBe(true)
    expect(startsGroup(at('a', 0), at('a', 1), true)).toBe(true)
  })
})
