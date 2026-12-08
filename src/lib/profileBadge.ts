/** Chave onde o app anota se a pessoa é dona de algum espaço (atualizada quando os espaços carregam) */
export const ownsSpaceKey = (userId: string) => `echo-owns-space-${userId}`

/**
 * Insígnia que a própria pessoa exibe. A coroa de "Líder de Espaço" só vale para quem é dono de um espaço:
 * antes ela era o padrão de todo mundo que nunca tinha escolhido nada.
 */
export function ownBadge(userId: string, storage: Pick<Storage, 'getItem'> = localStorage, ownsSpace?: boolean): string {
  const read = (key: string) => {
    try {
      return storage.getItem(key) || ''
    } catch {
      return ''
    }
  }
  if (read(`echo-show-badge-${userId}`) === 'false') return 'none'
  const owns = ownsSpace || read(ownsSpaceKey(userId)) === 'true'
  const saved = read(`echo-badge-${userId}`)
  if (!saved) return owns ? 'owner' : 'none'
  return saved === 'owner' && !owns ? 'none' : saved
}
