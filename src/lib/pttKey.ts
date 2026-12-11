// A tecla do Push-to-Talk é guardada no formato de KeyboardEvent.code ("KeyV", "CapsLock", "AltLeft"),
// que é o que o ouvinte da janela compara. Estas funções convertem esse código para o nome mostrado
// na tela e para o atalho global do Electron, e corrigem valores antigos salvos só como "V".

const LABELS: Record<string, string> = {
  Space: 'Espaço',
  CapsLock: 'Caps Lock',
  Tab: 'Tab',
  AltLeft: 'Alt Esquerdo',
  AltRight: 'Alt Direito',
  ControlLeft: 'Ctrl Esquerdo',
  ControlRight: 'Ctrl Direito',
  ShiftLeft: 'Shift Esquerdo',
  ShiftRight: 'Shift Direito',
  Backquote: '`',
  Minus: '-',
  Equal: '=',
  BracketLeft: '[',
  BracketRight: ']',
  Backslash: '\\',
  Semicolon: 'Ç',
  Quote: "'",
  Comma: ',',
  Period: '.',
  Slash: '/',
  Enter: 'Enter',
  Backspace: 'Backspace',
}

const LEGACY: Record<string, string> = {
  ' ': 'Space',
  SPACE: 'Space',
  'CAPS LOCK': 'CapsLock',
  CAPSLOCK: 'CapsLock',
  ALT: 'AltLeft',
  CONTROL: 'ControlLeft',
  CTRL: 'ControlLeft',
  SHIFT: 'ShiftLeft',
  TAB: 'Tab',
}

export function normalizePttKey(key: string | null | undefined): string {
  if (!key) return 'KeyV'
  if (/^[A-Za-z]$/.test(key)) return `Key${key.toUpperCase()}`
  if (/^[0-9]$/.test(key)) return `Digit${key}`
  return LEGACY[key.toUpperCase()] ?? key
}

export function pttKeyLabel(key: string | null | undefined): string {
  const code = normalizePttKey(key)
  if (code.startsWith('Key')) return code.slice(3)
  if (code.startsWith('Digit')) return code.slice(5)
  if (code.startsWith('Numpad')) return `Num ${code.slice(6)}`
  return LABELS[code] ?? code
}

/** Nome do atalho global do Electron para o código salvo. */
export function pttKeyAccelerator(key: string | null | undefined): string {
  const code = normalizePttKey(key)
  if (code.startsWith('Key')) return code.slice(3)
  if (code.startsWith('Digit')) return code.slice(5)
  if (code.startsWith('Numpad') && /^Numpad[0-9]$/.test(code)) return `num${code.slice(6)}`
  if (code.startsWith('Alt')) return 'Alt'
  if (code.startsWith('Control')) return 'Control'
  if (code.startsWith('Shift')) return 'Shift'
  return code
}
