// Texto claro ou escuro, conforme a cor de fundo escolhida para o cargo
export const inkOn = (hex: string) => {
  const n = parseInt(hex.replace('#', ''), 16)
  if (Number.isNaN(n)) return '#1b1524'
  const light = 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)
  return light > 120 ? '#1b1524' : '#fff6ef'
}
