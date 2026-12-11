export interface GamePresenceInfo {
  name: string
  icon?: string
  startedAt?: number
  processName?: string
  /** Ícone oficial do jogo (data:image/png 32×32 tirado do .exe); null se o caminho do programa não está acessível */
  iconUrl?: string | null
}

export interface LiveKitConnectionResult {
  success: boolean
  url?: string
  token?: string
  error?: string
}

export interface AutoStartSettings {
  openAtLogin: boolean
  openAsHidden?: boolean
}

export interface ElectronAPI {
  // Screen & Process Audio Capture
  getSources: () => Promise<Array<{ id: string; name: string; thumbnail: string }>>
  restoreWindow: (sourceId: string | number) => Promise<any>
  startProcessAudioCapture: (sourceId: string | number) => Promise<any>
  stopProcessAudioCapture: () => Promise<any>
  setStreamingPriority?: (boost: boolean) => Promise<number>
  takeCrashReports?: () => Promise<Record<string, string | number | boolean | null>[]>
  onCrashReportsAvailable?: (callback: () => void) => () => void
  getCaptureMode?: () => Promise<{ mode: 'fast' | 'compat'; active: 'fast' | 'compat' }>
  setCaptureMode?: (mode: 'fast' | 'compat') => Promise<{ mode: 'fast' | 'compat'; active: 'fast' | 'compat' }>
  onScreenshareAudioChunk: (callback: (chunk: any) => void) => void

  // Auto-updater
  onUpdateAvailable: (callback: (info: { version: string }) => void) => void
  onUpdateProgress: (callback: (progress: { percent: number; transferred: number; total: number }) => void) => void
  onUpdateReady: (callback: (info: { version: string }) => void) => void
  installUpdate: () => void
  getUpdateState?: () => Promise<{ status: 'idle' | 'downloading' | 'ready'; version: string; percent: number }>
  ackUpdateReady?: (version: string) => void
  checkForUpdates: () => Promise<{ success: boolean; updateInfo?: any; error?: string }>

  // Rich Presence Game Detection
  onGameDetected: (callback: (game: GamePresenceInfo | null) => void) => void
  checkActiveGame: () => Promise<GamePresenceInfo | null>

  // Push-to-Talk Global Shortcut
  registerGlobalPTT: (shortcut: string) => Promise<{ success: boolean; error?: string }>
  unregisterGlobalPTT: () => Promise<{ success: boolean }>
  onPTTStateChange: (callback: (isPressed: boolean) => void) => void
  registerGlobalVoiceShortcut: (action: 'toggle-mute' | 'toggle-deafen', shortcut: string) => Promise<{ success: boolean; error?: string }>
  unregisterGlobalVoiceShortcut: (action: 'toggle-mute' | 'toggle-deafen') => Promise<{ success: boolean }>
  onGlobalVoiceToggle: (callback: (action: 'toggle-mute' | 'toggle-deafen') => void) => void

  // Native Notifications
  showNotification: (options: { title: string; body?: string; data?: any }) => Promise<{ success: boolean; error?: string }>
  onNotificationClicked: (callback: (data: any) => void) => void
  flashFrame?: (flag: boolean) => Promise<{ success: boolean }>
  setBackgroundRelease?: (allowed: boolean) => Promise<boolean>
  setBadgeCount?: (count: number) => Promise<{ success: boolean; count?: number }>

  // LiveKit SFU Connection & JWT Generation
  getLiveKitConnection: (params?: { room?: string; identity?: string; name?: string; avatarUrl?: string }) => Promise<LiveKitConnectionResult>

  // Windows Startup Settings
  getAutoStartSettings: () => Promise<{ openAtLogin: boolean; managedByWindows?: boolean }>
  setAutoStartSettings: (settings: AutoStartSettings) => Promise<{ success: boolean; openAtLogin?: boolean; error?: string }>

  // Window Controls
  minimizeWindow: () => Promise<void>
  maximizeWindow: () => Promise<void>
  closeWindow: () => Promise<void>
  quitApp?: () => Promise<void>
  isMaximized: () => Promise<boolean>
  setFullScreen: (flag: boolean) => Promise<void>
  isFullScreen: () => Promise<boolean>

  // Deep-Linking Protocol (echo://)
  getInitialInviteUrl: () => Promise<string | null>
  onDeepLinkInvite: (callback: (url: string) => void) => void

  // Mini Overlay Game Window
  toggleOverlay: () => Promise<boolean>
  openOverlay: () => Promise<boolean>
  closeOverlay: () => Promise<boolean>
  isOverlayOpen: () => Promise<boolean>

  // External Browser URL Opening
  openExternal: (url: string) => Promise<boolean>
  downloadAttachment?: (url: string, name: string) => Promise<{ status: 'saved' | 'cancelled' | 'failed'; path?: string }>
  showDownloadedFile?: (filePath: string) => Promise<boolean>

  // Asaas Payments & Subscriptions Integration
  asaasGetCheckoutUrl?: () => Promise<{
    success: boolean
    url: string
    cardUrl?: string
    pixUrl?: string
    price: number
    planName: string
  }>
  asaasCreatePixCharge?: (params?: { name?: string; email?: string; cpfCnpj?: string; value?: number }) => Promise<{
    success: boolean
    paymentId?: string
    value?: number
    qrCodeImage?: string | null
    copyPaste?: string | null
    expirationDate?: string | null
    error?: string
  }>
  asaasCheckPaymentStatus?: (paymentId: string) => Promise<{
    success: boolean
    status?: string
    isPaid?: boolean
    error?: string
  }>
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI
  }
}
