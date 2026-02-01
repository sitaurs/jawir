import { contextBridge, ipcRenderer } from 'electron'

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // File System
  openFile: (filePath: string) => ipcRenderer.invoke('file:open', filePath),
  openFolder: (folderPath: string) => ipcRenderer.invoke('folder:open', folderPath),
  
  // App Control
  openApp: (appPath: string) => ipcRenderer.invoke('app:open', appPath),
  openURL: (url: string) => ipcRenderer.invoke('url:open', url),
  
  // Notifications
  showNotification: (options: { title: string; body: string; icon?: string }) => 
    ipcRenderer.invoke('notify:show', options),
  
  // System Info
  getSystemInfo: () => ipcRenderer.invoke('system:info'),
  
  // Event listeners for main process events
  onMqttMessage: (callback: (data: any) => void) => {
    ipcRenderer.on('mqtt:message', (_event, data) => callback(data))
    return () => ipcRenderer.removeAllListeners('mqtt:message')
  },
  
  onWakeWordDetected: (callback: () => void) => {
    ipcRenderer.on('wakeword:detected', () => callback())
    return () => ipcRenderer.removeAllListeners('wakeword:detected')
  },
})

// Type definitions for the exposed API
declare global {
  interface Window {
    electronAPI: {
      openFile: (filePath: string) => Promise<{ success: boolean; error?: string }>
      openFolder: (folderPath: string) => Promise<{ success: boolean; error?: string }>
      openApp: (appPath: string) => Promise<{ success: boolean; error?: string }>
      openURL: (url: string) => Promise<{ success: boolean; error?: string }>
      showNotification: (options: { title: string; body: string; icon?: string }) => Promise<{ success: boolean; error?: string }>
      getSystemInfo: () => Promise<{
        platform: string
        arch: string
        version: string
        electronVersion: string
        nodeVersion: string
        chromeVersion: string
      }>
      onMqttMessage: (callback: (data: any) => void) => () => void
      onWakeWordDetected: (callback: () => void) => () => void
    }
  }
}
