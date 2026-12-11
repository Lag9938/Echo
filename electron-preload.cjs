const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  getSources: () => ipcRenderer.invoke('get-sources'),
  restoreWindow: (sourceId) => ipcRenderer.invoke('restore-window', sourceId),
  startProcessAudioCapture: (sourceId) => ipcRenderer.invoke('start-process-audio-capture', sourceId),
  stopProcessAudioCapture: () => ipcRenderer.invoke('stop-process-audio-capture'),
  setStreamingPriority: (boost) => ipcRenderer.invoke('set-streaming-priority', boost),
  // Quedas de processo guardadas pelo processo principal (electron/services/crashReports.js)
  takeCrashReports: () => ipcRenderer.invoke('take-crash-reports'),
  onCrashReportsAvailable: (callback) => {
    const handler = () => callback()
    ipcRenderer.on('crash-reports-available', handler)
    return () => ipcRenderer.removeListener('crash-reports-available', handler)
  },
  getCaptureMode: () => ipcRenderer.invoke('get-capture-mode'),
  setCaptureMode: (mode) => ipcRenderer.invoke('set-capture-mode', mode),
  onScreenshareAudioChunk: (callback) => {
    // Remove all existing listeners first to prevent duplicates
    ipcRenderer.removeAllListeners('screenshare-audio-chunk')
    ipcRenderer.on('screenshare-audio-chunk', (_event, chunk) => callback(chunk))
  },

  // Auto-update API
  onUpdateAvailable: (callback) => ipcRenderer.on('update-available', (_event, info) => callback(info)),
  onUpdateProgress: (callback) => ipcRenderer.on('update-progress', (_event, progress) => callback(progress)),
  onUpdateReady: (callback) => ipcRenderer.on('update-ready', (_event, info) => callback(info)),
  installUpdate: () => ipcRenderer.send('install-update'),
  getUpdateState: () => ipcRenderer.invoke('get-update-state'),
  ackUpdateReady: (version) => ipcRenderer.send('update-ready-ack', version),
  checkForUpdates: () => ipcRenderer.invoke('check-for-updates'),

  // Rich Presence Game Detection API
  onGameDetected: (callback) => {
    const handler = (_event, game) => callback(game)
    ipcRenderer.on('game-detected', handler)
    return () => ipcRenderer.removeListener('game-detected', handler)
  },
  checkActiveGame: () => ipcRenderer.invoke('check-active-game'),

  // Global Voice Shortcuts API (PTT, Mute, Deafen)
  registerGlobalPTT: (shortcut) => ipcRenderer.invoke('register-global-ptt', shortcut),
  unregisterGlobalPTT: () => ipcRenderer.invoke('unregister-global-ptt'),
  onPTTStateChange: (callback) => {
    ipcRenderer.removeAllListeners('ptt-state')
    ipcRenderer.on('ptt-state', (_event, isPressed) => callback(isPressed))
  },
  registerGlobalVoiceShortcut: (action, shortcutKey) => ipcRenderer.invoke('register-global-voice-shortcut', { action, shortcutKey }),
  unregisterGlobalVoiceShortcut: (action) => ipcRenderer.invoke('unregister-global-voice-shortcut', action),
  onGlobalVoiceToggle: (callback) => {
    ipcRenderer.removeAllListeners('global-voice-toggle')
    ipcRenderer.on('global-voice-toggle', (_event, action) => callback(action))
  },

  // Windows Native Notifications API
  showNotification: (options) => ipcRenderer.invoke('show-notification', options),
  onNotificationClicked: (callback) => {
    ipcRenderer.removeAllListeners('notification-clicked')
    ipcRenderer.on('notification-clicked', (_event, data) => callback(data))
  },
  flashFrame: (flag) => ipcRenderer.invoke('flash-frame', flag),
  setBackgroundRelease: (allowed) => ipcRenderer.invoke('set-background-release', allowed),
  setBadgeCount: (count) => ipcRenderer.invoke('set-badge-count', count),

  // LiveKit SFU API
  getLiveKitConnection: (params) => ipcRenderer.invoke('get-livekit-connection', params),

  // Auto-start with Windows (Startup) API
  getAutoStartSettings: () => ipcRenderer.invoke('get-autostart-settings'),
  setAutoStartSettings: (settings) => ipcRenderer.invoke('set-autostart-settings', settings),

  // Window Management API (Custom Controls)
  minimizeWindow: () => ipcRenderer.invoke('window-minimize'),
  maximizeWindow: () => ipcRenderer.invoke('window-maximize'),
  closeWindow: () => ipcRenderer.invoke('window-close'),
  quitApp: () => ipcRenderer.invoke('app-quit'),
  isMaximized: () => ipcRenderer.invoke('window-is-maximized'),
  setFullScreen: (flag) => ipcRenderer.invoke('window-set-fullscreen', flag),
  isFullScreen: () => ipcRenderer.invoke('window-is-fullscreen'),

  // Deep-Link Invite API
  getInitialInviteUrl: () => ipcRenderer.invoke('get-initial-invite-url'),
  onDeepLinkInvite: (callback) => {
    ipcRenderer.removeAllListeners('deep-link-invite')
    ipcRenderer.on('deep-link-invite', (_event, url) => callback(url))
  },

  // Mini Overlay Window API
  toggleOverlay: () => ipcRenderer.invoke('toggle-overlay'),
  openOverlay: () => ipcRenderer.invoke('open-overlay'),
  closeOverlay: () => ipcRenderer.invoke('close-overlay'),
  isOverlayOpen: () => ipcRenderer.invoke('is-overlay-open'),

  // Open External URL in default browser
  openExternal: (url) => ipcRenderer.invoke('shell:openExternal', url),
  // Arquivos recebidos nas conversas: baixar com "Salvar como" e mostrar na pasta
  downloadAttachment: (url, name) => ipcRenderer.invoke('download-attachment', url, name),
  showDownloadedFile: (filePath) => ipcRenderer.invoke('show-downloaded-file', filePath),

  // Asaas Payments & Subscriptions Integration
  asaasGetCheckoutUrl: () => ipcRenderer.invoke('asaas-get-checkout-url'),
  asaasCreatePixCharge: (params) => ipcRenderer.invoke('asaas-create-pix-charge', params),
  asaasCheckPaymentStatus: (paymentId) => ipcRenderer.invoke('asaas-check-payment-status', paymentId)
})
