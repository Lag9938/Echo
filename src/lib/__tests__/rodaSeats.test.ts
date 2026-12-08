import { describe, it, expect } from 'vitest'
import { arrangeRoda, rodaPosition } from '../rodaSeats'

const ids = Array.from({ length: 30 }, (_, i) => `p${i}`)

describe('roda da sala de voz', () => {
  it('com 30 pessoas, só 8 sentam na roda, na ordem de chegada', () => {
    expect(arrangeRoda([], ids, new Set(), new Map())).toEqual(ids.slice(0, 8))
  })

  it('quem fala na plateia troca com quem está calado há mais tempo, sem mexer nos outros', () => {
    const lastSpoke = new Map(ids.slice(0, 8).map((id, i) => [id, i === 3 ? 1 : 10]))
    const ring = arrangeRoda(ids.slice(0, 8), ids, new Set(['p20']), lastSpoke)
    expect(ring).toEqual(['p0', 'p1', 'p2', 'p20', 'p4', 'p5', 'p6', 'p7'])
  })

  it('ninguém muda de lugar quando para de falar, e quem sai libera o lugar', () => {
    const ring = ['p0', 'p20', 'p2']
    expect(arrangeRoda(ring, ids.slice(0, 3).concat('p20'), new Set(), new Map(), 3)).toEqual(ring)
    expect(arrangeRoda(ring, ['p0', 'p2', 'p5'], new Set(), new Map(), 3)).toEqual(['p0', 'p2', 'p5'])
  })

  it('quem liga a câmera na plateia sobe para a roda e não sai para dar lugar a quem fala', () => {
    const ring = arrangeRoda(['p0', 'p1'], ids, new Set(), new Map(), 2, new Set(['p9']))
    expect(ring).toContain('p9')
    expect(arrangeRoda(ring, ids, new Set(['p20']), new Map(), 2, new Set(['p9']))).toEqual(expect.arrayContaining(['p9', 'p20']))
  })

  it('o primeiro lugar fica no topo; com duas pessoas, uma de cada lado', () => {
    expect(rodaPosition(0, 4)).toEqual({ left: '50.00%', top: '15.00%' })
    expect(rodaPosition(0, 2).left).toBe('15.00%')
    expect(rodaPosition(1, 2).left).toBe('85.00%')
  })
})
