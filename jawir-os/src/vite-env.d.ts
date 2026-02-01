/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GEMINI_API_KEY: string
  readonly VITE_DEEPGRAM_API_KEY: string
  readonly VITE_MQTT_BROKER_URL: string
  readonly VITE_MQTT_USERNAME: string
  readonly VITE_MQTT_PASSWORD: string
  readonly VITE_WHATSAPP_API_URL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

// Electron API exposed via preload
interface ElectronAPI {
  openFile: (filePath: string) => Promise<boolean>
  openFolder: (folderPath: string) => Promise<boolean>
  openApp: (appPath: string) => Promise<boolean>
  openURL: (url: string) => Promise<boolean>
  showNotification: (options: { title: string; body: string; icon?: string }) => Promise<boolean>
  getSystemInfo: () => Promise<{
    platform: string
    arch: string
    appVersion: string
    electronVersion: string
    nodeVersion: string
    chromeVersion: string
  }>
  onMqttMessage: (callback: (data: unknown) => void) => void
  onWakeWordDetected: (callback: () => void) => void
}

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}

export {}
