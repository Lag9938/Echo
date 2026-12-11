import { useState, useEffect, useCallback } from 'react'
import { normalizePttKey, pttKeyAccelerator } from '../lib/pttKey'

export interface UseEchoPttOptions {
  isConnected: boolean
  setPttMode: (enabled: boolean) => void
  setPttActive: (active: boolean) => void
}

export function useEchoPtt({
  isConnected,
  setPttMode,
  setPttActive
}: UseEchoPttOptions) {
  // Push-to-Talk settings
  const [pttKey, setPttKeyState] = useState<string>(() => normalizePttKey(localStorage.getItem('echo-ptt-key')))
  const setPttKey = useCallback((key: string) => {
    const code = normalizePttKey(key)
    localStorage.setItem('echo-ptt-key', code)
    setPttKeyState(code)
  }, [])
  const [pttModeSetting, setPttModeSetting] = useState<boolean>(() => localStorage.getItem('echo-ptt-mode') === 'true')

  // Sync PTT mode with useVoiceChannel
  useEffect(() => {
    setPttMode(pttModeSetting)
  }, [pttModeSetting, setPttMode])

  // Register Global PTT Shortcut if in Electron
  useEffect(() => {
    if (pttModeSetting && (window as any).electronAPI?.registerGlobalPTT) {
      const electronKey = pttKeyAccelerator(pttKey)
      ;(window as any).electronAPI.registerGlobalPTT(electronKey)
    } else if ((window as any).electronAPI?.unregisterGlobalPTT) {
      ;(window as any).electronAPI.unregisterGlobalPTT()
    }
  }, [pttModeSetting, pttKey])

  // PTT key listener in window
  useEffect(() => {
    if (!pttModeSetting || !isConnected) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === pttKey && !e.repeat && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        setPttActive(true)
      }
    }
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === pttKey) {
        setPttActive(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [pttModeSetting, pttKey, isConnected, setPttActive])

  return {
    pttKey,
    setPttKey,
    pttModeSetting,
    setPttModeSetting
  }
}
