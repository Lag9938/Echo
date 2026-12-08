const COLORS = ['#7BD14B', '#8FB8FF', '#E0566B', '#C58BFF', '#F2B36B', '#FF8FB1', '#4FC9C0', '#A394F0', '#F5D27A', '#FF9D7A']

/** Cor fixa por nome para quem não tem foto (todas leem bem com a inicial em tinta escura) */
export function avatarColor(name: string): string {
  let hash = 0
  for (const char of name) hash = (hash * 31 + (char.codePointAt(0) ?? 0)) >>> 0
  return COLORS[hash % COLORS.length]
}
