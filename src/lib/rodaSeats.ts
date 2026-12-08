/** Quantas pessoas cabem em volta da roda; o resto fica na "plateia" embaixo */
export const RODA_SEATS = 8

/**
 * Quem senta na roda. A ordem é estável (ninguém fica pulando de lugar): só quando alguém da plateia fala (ou liga
 * a câmera) é que troca de lugar com quem está na roda calado há mais tempo. Quem está de câmera é o último a sair.
 */
export function arrangeRoda(
  previous: string[],
  ids: string[],
  speaking: ReadonlySet<string>,
  lastSpoke: ReadonlyMap<string, number>,
  seats = RODA_SEATS,
  onCamera: ReadonlySet<string> = new Set()
): string[] {
  const present = new Set(ids)
  const ring = previous.filter((id) => present.has(id)).slice(0, seats)
  for (const id of ids) {
    if (ring.length >= seats) break
    if (!ring.includes(id)) ring.push(id)
  }
  const bringIn = (id: string, keep: (seated: string) => boolean) => {
    if (!present.has(id) || ring.includes(id)) return
    let quietest = -1
    ring.forEach((seated, index) => {
      if (keep(seated)) return
      if (quietest < 0 || (lastSpoke.get(seated) ?? 0) < (lastSpoke.get(ring[quietest]) ?? 0)) quietest = index
    })
    if (quietest >= 0) ring[quietest] = id
  }
  for (const id of onCamera) bringIn(id, (seated) => onCamera.has(seated))
  for (const id of speaking) bringIn(id, (seated) => speaking.has(seated) || onCamera.has(seated))
  return ring
}

/** Posição (em % do palco) de cada lugar, no sentido do relógio a partir do topo; com duas pessoas, uma de cada lado */
export function rodaPosition(index: number, total: number): { left: string; top: string } {
  const start = total === 2 ? 180 : -90
  const angle = ((start + (index * 360) / Math.max(1, total)) * Math.PI) / 180
  return {
    left: `${(50 + 35 * Math.cos(angle)).toFixed(2)}%`,
    top: `${(50 + 35 * Math.sin(angle)).toFixed(2)}%`
  }
}
