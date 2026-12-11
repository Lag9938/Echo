import React, { useState, useEffect, useRef, type ReactNode } from 'react'

export interface GlobalShortcutRecorderProps {
  label: string
  description?: string
  value: string
  defaultValue: string
  actionKey: string
  popularPresets?: string[]
  /** Cor do cartão (ex.: #ff6b52) e ícone ao lado do nome */
  accent?: string
  icon?: ReactNode
  onChange: (newShortcut: string) => void
}

/**
 * Converte um evento do teclado para a sintaxe Accelerator do Electron
 */
export function parseKeyboardEventToAccelerator(e: KeyboardEvent): { accelerator: string | null; warning?: string } {
  // Ignora teclas modificadoras isoladas
  if (['Control', 'Shift', 'Alt', 'Meta', 'AltGraph'].includes(e.key)) {
    return { accelerator: null }
  }

  const modifiers: string[] = []
  if (e.ctrlKey) modifiers.push('Ctrl')
  if (e.altKey) modifiers.push('Alt')
  if (e.shiftKey) modifiers.push('Shift')
  if (e.metaKey) modifiers.push('Super')

  let keyName = ''

  // Teclas F1-F24
  if (/^F([1-9]|1[0-9]|2[0-4])$/i.test(e.code)) {
    keyName = e.code.toUpperCase()
  } else if (e.code.startsWith('Key')) {
    keyName = e.code.slice(3).toUpperCase()
  } else if (e.code.startsWith('Digit')) {
    keyName = e.code.slice(5)
  } else if (e.code.startsWith('Numpad')) {
    const np = e.code.slice(6)
    if (/^[0-9]$/.test(np)) {
      keyName = `num${np}`
    } else if (np === 'Add') keyName = 'numadd'
    else if (np === 'Subtract') keyName = 'numsub'
    else if (np === 'Multiply') keyName = 'nummult'
    else if (np === 'Divide') keyName = 'numdiv'
    else if (np === 'Decimal') keyName = 'numdec'
    else keyName = np
  } else {
    switch (e.code) {
      case 'Space': keyName = 'Space'; break
      case 'Enter': keyName = 'Return'; break
      case 'Backspace': keyName = 'Backspace'; break
      case 'Delete': keyName = 'Delete'; break
      case 'Insert': keyName = 'Insert'; break
      case 'Home': keyName = 'Home'; break
      case 'End': keyName = 'End'; break
      case 'PageUp': keyName = 'PageUp'; break
      case 'PageDown': keyName = 'PageDown'; break
      case 'ArrowUp': keyName = 'Up'; break
      case 'ArrowDown': keyName = 'Down'; break
      case 'ArrowLeft': keyName = 'Left'; break
      case 'ArrowRight': keyName = 'Right'; break
      case 'Pause': keyName = 'Pause'; break
      case 'PrintScreen': keyName = 'PrintScreen'; break
      case 'ScrollLock': keyName = 'ScrollLock'; break
      case 'Tab': keyName = 'Tab'; break
      case 'Minus': keyName = '-'; break
      case 'Equal': keyName = 'Plus'; break
      case 'BracketLeft': keyName = '['; break
      case 'BracketRight': keyName = ']'; break
      case 'Backslash': keyName = '\\'; break
      case 'Semicolon': keyName = ';'; break
      case 'Quote': keyName = "'"; break
      case 'Comma': keyName = ','; break
      case 'Period': keyName = '.'; break
      case 'Slash': keyName = '/'; break
      case 'Backquote': keyName = '`'; break
      default:
        if (e.key && e.key.length === 1) {
          keyName = e.key.toUpperCase()
        } else {
          keyName = e.code || e.key
        }
    }
  }

  if (!keyName) return { accelerator: null }

  // Teclas que o Windows deixa registrar sozinhas, sem modificador, sem sequestrar a tecla de todo mundo
  const isAllowedSingleKey =
    /^F([1-9]|1[0-9]|2[0-4])$/i.test(keyName) ||
    ['Insert', 'Delete', 'Home', 'End', 'PageUp', 'PageDown', 'Pause', 'PrintScreen', 'ScrollLock', 'num0', 'num1', 'num2', 'num3', 'num4', 'num5', 'num6', 'num7', 'num8', 'num9', 'numadd', 'numsub', 'nummult', 'numdiv'].includes(keyName)

  // A pessoa escolhe a tecla que quiser — o Echo não troca nem completa nada sozinho. Só avisa quando a
  // escolha vai virar um atalho SEM modificador (ex.: só "C"): o sistema operacional então sequestra essa
  // tecla de todo teclado, em todo programa, o tempo todo (nem dá pra digitar um "c" em outro app), porque
  // é assim que atalho global sem Ctrl/Alt/Shift funciona no Windows — não é uma regra do Echo.
  const accelerator = [...modifiers, keyName].join('+')
  if (modifiers.length === 0 && !isAllowedSingleKey) {
    return {
      accelerator,
      warning: `"${keyName}" sozinha vira um atalho sem modificador: o Windows vai capturar essa tecla em QUALQUER programa enquanto o Echo estiver aberto (você não vai conseguir mais digitar "${keyName.toLowerCase()}" em lugar nenhum). Se não é isso que você quer, seguure Ctrl, Alt ou Shift junto.`
    }
  }

  return { accelerator }
}

export function formatKeyParts(keyStr: string): string[] {
  if (!keyStr || keyStr === 'none') return []
  return keyStr.split('+').map(part => {
    if (part === 'Control') return 'Ctrl'
    if (part === 'CommandOrControl') return 'Ctrl'
    if (part === 'Return') return 'Enter'
    return part
  })
}

export function GlobalShortcutRecorder({
  label,
  description,
  value,
  defaultValue,
  popularPresets = [],
  accent = '#ff6b52',
  icon,
  onChange
}: GlobalShortcutRecorderProps) {
  const [isRecording, setIsRecording] = useState(false)
  const [heldModifiers, setHeldModifiers] = useState<string[]>([])
  const [manualText, setManualText] = useState('')
  const [isManualEdit, setIsManualEdit] = useState(false)
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null)
  const cardRef = useRef<HTMLDivElement>(null)

  const keyParts = formatKeyParts(value)
  const isCustomDisabled = !value || value === 'none'

  // Listener global enquanto estiver gravando tecla
  useEffect(() => {
    if (!isRecording) return

    const handleKeyDown = (e: KeyboardEvent) => {
      e.preventDefault()
      e.stopPropagation()

      if (e.key === 'Escape') {
        setIsRecording(false)
        setHeldModifiers([])
        setFeedbackNotice(null)
        return
      }

      // Se for apenas tecla modificadora, atualiza o feedback em tempo real
      if (['Control', 'Shift', 'Alt', 'Meta', 'AltGraph'].includes(e.key)) {
        const mods: string[] = []
        if (e.ctrlKey) mods.push('Ctrl')
        if (e.altKey) mods.push('Alt')
        if (e.shiftKey) mods.push('Shift')
        setHeldModifiers(mods)
        return
      }

      const result = parseKeyboardEventToAccelerator(e)
      if (result.accelerator) {
        onChange(result.accelerator)
        setIsRecording(false)
        setHeldModifiers([])
        if (result.warning) {
          setFeedbackNotice(result.warning)
          setTimeout(() => setFeedbackNotice(null), 6000)
        } else {
          setFeedbackNotice(null)
        }
      }
    }

    const handleKeyUp = (e: KeyboardEvent) => {
      const mods: string[] = []
      if (e.ctrlKey) mods.push('Ctrl')
      if (e.altKey) mods.push('Alt')
      if (e.shiftKey) mods.push('Shift')
      setHeldModifiers(mods)
    }

    const handleClickOutside = (e: MouseEvent) => {
      if (cardRef.current && !cardRef.current.contains(e.target as Node)) {
        setIsRecording(false)
        setHeldModifiers([])
      }
    }

    window.addEventListener('keydown', handleKeyDown, true)
    window.addEventListener('keyup', handleKeyUp, true)
    window.addEventListener('mousedown', handleClickOutside, true)

    return () => {
      window.removeEventListener('keydown', handleKeyDown, true)
      window.removeEventListener('keyup', handleKeyUp, true)
      window.removeEventListener('mousedown', handleClickOutside, true)
    }
  }, [isRecording, onChange])

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = manualText.trim()
    if (!trimmed) return
    onChange(trimmed)
    setIsManualEdit(false)
  }

  return (
    <div
      ref={cardRef}
      className={`at-card${isRecording ? ' recording' : ''}${isCustomDisabled ? ' off' : ''}`}
      style={{ ['--c' as string]: accent }}
    >
      {/* Nome, descrição e estado */}
      <div className="at-card-head">
        {icon && <span className="at-card-ic">{icon}</span>}
        <div className="at-card-txt">
          <span className="at-card-title">{label}</span>
          {description && <span className="at-card-desc">{description}</span>}
        </div>
        <span className="at-card-state">{isCustomDisabled ? 'DESATIVADO' : 'ATIVO'}</span>
      </div>

      {/* Tecla, gravar, editar, limpar */}
      {!isManualEdit ? (
        <div className="at-card-row">
          <button
            type="button"
            className="at-keybox"
            onClick={() => {
              setIsRecording(true)
              setFeedbackNotice(null)
            }}
            title="Clique para gravar um atalho personalizado do seu teclado"
          >
            {isRecording ? (
              <span className="at-rec">
                <span className="at-rec-dot" />
                {heldModifiers.length > 0 ? (
                  <>
                    {heldModifiers.map(m => (
                      <kbd key={m} className="at-kbd">{m}</kbd>
                    ))}
                    <span>+ Pressione a próxima tecla...</span>
                  </>
                ) : (
                  'Pressione qualquer tecla ou combinação... (Esc cancela)'
                )}
              </span>
            ) : isCustomDisabled ? (
              <span className="at-keybox-off">Atalho desativado (clique para gravar)</span>
            ) : (
              <span className="at-keys">
                {keyParts.map((part, idx) => (
                  <React.Fragment key={idx}>
                    <kbd className="at-kbd">{part}</kbd>
                    {idx < keyParts.length - 1 && <span className="at-plus">+</span>}
                  </React.Fragment>
                ))}
              </span>
            )}
          </button>

          <button
            type="button"
            className="at-btn"
            onClick={() => {
              if (isRecording) {
                setIsRecording(false)
                setHeldModifiers([])
              } else {
                setIsRecording(true)
                setFeedbackNotice(null)
              }
            }}
          >
            {!isRecording && <span className="at-btn-dot" />}
            {isRecording ? 'Cancelar' : 'Gravar tecla'}
          </button>

          <button
            type="button"
            className="at-round"
            title="Digitar nome da tecla manualmente"
            aria-label="Digitar nome da tecla manualmente"
            onClick={() => {
              setManualText(value !== 'none' ? value : '')
              setIsManualEdit(true)
              setIsRecording(false)
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 20h4L19 9l-4-4L4 16Z" />
            </svg>
          </button>

          {!isCustomDisabled && (
            <button
              type="button"
              className="at-round"
              title="Desativar atalho"
              aria-label="Desativar atalho"
              onClick={() => onChange('none')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          )}
        </div>
      ) : (
        /* Modo de digitação manual */
        <form onSubmit={handleManualSubmit} className="at-card-row">
          <input
            type="text"
            className="at-input"
            value={manualText}
            onChange={(e) => setManualText(e.target.value)}
            placeholder="Ex: Alt+M, Ctrl+Shift+X, Delete, F8..."
            autoFocus
          />
          <button type="submit" className="at-btn">Salvar</button>
          <button type="button" className="at-btn ghost" onClick={() => setIsManualEdit(false)}>Cancelar</button>
        </form>
      )}

      {/* Aviso amigável para teclados 60% */}
      {feedbackNotice && (
        <div className="at-notice">
          <span className="at-notice-tag">Dica</span>
          <span>{feedbackNotice}</span>
        </div>
      )}

      {/* Sugestões rápidas (inclui teclados 60%) */}
      {popularPresets.length > 0 && (
        <div className="at-presets">
          <span className="at-presets-label">Sugestões rápidas</span>
          {popularPresets.map(preset => (
            <button
              key={preset}
              type="button"
              className={`at-chip${value === preset ? ' on' : ''}`}
              onClick={() => onChange(preset)}
            >
              {preset}
            </button>
          ))}
          {value !== defaultValue && (
            <button type="button" className="at-reset" onClick={() => onChange(defaultValue)}>
              Restaurar padrão ({defaultValue})
            </button>
          )}
        </div>
      )}
    </div>
  )
}
