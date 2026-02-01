// Tool Router - Handles function calls from Gemini
// Routes to appropriate tool handlers and returns results

import { useIotStore } from '@stores/iotStore'
import { useChatStore } from '@stores/chatStore'
import { useWorkspaceStore } from '@stores/workspaceStore'

export interface ToolResult {
  success: boolean
  data?: unknown
  message: string
  error?: string
}

type ToolHandler = (args: Record<string, unknown>) => Promise<ToolResult>

// ============================================
// KICAD HANDLERS
// ============================================
async function handleCreateSchematic(args: Record<string, unknown>): Promise<ToolResult> {
  const template = args.template as string
  const projectName = (args.project_name as string) || `jawir_${template}_${Date.now()}`
  
  // Add card to workspace
  const { addCard } = useWorkspaceStore.getState()
  
  const schematicContent = getSchematicTemplate(template)
  
  addCard({
    id: `schematic_${Date.now()}`,
    type: 'kicad',
    title: `${projectName}.kicad_sch`,
    content: schematicContent,
    template,
  })
  
  return {
    success: true,
    data: { projectName, template },
    message: `Skematik ${template} berhasil dibuat dengan nama ${projectName}`,
  }
}

function getSchematicTemplate(template: string): string {
  // Return KiCad schematic templates
  const templates: Record<string, string> = {
    powerbank: `
(kicad_sch (version 20231120) (generator "jawir-os")
  (uuid "powerbank-template")
  (paper "A4")
  (title_block (title "Powerbank Module - TP4056 + DW01"))
  
  ; TP4056 Charging IC
  ; DW01 Protection IC
  ; FS8205A Dual MOSFET
  ; 18650 Battery Holder
  ; Micro USB Input
  ; Power Output with protection
)`,
    amplifier: `
(kicad_sch (version 20231120) (generator "jawir-os")
  (uuid "amplifier-template")
  (paper "A4")
  (title_block (title "5V Stereo Amplifier - PAM8403"))
  
  ; PAM8403 Stereo Amplifier IC
  ; 3.5mm Audio Jack Input
  ; Speaker Output L/R
  ; Volume Potentiometer
  ; Power Input 5V
  ; Filter Capacitors
)`,
    led_indicator: `
(kicad_sch (version 20231120) (generator "jawir-os")
  (uuid "led-indicator-template")
  (paper "A4")
  (title_block (title "LED Indicator Circuit"))
  
  ; LED (Red/Green/Blue options)
  ; Current Limiting Resistor (330Ω for 5V, 100Ω for 3.3V)
  ; GPIO Input Pin
  ; GND Connection
)`,
  }
  
  return templates[template] || templates.led_indicator
}

async function handleOpenKicadProject(args: Record<string, unknown>): Promise<ToolResult> {
  const projectPath = args.project_path as string
  
  if (window.electronAPI) {
    await window.electronAPI.openApp('kicad', projectPath)
    return {
      success: true,
      message: `Membuka project KiCad: ${projectPath}`,
    }
  }
  
  return {
    success: false,
    error: 'Electron API not available',
    message: 'Tidak dapat membuka KiCad (Electron API tidak tersedia)',
  }
}

// ============================================
// IOT HANDLERS
// ============================================
async function handleGetIotStatus(args: Record<string, unknown>): Promise<ToolResult> {
  const device = args.device as string
  const { fireDetection, fanDimmer } = useIotStore.getState()
  
  let data: Record<string, unknown> = {}
  
  if (device === 'fire_detection' || device === 'all') {
    data.fireDetection = {
      temperature: fireDetection.temperature,
      humidity: fireDetection.humidity,
      gasLevel: fireDetection.gasLevel,
      alarmActive: fireDetection.alarmActive,
      online: fireDetection.online,
    }
  }
  
  if (device === 'fan_dimmer' || device === 'all') {
    data.fanDimmer = {
      speed: fanDimmer.speed,
      isOn: fanDimmer.isOn,
      online: fanDimmer.online,
    }
  }
  
  return {
    success: true,
    data,
    message: formatIotStatus(data),
  }
}

function formatIotStatus(data: Record<string, unknown>): string {
  const parts: string[] = []
  
  if (data.fireDetection) {
    const fd = data.fireDetection as Record<string, unknown>
    parts.push(`🔥 Fire Detection: Suhu ${fd.temperature}°C, Kelembaban ${fd.humidity}%, Gas ${fd.gasLevel}%, Alarm ${fd.alarmActive ? 'AKTIF' : 'Mati'}`)
  }
  
  if (data.fanDimmer) {
    const fan = data.fanDimmer as Record<string, unknown>
    parts.push(`💨 Kipas: ${fan.isOn ? `Nyala ${fan.speed}%` : 'Mati'}`)
  }
  
  return parts.join('\n')
}

async function handleControlBuzzer(args: Record<string, unknown>): Promise<ToolResult> {
  const action = args.action as string
  const { sendCommand } = useIotStore.getState()
  
  sendCommand('buzzer', action === 'on' ? 'ON' : 'OFF')
  
  return {
    success: true,
    message: `Buzzer ${action === 'on' ? 'dinyalakan' : 'dimatikan'}`,
  }
}

async function handleSetFanSpeed(args: Record<string, unknown>): Promise<ToolResult> {
  const speed = args.speed as number
  const { sendCommand, setFanDimmer } = useIotStore.getState()
  
  // Validate speed range
  const clampedSpeed = Math.max(0, Math.min(100, speed))
  
  setFanDimmer({ speed: clampedSpeed, isOn: clampedSpeed > 0 })
  sendCommand('fan', clampedSpeed.toString())
  
  return {
    success: true,
    data: { speed: clampedSpeed },
    message: clampedSpeed === 0 
      ? 'Kipas dimatikan' 
      : `Kecepatan kipas diatur ke ${clampedSpeed}%`,
  }
}

// ============================================
// WHATSAPP HANDLERS
// ============================================
async function handleSendWhatsapp(args: Record<string, unknown>): Promise<ToolResult> {
  const contactName = args.contact_name as string
  const message = args.message as string
  
  // Add to workspace for user confirmation
  const { addCard } = useWorkspaceStore.getState()
  
  addCard({
    id: `wa_${Date.now()}`,
    type: 'whatsapp',
    title: `Kirim ke ${contactName}`,
    content: message,
    status: 'pending_confirmation',
    contactName,
  })
  
  return {
    success: true,
    data: { contactName, message, status: 'pending' },
    message: `Pesan ke ${contactName} siap dikirim. Mohon konfirmasi di panel WhatsApp.`,
  }
}

// ============================================
// COMPUTER CONTROL HANDLERS
// ============================================
async function handleOpenApplication(args: Record<string, unknown>): Promise<ToolResult> {
  const appName = args.app_name as string
  
  if (window.electronAPI) {
    await window.electronAPI.openApp(appName)
    return {
      success: true,
      message: `Membuka aplikasi ${appName}`,
    }
  }
  
  return {
    success: false,
    error: 'Electron API not available',
    message: 'Tidak dapat membuka aplikasi',
  }
}

async function handleOpenFolder(args: Record<string, unknown>): Promise<ToolResult> {
  const folderPath = args.folder_path as string
  
  if (window.electronAPI) {
    await window.electronAPI.openFolder(folderPath)
    return {
      success: true,
      message: `Membuka folder ${folderPath}`,
    }
  }
  
  return {
    success: false,
    error: 'Electron API not available',
    message: 'Tidak dapat membuka folder',
  }
}

async function handleFindFile(args: Record<string, unknown>): Promise<ToolResult> {
  const query = args.query as string
  const location = (args.location as string) || 'D:\\expo'
  
  // This would need Electron file search implementation
  return {
    success: true,
    data: { query, location, results: [] },
    message: `Mencari file "${query}" di ${location}...`,
  }
}

async function handleOpenUrl(args: Record<string, unknown>): Promise<ToolResult> {
  const url = args.url as string
  
  if (window.electronAPI) {
    await window.electronAPI.openUrl(url)
    return {
      success: true,
      message: `Membuka ${url} di browser`,
    }
  }
  
  // Fallback for web
  window.open(url, '_blank')
  return {
    success: true,
    message: `Membuka ${url}`,
  }
}

// ============================================
// WEB RESEARCH HANDLERS
// ============================================
async function handleWebSearch(args: Record<string, unknown>): Promise<ToolResult> {
  const query = args.query as string
  const numResults = (args.num_results as number) || 5
  
  // Add browser card to workspace
  const { addCard } = useWorkspaceStore.getState()
  
  addCard({
    id: `search_${Date.now()}`,
    type: 'browser',
    title: `Pencarian: ${query}`,
    content: `Mencari "${query}"...`,
    status: 'loading',
    query,
  })
  
  return {
    success: true,
    data: { query, numResults },
    message: `Melakukan pencarian web untuk "${query}"`,
  }
}

async function handleBrowseUrl(args: Record<string, unknown>): Promise<ToolResult> {
  const url = args.url as string
  const extractType = (args.extract_type as string) || 'summary'
  
  // Add browser card to workspace
  const { addCard } = useWorkspaceStore.getState()
  
  addCard({
    id: `browse_${Date.now()}`,
    type: 'browser',
    title: new URL(url).hostname,
    content: `Mengunjungi ${url}...`,
    status: 'loading',
    url,
    extractType,
  })
  
  return {
    success: true,
    data: { url, extractType },
    message: `Mengunjungi ${url}`,
  }
}

// ============================================
// GOOGLE WORKSPACE HANDLERS
// ============================================
async function handleGmailRead(args: Record<string, unknown>): Promise<ToolResult> {
  const filter = args.filter as string
  const count = (args.count as number) || 5
  
  // This would need Google API implementation
  return {
    success: true,
    data: { filter, count, emails: [] },
    message: `Membaca ${count} email ${filter}`,
  }
}

async function handleDriveList(args: Record<string, unknown>): Promise<ToolResult> {
  const folder = (args.folder as string) || 'root'
  const fileType = (args.file_type as string) || 'all'
  
  return {
    success: true,
    data: { folder, fileType, files: [] },
    message: `Menampilkan file dari Google Drive (${folder})`,
  }
}

async function handleCalendarEvents(args: Record<string, unknown>): Promise<ToolResult> {
  const range = args.range as string
  
  return {
    success: true,
    data: { range, events: [] },
    message: `Mendapatkan jadwal ${range}`,
  }
}

// ============================================
// TOOL ROUTER
// ============================================
const toolHandlers: Record<string, ToolHandler> = {
  // KiCad
  create_schematic: handleCreateSchematic,
  open_kicad_project: handleOpenKicadProject,
  
  // IoT
  get_iot_status: handleGetIotStatus,
  control_buzzer: handleControlBuzzer,
  set_fan_speed: handleSetFanSpeed,
  
  // WhatsApp
  send_whatsapp: handleSendWhatsapp,
  
  // Computer Control
  open_application: handleOpenApplication,
  open_folder: handleOpenFolder,
  find_file: handleFindFile,
  open_url: handleOpenUrl,
  
  // Web Research
  web_search: handleWebSearch,
  browse_url: handleBrowseUrl,
  
  // Google Workspace
  gmail_read: handleGmailRead,
  drive_list: handleDriveList,
  calendar_events: handleCalendarEvents,
}

/**
 * Route a function call to the appropriate handler
 */
export async function routeToolCall(
  toolName: string,
  args: Record<string, unknown>
): Promise<ToolResult> {
  const handler = toolHandlers[toolName]
  
  if (!handler) {
    return {
      success: false,
      error: `Unknown tool: ${toolName}`,
      message: `Tool "${toolName}" tidak ditemukan`,
    }
  }
  
  try {
    return await handler(args)
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error)
    return {
      success: false,
      error: errorMessage,
      message: `Error menjalankan ${toolName}: ${errorMessage}`,
    }
  }
}
