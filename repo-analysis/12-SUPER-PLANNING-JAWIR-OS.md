# 🎯 SUPER PLANNING - JAWIR OS
## AI Assistant Desktop untuk Expo PBL

> **Dokumen ini adalah BLUEPRINT FINAL untuk development Jawir OS**
> Dibuat berdasarkan analisis 11 repositori dan desain UI/UX
> Tanggal: 31 Januari 2026

---

# 📋 TABLE OF CONTENTS

1. [Executive Summary](#1-executive-summary)
2. [Tech Stack Final](#2-tech-stack-final)
3. [Folder Structure](#3-folder-structure)
4. [Phase Development](#4-phase-development)
5. [Component Specifications](#5-component-specifications)
6. [API & Integration Specs](#6-api--integration-specs)
7. [UI Component Map](#7-ui-component-map)
8. [Data Flow Architecture](#8-data-flow-architecture)
9. [Demo Script Final](#9-demo-script-final)
10. [Risk Mitigation](#10-risk-mitigation)
11. [Checklist Development](#11-checklist-development)

---

# 1. EXECUTIVE SUMMARY

## 🎯 Tujuan Produk
Jawir OS adalah **AI Assistant Desktop** dengan **6 FITUR UTAMA** yang setara:

| # | Fitur Utama | Deskripsi |
|---|-------------|-----------|
| 1️⃣ | **KiCad Schematic** | Membuat skematik rangkaian elektronika (powerbank, amplifier, LED) |
| 2️⃣ | **IoT Control** | Mengontrol perangkat IoT (fire detection + dimmer kipas) via MQTT |
| 3️⃣ | **WhatsApp Messaging** | Mengirim pesan WhatsApp ke kontak |
| 4️⃣ | **Computer Control** | Membuka aplikasi, mencari file, navigasi folder |
| 5️⃣ | **Web Research** | Riset web otomatis via Playwright |
| 6️⃣ | **Google Workspace** | Integrasi Gmail, Drive, Calendar, Classroom |

> **Semua fitur adalah FITUR UTAMA** - tidak ada yang sekunder!

## 👥 Target Demo Expo
- **Durasi**: 5-7 menit (extended untuk cover semua fitur)
- **Audience**: Juri/dosen + pengunjung
- **Fokus**: Demonstrasi SEMUA 6 fitur utama

## 📊 Fitur Priority Matrix

| Priority | Fitur | Status Target | Demo Time |
|----------|-------|---------------|-----------|
| 🔴 P0 | UI Shell (Electron + React) | WAJIB 100% | - |
| 🔴 P0 | Voice Input (PTT + STT) | WAJIB 100% | - |
| 🔴 P0 | Gemini Integration (Brain) | WAJIB 100% | - |
| 🔴 P0 | Wake Word "Jawir" | WAJIB 100% | - |
| 🔴 P0 | TTS Voice Response | WAJIB 100% | - |
| ⭐ MAIN | KiCad Schematic (3 template) | WAJIB 100% | 90 detik |
| ⭐ MAIN | IoT Fire Detection | WAJIB 100% | 60 detik |
| ⭐ MAIN | IoT Dimmer Kipas | WAJIB 100% | 30 detik |
| ⭐ MAIN | WhatsApp Send Message | WAJIB 100% | 45 detik |
| ⭐ MAIN | Computer Control | WAJIB 100% | 30 detik |
| ⭐ MAIN | Web Research (Playwright) | WAJIB 100% | 45 detik |
| ⭐ MAIN | Google Workspace | WAJIB 100% | 30 detik |
| 🟢 BONUS | Upload Document | NICE TO HAVE | - |

---

# 2. TECH STACK FINAL

## 🖥️ Frontend (Desktop App)

| Layer | Technology | Version | Purpose |
|-------|------------|---------|---------|
| Framework | Electron | 28.x | Desktop wrapper |
| Build Tool | Vite | 5.x | Fast bundling |
| UI Library | React | 18.x | Component-based UI |
| Language | TypeScript | 5.x | Type safety |
| Styling | Tailwind CSS | 3.x | Utility-first CSS |
| State | Zustand | 4.x | Simple state management |
| Icons | Material Symbols | - | Google icons |
| Font | Inter | - | Primary typeface |

## 🔌 Backend Services

| Service | Technology | Purpose |
|---------|------------|---------|
| Main Process | Electron IPC | Native APIs, file system |
| Tool Router | Express.js | HTTP API untuk tools |
| MQTT Client | mqtt.js | IoT communication |
| WebSocket | ws | Real-time updates |

## 🧠 AI & Voice

| Component | Service/Library | Purpose |
|-----------|-----------------|---------|
| LLM Brain | Google Gemini 1.5 Pro | Function calling + reasoning |
| STT | Deepgram | Speech-to-text realtime |
| TTS | Edge TTS / Google TTS | Text-to-speech (Javanese accent) |
| Wake Word | openWakeWord | Local "Jawir" detection |

## 🔧 Tool Integrations

| Tool | Method | Source |
|------|--------|--------|
| KiCad | MCP Server (stdio) | mixelpixx/KiCAD-MCP-Server |
| WhatsApp | REST API | go-whatsapp-web-multidevice |
| Browser | MCP Server | playwright-mcp |
| Computer | Python subprocess | open-interpreter |
| IoT | MQTT Protocol | ESP32 devices |

## 📡 External Services

| Service | Purpose | Auth Method |
|---------|---------|-------------|
| Gemini API | AI processing | API Key |
| Deepgram API | STT | API Key |
| MQTT Broker | IoT messaging | Username/Password |
| Google APIs | Workspace | OAuth 2.0 |

---

# 3. FOLDER STRUCTURE

```
d:\expo\jawir-os\
├── 📁 electron/                    # Electron main process
│   ├── main.ts                     # Entry point
│   ├── preload.ts                  # Context bridge
│   ├── ipc/                        # IPC handlers
│   │   ├── file-system.ts          # File operations
│   │   ├── app-control.ts          # Open apps, folders
│   │   └── system-info.ts          # System information
│   └── services/                   # Main process services
│       ├── mqtt-client.ts          # MQTT connection
│       ├── mcp-manager.ts          # MCP server management
│       └── wake-word.ts            # Wake word detection
│
├── 📁 src/                         # React frontend
│   ├── main.tsx                    # React entry
│   ├── App.tsx                     # Root component
│   │
│   ├── 📁 components/              # UI Components
│   │   ├── 📁 layout/
│   │   │   ├── Header.tsx          # Top bar with batik trim
│   │   │   ├── Sidebar.tsx         # Chat panel (left)
│   │   │   ├── Workspace.tsx       # Main content (right)
│   │   │   └── StatusBadge.tsx     # Standby/Listening status
│   │   │
│   │   ├── 📁 chat/
│   │   │   ├── ChatPanel.tsx       # Chat container
│   │   │   ├── ChatBubble.tsx      # Message bubble (user/AI)
│   │   │   ├── ChatInput.tsx       # Text input + mic button
│   │   │   └── VoiceVisualizer.tsx # Audio waveform bars
│   │   │
│   │   ├── 📁 workspace/
│   │   │   ├── TabNavigation.tsx   # KiCad/Browser/WA/Google/IoT
│   │   │   ├── WorkspaceCard.tsx   # Generic result card
│   │   │   ├── KiCadCard.tsx       # Schematic result
│   │   │   ├── WhatsAppCard.tsx    # Message draft/sent
│   │   │   ├── IoTDeviceCard.tsx   # Device status + control
│   │   │   ├── BrowserCard.tsx     # Research results
│   │   │   └── GoogleCard.tsx      # Drive/Gmail cards
│   │   │
│   │   ├── 📁 modals/
│   │   │   ├── ConfirmationModal.tsx   # Action confirmation
│   │   │   ├── ListeningOverlay.tsx    # Voice recording UI
│   │   │   └── SettingsModal.tsx       # Settings pages
│   │   │
│   │   ├── 📁 iot/
│   │   │   ├── FireDetectionCard.tsx   # Fire sensor display
│   │   │   ├── DimmerFanCard.tsx       # Fan speed control
│   │   │   ├── TemperatureGauge.tsx    # Circular temp display
│   │   │   ├── GasLevelBar.tsx         # Gas level indicator
│   │   │   └── MqttLogPanel.tsx        # MQTT message log
│   │   │
│   │   └── 📁 settings/
│   │       ├── VoiceSettings.tsx       # Mic, PTT, voice model
│   │       ├── AppearanceSettings.tsx  # Theme, colors
│   │       ├── IntegrationSettings.tsx # Connected services
│   │       ├── SecuritySettings.tsx    # Permissions
│   │       └── AboutPage.tsx           # Version info
│   │
│   ├── 📁 hooks/                   # Custom React hooks
│   │   ├── useVoiceRecording.ts    # PTT + audio capture
│   │   ├── useWakeWord.ts          # Wake word detection
│   │   ├── useMqtt.ts              # MQTT subscribe/publish
│   │   ├── useGemini.ts            # AI chat + function call
│   │   └── useToast.ts             # Notifications
│   │
│   ├── 📁 stores/                  # Zustand stores
│   │   ├── chatStore.ts            # Chat messages
│   │   ├── workspaceStore.ts       # Workspace cards/tabs
│   │   ├── iotStore.ts             # IoT device states
│   │   ├── settingsStore.ts        # User preferences
│   │   └── voiceStore.ts           # Voice/listening state
│   │
│   ├── 📁 services/                # API services
│   │   ├── gemini.ts               # Gemini API client
│   │   ├── deepgram.ts             # STT service
│   │   ├── tts.ts                  # Text-to-speech
│   │   ├── whatsapp.ts             # WhatsApp API client
│   │   ├── kicad-mcp.ts            # KiCad MCP client
│   │   ├── playwright-mcp.ts       # Browser MCP client
│   │   └── google-workspace.ts     # Google APIs
│   │
│   ├── 📁 types/                   # TypeScript types
│   │   ├── chat.ts
│   │   ├── workspace.ts
│   │   ├── iot.ts
│   │   ├── kicad.ts
│   │   └── gemini.ts
│   │
│   ├── 📁 utils/                   # Utility functions
│   │   ├── formatters.ts           # Date, number formatting
│   │   ├── audio.ts                # Audio processing
│   │   └── validators.ts           # Input validation
│   │
│   └── 📁 styles/
│       ├── globals.css             # Global styles + Tailwind
│       └── batik-pattern.css       # Batik trim pattern
│
├── 📁 mcp-servers/                 # MCP server wrappers
│   ├── kicad/                      # KiCad MCP
│   │   ├── index.ts
│   │   └── tools.ts
│   └── playwright/                 # Playwright MCP
│       ├── index.ts
│       └── tools.ts
│
├── 📁 tools/                       # Tool implementations
│   ├── router.ts                   # Tool routing logic
│   ├── kicad-tools.ts              # KiCad tool handlers
│   ├── whatsapp-tools.ts           # WhatsApp tool handlers
│   ├── iot-tools.ts                # IoT tool handlers
│   ├── computer-tools.ts           # Computer control handlers
│   └── google-tools.ts             # Google Workspace handlers
│
├── 📁 templates/                   # KiCad templates
│   ├── powerbank-module.json       # Template 1
│   ├── amplifier-5v.json           # Template 2
│   └── led-indicator.json          # Template 3 (backup)
│
├── 📁 assets/
│   ├── 📁 icons/
│   ├── 📁 sounds/
│   │   ├── notification.mp3
│   │   ├── alert.mp3
│   │   └── success.mp3
│   └── 📁 images/
│
├── 📁 config/
│   ├── tailwind.config.js
│   ├── vite.config.ts
│   └── electron-builder.json
│
├── .env                            # Environment variables
├── .env.example
├── package.json
├── tsconfig.json
└── README.md
```

---

# 4. PHASE DEVELOPMENT

## 📅 Timeline Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                    DEVELOPMENT TIMELINE                              │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  PHASE 1: Foundation (Hari 1-3)                                     │
│  ════════════════════════════════                                   │
│  □ Project setup (Electron + Vite + React + Tailwind)               │
│  □ UI Shell (Header, Sidebar, Workspace layout)                     │
│  □ Theme system (colors, fonts, batik pattern)                      │
│  □ Basic routing (tabs, modals)                                     │
│                                                                      │
│  PHASE 2: Voice Core (Hari 4-6)                                     │
│  ════════════════════════════════                                   │
│  □ PTT button implementation                                        │
│  □ Audio recording + visualization                                  │
│  □ Deepgram STT integration                                         │
│  □ Chat panel (messages display)                                    │
│  □ Listening overlay UI                                             │
│                                                                      │
│  PHASE 3: AI Brain (Hari 7-9)                                       │
│  ════════════════════════════════                                   │
│  □ Gemini API integration                                           │
│  □ Function calling setup                                           │
│  □ Tool router architecture                                         │
│  □ Response handling + TTS                                          │
│                                                                      │
│  PHASE 4: KiCad Integration (Hari 10-13) ⭐ CRITICAL                │
│  ════════════════════════════════                                   │
│  □ MCP server setup                                                 │
│  □ 3 schematic templates                                            │
│  □ KiCad card UI                                                    │
│  □ Open in KiCad functionality                                      │
│  □ Testing & debugging                                              │
│                                                                      │
│  PHASE 5: IoT Integration (Hari 14-16)                              │
│  ════════════════════════════════                                   │
│  □ MQTT client setup                                                │
│  □ Fire detection card                                              │
│  □ Dimmer fan card (ketika kode tersedia)                          │
│  □ Alert notifications                                              │
│  □ Voice commands for IoT                                           │
│                                                                      │
│  PHASE 6: WhatsApp + Extras (Hari 17-19)                            │
│  ════════════════════════════════                                   │
│  □ WhatsApp API integration                                         │
│  □ Send message flow                                                │
│  □ Confirmation modal                                               │
│  □ Wake word integration                                            │
│  □ Computer control (buka app, cari file)                          │
│                                                                      │
│  PHASE 7: Polish & Demo (Hari 20-21)                                │
│  ════════════════════════════════                                   │
│  □ Demo script testing                                              │
│  □ Error handling                                                   │
│  □ Fallback mechanisms                                              │
│  □ Final UI polish                                                  │
│  □ Build & packaging                                                │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

---

## PHASE 1: Foundation (Detail)

### 1.1 Project Setup

**Command sequence:**
```bash
# 1. Create project dari electron-vite-react template
cd d:\expo
npx degit electron-vite/electron-vite-react jawir-os
cd jawir-os

# 2. Install dependencies
npm install

# 3. Install additional packages
npm install zustand @tanstack/react-query mqtt
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# 4. Verify setup
npm run dev
```

### 1.2 Tailwind Configuration

**File: `tailwind.config.js`**
```javascript
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "primary": "#dab80b",
        "primary-hover": "#bfa10a",
        "background-light": "#f8f8f5",
        "background-dark": "#221f10",
        "coffee-dark": "#181711",
        "coffee-medium": "#2d2a1e",
        "coffee-light": "#393628",
        "cream": "#f1f0ea",
        "cream-muted": "#bab59c",
      },
      fontFamily: {
        display: ["Inter", "sans-serif"],
      },
    },
  },
  plugins: [],
}
```

### 1.3 UI Shell Components

**Header.tsx - Key Elements:**
- Logo (spa icon) + "Jawir OS" text
- Status badge (Standby/Listening/Processing)
- Settings button + History button
- User avatar

**Layout Structure:**
```
┌─────────────────────────────────────────────────────────────┐
│ [batik-trim 1.5px]                                          │
│ [Logo] Jawir OS          [Status Badge]     [⚙️] [📜] [👤] │
├───────────────────┬─────────────────────────────────────────┤
│                   │                                         │
│   CHAT SIDEBAR    │           WORKSPACE                     │
│   (420-480px)     │           (flex-1)                      │
│                   │                                         │
│  ┌─────────────┐  │  [Tab: KiCad | Browser | WA | IoT]     │
│  │ User msg    │  │                                         │
│  └─────────────┘  │  ┌─────────────────────────────────┐   │
│  ┌─────────────┐  │  │                                 │   │
│  │ AI response │  │  │     WORKSPACE CARDS             │   │
│  └─────────────┘  │  │                                 │   │
│                   │  └─────────────────────────────────┘   │
│  ┌─────────────┐  │                                         │
│  │ [Input] [🎤]│  │                                         │
│  └─────────────┘  │                                         │
└───────────────────┴─────────────────────────────────────────┘
```

---

## PHASE 2: Voice Core (Detail)

### 2.1 Voice State Machine

```
┌─────────┐    wake word/PTT    ┌───────────┐
│ STANDBY │ ─────────────────▶ │ LISTENING │
└─────────┘                     └───────────┘
     ▲                               │
     │                               │ release PTT / silence
     │                               ▼
     │                         ┌─────────────┐
     │                         │ TRANSCRIBING│
     │                         └─────────────┘
     │                               │
     │                               │ text ready
     │                               ▼
     │                         ┌───────────┐
     │                         │ PROCESSING│
     │                         └───────────┘
     │                               │
     │                               │ response ready
     │                               ▼
     │                         ┌───────────┐
     └──────────────────────── │ RESPONDING│
              done             └───────────┘
```

### 2.2 Voice Store (Zustand)

```typescript
// src/stores/voiceStore.ts
interface VoiceState {
  status: 'standby' | 'listening' | 'transcribing' | 'processing' | 'responding';
  transcript: string;
  audioLevel: number;  // 0-100 for visualizer
  isWakeWordActive: boolean;
  
  // Actions
  startListening: () => void;
  stopListening: () => void;
  setTranscript: (text: string) => void;
  setStatus: (status: VoiceState['status']) => void;
  setAudioLevel: (level: number) => void;
}
```

### 2.3 PTT Implementation

```typescript
// src/hooks/useVoiceRecording.ts
export function useVoiceRecording() {
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const audioChunks = useRef<Blob[]>([]);
  
  const startRecording = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorder.current = new MediaRecorder(stream);
    
    mediaRecorder.current.ondataavailable = (e) => {
      audioChunks.current.push(e.data);
    };
    
    mediaRecorder.current.onstop = async () => {
      const audioBlob = new Blob(audioChunks.current, { type: 'audio/webm' });
      await sendToDeepgram(audioBlob);
      audioChunks.current = [];
    };
    
    mediaRecorder.current.start();
    setIsRecording(true);
  };
  
  const stopRecording = () => {
    mediaRecorder.current?.stop();
    setIsRecording(false);
  };
  
  return { isRecording, startRecording, stopRecording };
}
```

### 2.4 Deepgram Integration

```typescript
// src/services/deepgram.ts
const DEEPGRAM_API_KEY = process.env.DEEPGRAM_API_KEY;

export async function transcribeAudio(audioBlob: Blob): Promise<string> {
  const response = await fetch('https://api.deepgram.com/v1/listen?model=nova-2&language=id', {
    method: 'POST',
    headers: {
      'Authorization': `Token ${DEEPGRAM_API_KEY}`,
      'Content-Type': 'audio/webm',
    },
    body: audioBlob,
  });
  
  const data = await response.json();
  return data.results.channels[0].alternatives[0].transcript;
}
```

---

## PHASE 3: AI Brain (Detail)

### 3.1 Gemini Tool Definitions

```typescript
// src/services/gemini.ts
const TOOLS = [
  // KiCad Tools
  {
    name: "create_schematic",
    description: "Membuat skematik rangkaian elektronika di KiCad",
    parameters: {
      type: "object",
      properties: {
        circuit_type: {
          type: "string",
          description: "Jenis rangkaian: powerbank, amplifier, led_indicator"
        },
        specifications: {
          type: "object",
          description: "Spesifikasi tambahan (voltage, current, dll)"
        }
      },
      required: ["circuit_type"]
    }
  },
  
  // WhatsApp Tools
  {
    name: "send_whatsapp",
    description: "Mengirim pesan WhatsApp ke kontak",
    parameters: {
      type: "object",
      properties: {
        contact_name: { type: "string" },
        message: { type: "string" }
      },
      required: ["contact_name", "message"]
    }
  },
  
  // IoT Tools
  {
    name: "control_iot",
    description: "Mengontrol perangkat IoT",
    parameters: {
      type: "object",
      properties: {
        device: { type: "string", enum: ["fire_detection", "fan_dimmer"] },
        action: { type: "string" },
        value: { type: "number" }
      },
      required: ["device", "action"]
    }
  },
  
  // Computer Tools
  {
    name: "open_application",
    description: "Membuka aplikasi di komputer",
    parameters: {
      type: "object",
      properties: {
        app_name: { type: "string" }
      },
      required: ["app_name"]
    }
  },
  {
    name: "find_file",
    description: "Mencari file di komputer",
    parameters: {
      type: "object",
      properties: {
        query: { type: "string" },
        location: { type: "string" }
      },
      required: ["query"]
    }
  }
];
```

### 3.2 Gemini Chat Function

```typescript
export async function chatWithGemini(
  userMessage: string,
  chatHistory: Message[]
): Promise<GeminiResponse> {
  const model = genAI.getGenerativeModel({ 
    model: "gemini-1.5-pro",
    tools: [{ functionDeclarations: TOOLS }]
  });
  
  const chat = model.startChat({
    history: chatHistory.map(m => ({
      role: m.role,
      parts: [{ text: m.content }]
    })),
    systemInstruction: SYSTEM_PROMPT
  });
  
  const result = await chat.sendMessage(userMessage);
  const response = result.response;
  
  // Check for function calls
  if (response.functionCalls()) {
    return {
      type: 'function_call',
      functionCalls: response.functionCalls()
    };
  }
  
  return {
    type: 'text',
    text: response.text()
  };
}
```

### 3.3 System Prompt

```typescript
const SYSTEM_PROMPT = `
Kamu adalah Jawir, asisten AI berbahasa Jawa halus dan Indonesia.
Kamu membantu user dalam:
1. Membuat skematik rangkaian elektronika dengan KiCad
2. Mengirim pesan WhatsApp
3. Mengontrol perangkat IoT (sensor kebakaran, dimmer kipas)
4. Membuka aplikasi dan mencari file di komputer
5. Riset web

Personality:
- Ramah dan sopan (gunakan "Mas", "Mbak")
- Kadang sisipkan bahasa Jawa ("Nggih", "Monggo", "Sampun")
- Selalu konfirmasi sebelum aksi sensitif (kirim pesan, hapus file)
- Jelaskan apa yang sedang dilakukan

Untuk KiCad, kamu bisa membuat:
- Modul powerbank (charging + discharging circuit)
- Amplifier 5V (audio amplifier sederhana)
- LED indicator circuit

Response format:
- Singkat dan jelas
- Kalau perlu menjalankan tool, jelaskan dulu apa yang akan dilakukan
`;
```

---

## PHASE 4: KiCad Integration (Detail)

### 4.1 KiCad Templates

**Template 1: Modul Powerbank**
```json
{
  "name": "Powerbank Module",
  "description": "Modul charging dan discharging untuk powerbank",
  "components": [
    { "ref": "U1", "value": "TP4056", "footprint": "SOP-8", "description": "Li-ion charger IC" },
    { "ref": "U2", "value": "MT3608", "footprint": "SOT23-6", "description": "Boost converter" },
    { "ref": "C1", "value": "10uF", "footprint": "0805", "description": "Input capacitor" },
    { "ref": "C2", "value": "22uF", "footprint": "0805", "description": "Output capacitor" },
    { "ref": "L1", "value": "4.7uH", "footprint": "1206", "description": "Boost inductor" },
    { "ref": "R1", "value": "1.2k", "footprint": "0603", "description": "Program resistor" },
    { "ref": "D1", "value": "SS14", "footprint": "SMA", "description": "Schottky diode" },
    { "ref": "J1", "value": "USB_Micro", "footprint": "USB_Micro", "description": "Charging port" },
    { "ref": "J2", "value": "USB_A", "footprint": "USB_A", "description": "Output port" },
    { "ref": "BT1", "value": "18650", "footprint": "Battery_Holder", "description": "Li-ion cell" }
  ],
  "nets": [
    { "name": "VIN", "pins": ["J1.1", "U1.VIN", "C1.1"] },
    { "name": "VBAT", "pins": ["U1.BAT", "U2.VIN", "BT1.+"] },
    { "name": "VOUT", "pins": ["U2.VOUT", "C2.1", "J2.1"] },
    { "name": "GND", "pins": ["J1.5", "U1.GND", "U2.GND", "C1.2", "C2.2", "BT1.-", "J2.4"] }
  ]
}
```

**Template 2: Amplifier 5V**
```json
{
  "name": "Audio Amplifier 5V",
  "description": "Amplifier audio sederhana dengan PAM8403",
  "components": [
    { "ref": "U1", "value": "PAM8403", "footprint": "SOP-16", "description": "Class-D amplifier" },
    { "ref": "C1", "value": "10uF", "footprint": "0805", "description": "Input decoupling" },
    { "ref": "C2", "value": "10uF", "footprint": "0805", "description": "Power decoupling" },
    { "ref": "C3", "value": "1uF", "footprint": "0603", "description": "Input coupling L" },
    { "ref": "C4", "value": "1uF", "footprint": "0603", "description": "Input coupling R" },
    { "ref": "R1", "value": "10k", "footprint": "0603", "description": "Volume pot" },
    { "ref": "J1", "value": "Audio_Jack_3.5mm", "footprint": "PJ-307", "description": "Audio input" },
    { "ref": "J2", "value": "Conn_01x02", "footprint": "Terminal_2P", "description": "Speaker L" },
    { "ref": "J3", "value": "Conn_01x02", "footprint": "Terminal_2P", "description": "Speaker R" },
    { "ref": "J4", "value": "Conn_01x02", "footprint": "Terminal_2P", "description": "Power in" }
  ],
  "nets": [
    { "name": "VCC", "pins": ["J4.1", "U1.VDD", "C2.1"] },
    { "name": "GND", "pins": ["J4.2", "U1.GND", "C2.2", "J1.GND"] },
    { "name": "INL", "pins": ["J1.L", "C3.1"] },
    { "name": "INR", "pins": ["J1.R", "C4.1"] },
    { "name": "OUTL+", "pins": ["U1.OUTL+", "J2.1"] },
    { "name": "OUTL-", "pins": ["U1.OUTL-", "J2.2"] },
    { "name": "OUTR+", "pins": ["U1.OUTR+", "J3.1"] },
    { "name": "OUTR-", "pins": ["U1.OUTR-", "J3.2"] }
  ]
}
```

**Template 3: LED Indicator (Backup)**
```json
{
  "name": "LED Indicator Circuit",
  "description": "Rangkaian LED indikator sederhana dengan resistor",
  "components": [
    { "ref": "D1", "value": "LED_Red", "footprint": "LED_5mm", "description": "Red LED" },
    { "ref": "D2", "value": "LED_Green", "footprint": "LED_5mm", "description": "Green LED" },
    { "ref": "D3", "value": "LED_Blue", "footprint": "LED_5mm", "description": "Blue LED" },
    { "ref": "R1", "value": "220", "footprint": "0603", "description": "Current limiting" },
    { "ref": "R2", "value": "220", "footprint": "0603", "description": "Current limiting" },
    { "ref": "R3", "value": "100", "footprint": "0603", "description": "Current limiting" },
    { "ref": "J1", "value": "Conn_01x04", "footprint": "Header_4P", "description": "Control header" }
  ],
  "nets": [
    { "name": "VCC", "pins": ["J1.1"] },
    { "name": "LED1", "pins": ["J1.2", "R1.1"] },
    { "name": "LED2", "pins": ["J1.3", "R2.1"] },
    { "name": "LED3", "pins": ["J1.4", "R3.1"] }
  ]
}
```

### 4.2 KiCad MCP Integration

```typescript
// src/services/kicad-mcp.ts
import { spawn } from 'child_process';

class KiCadMCPClient {
  private process: ChildProcess | null = null;
  
  async start() {
    // Start MCP server
    this.process = spawn('python', [
      '-m', 'kicad_mcp_server',
      '--stdio'
    ]);
    
    // Setup communication
    this.process.stdout.on('data', this.handleResponse);
  }
  
  async createSchematic(template: SchematicTemplate): Promise<string> {
    // 1. Create new schematic
    await this.callTool('create_schematic', {
      name: template.name,
      path: `D:/Projects/KiCad/${template.name}`
    });
    
    // 2. Add components
    for (const comp of template.components) {
      await this.callTool('add_component', {
        reference: comp.ref,
        value: comp.value,
        footprint: comp.footprint
      });
    }
    
    // 3. Create nets
    for (const net of template.nets) {
      await this.callTool('create_net', {
        name: net.name,
        pins: net.pins
      });
    }
    
    // 4. Save and return path
    await this.callTool('save_schematic');
    
    return `D:/Projects/KiCad/${template.name}/${template.name}.kicad_sch`;
  }
  
  async openInKiCad(schematicPath: string) {
    spawn('kicad', [schematicPath], { detached: true });
  }
}
```

---

## PHASE 5: IoT Integration (Detail)

### 5.1 MQTT Configuration

```typescript
// src/config/mqtt.ts
export const MQTT_CONFIG = {
  // Akan diupdate dengan IP VPS nanti
  broker: 'mqtt://YOUR_VPS_IP:1883',
  options: {
    username: 'zaks',
    password: 'enggangodinginmcu',
    clientId: `jawir-os-${Date.now()}`
  },
  topics: {
    // Fire Detection
    fireDetection: {
      telemetry: 'nimak/deteksi-api/telemetry',
      command: 'nimak/deteksi-api/cmd',
      alert: 'lab/zaks/alert',
      status: 'lab/zaks/status',
      event: 'lab/zaks/event'
    },
    // Dimmer Kipas (akan diupdate)
    fanDimmer: {
      telemetry: 'lab/zaks/fan/telemetry',
      command: 'lab/zaks/fan/cmd',
      status: 'lab/zaks/fan/status'
    }
  }
};
```

### 5.2 IoT Store

```typescript
// src/stores/iotStore.ts
interface FireDetectionState {
  temperature: number | null;
  humidity: number | null;
  gasLevel: number;
  flameDetected: boolean;
  alarmActive: boolean;
  isOnline: boolean;
  lastUpdate: Date | null;
}

interface FanDimmerState {
  speed: number;  // 0-100
  isOn: boolean;
  isOnline: boolean;
  lastUpdate: Date | null;
}

interface IoTStore {
  fireDetection: FireDetectionState;
  fanDimmer: FanDimmerState;
  mqttLogs: MqttLogEntry[];
  
  // Actions
  updateFireDetection: (data: Partial<FireDetectionState>) => void;
  updateFanDimmer: (data: Partial<FanDimmerState>) => void;
  addMqttLog: (log: MqttLogEntry) => void;
  sendCommand: (device: 'fire' | 'fan', command: string, value?: number) => void;
}
```

### 5.3 Fire Detection Card Component

```tsx
// src/components/iot/FireDetectionCard.tsx
export function FireDetectionCard() {
  const { fireDetection, sendCommand } = useIoTStore();
  
  return (
    <div className="bg-gradient-to-br from-[#fffefb] to-cream rounded-2xl p-6 
                    border border-primary/40 shadow-xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-xl bg-white border border-gray-200 
                          flex items-center justify-center shadow-sm">
            <span className="material-symbols-outlined text-orange-600">
              local_fire_department
            </span>
          </div>
          <div>
            <h3 className="font-bold text-lg text-coffee-dark">Deteksi Kebakaran</h3>
            <p className="text-xs text-gray-500">Lab Workshop</p>
          </div>
        </div>
        <StatusBadge status={fireDetection.isOnline ? 'online' : 'offline'} />
      </div>
      
      {/* Metrics Grid */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <MetricCard
          icon="thermostat"
          label="Suhu"
          value={`${fireDetection.temperature ?? '--'}°C`}
          color="orange"
        />
        <MetricCard
          icon="humidity_percentage"
          label="Kelembaban"
          value={`${fireDetection.humidity ?? '--'}%`}
          color="blue"
        />
        <MetricCard
          icon="air"
          label="Gas Level"
          value={fireDetection.gasLevel}
          color="purple"
          max={4095}
        />
        <MetricCard
          icon="local_fire_department"
          label="Api"
          value={fireDetection.flameDetected ? 'TERDETEKSI!' : 'Tidak ada'}
          color={fireDetection.flameDetected ? 'red' : 'green'}
        />
      </div>
      
      {/* Alarm Status */}
      {fireDetection.alarmActive && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 mb-4
                        flex items-center justify-between animate-pulse">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-red-500">warning</span>
            <span className="font-bold text-red-600">ALARM AKTIF!</span>
          </div>
          <button
            onClick={() => sendCommand('fire', 'BUZZER_OFF')}
            className="px-4 py-2 bg-red-500 text-white rounded-lg font-medium
                       hover:bg-red-600 transition-colors"
          >
            Matikan
          </button>
        </div>
      )}
      
      {/* Control Buttons */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => sendCommand('fire', 'BUZZER_ON')}
          className="py-2 px-4 bg-coffee-light text-white rounded-lg 
                     hover:bg-coffee-medium transition-colors text-sm font-medium
                     flex items-center justify-center gap-2"
        >
          <span className="material-symbols-outlined text-base">volume_up</span>
          Test Buzzer
        </button>
        <button
          onClick={() => sendCommand('fire', 'REFRESH')}
          className="py-2 px-4 bg-coffee-light text-white rounded-lg 
                     hover:bg-coffee-medium transition-colors text-sm font-medium
                     flex items-center justify-center gap-2"
        >
          <span className="material-symbols-outlined text-base">refresh</span>
          Refresh
        </button>
      </div>
    </div>
  );
}
```

### 5.4 Dimmer Fan Card Component

```tsx
// src/components/iot/DimmerFanCard.tsx
export function DimmerFanCard() {
  const { fanDimmer, sendCommand } = useIoTStore();
  const [sliderValue, setSliderValue] = useState(fanDimmer.speed);
  
  return (
    <div className="bg-gradient-to-br from-[#fffefb] to-cream rounded-2xl p-6 
                    border border-primary/40 shadow-xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-xl bg-white border border-gray-200 
                          flex items-center justify-center shadow-sm">
            <span className="material-symbols-outlined text-blue-600">
              mode_fan
            </span>
          </div>
          <div>
            <h3 className="font-bold text-lg text-coffee-dark">Dimmer Kipas</h3>
            <p className="text-xs text-gray-500">Lab Workshop</p>
          </div>
        </div>
        <StatusBadge status={fanDimmer.isOnline ? 'online' : 'offline'} />
      </div>
      
      {/* Fan Speed Display */}
      <div className="flex flex-col items-center justify-center py-8">
        <div className="relative size-32">
          {/* Circular progress */}
          <svg className="size-full -rotate-90 transform" viewBox="0 0 36 36">
            <path
              className="text-gray-200"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
            />
            <path
              className="text-blue-500"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeDasharray={`${fanDimmer.speed}, 100`}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold text-coffee-dark">
              {fanDimmer.speed}%
            </span>
            <span className="text-xs text-gray-500">Speed</span>
          </div>
        </div>
        
        {/* Fan icon animation */}
        <span 
          className={`material-symbols-outlined text-5xl text-blue-500 mt-4
                      ${fanDimmer.isOn ? 'animate-spin' : ''}`}
          style={{ animationDuration: `${2 - (fanDimmer.speed / 100)}s` }}
        >
          mode_fan
        </span>
      </div>
      
      {/* Speed Slider */}
      <div className="space-y-2 mb-6">
        <div className="flex justify-between text-sm">
          <span className="text-gray-500">Kecepatan</span>
          <span className="font-medium text-coffee-dark">{sliderValue}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={sliderValue}
          onChange={(e) => setSliderValue(Number(e.target.value))}
          onMouseUp={() => sendCommand('fan', 'SET_SPEED', sliderValue)}
          className="w-full"
        />
        <div className="flex justify-between text-xs text-gray-400">
          <span>0%</span>
          <span>50%</span>
          <span>100%</span>
        </div>
      </div>
      
      {/* Quick Controls */}
      <div className="grid grid-cols-3 gap-2">
        <button
          onClick={() => sendCommand('fan', 'SET_SPEED', 0)}
          className="py-2 bg-gray-100 rounded-lg text-sm font-medium
                     hover:bg-gray-200 transition-colors"
        >
          OFF
        </button>
        <button
          onClick={() => sendCommand('fan', 'SET_SPEED', 50)}
          className="py-2 bg-blue-100 text-blue-600 rounded-lg text-sm font-medium
                     hover:bg-blue-200 transition-colors"
        >
          50%
        </button>
        <button
          onClick={() => sendCommand('fan', 'SET_SPEED', 100)}
          className="py-2 bg-blue-500 text-white rounded-lg text-sm font-medium
                     hover:bg-blue-600 transition-colors"
        >
          MAX
        </button>
      </div>
    </div>
  );
}
```

---

## PHASE 6: WhatsApp + Computer Control

### 6.1 WhatsApp Service

```typescript
// src/services/whatsapp.ts
const WA_API_BASE = 'http://localhost:3000';  // Go WhatsApp gateway

interface SendMessageRequest {
  phone: string;
  message: string;
}

export async function sendWhatsAppMessage(
  contactName: string,
  message: string
): Promise<{ success: boolean; messageId?: string }> {
  // 1. Lookup contact
  const phone = await lookupContact(contactName);
  if (!phone) {
    throw new Error(`Kontak "${contactName}" tidak ditemukan`);
  }
  
  // 2. Send message
  const response = await fetch(`${WA_API_BASE}/send/message`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone, message })
  });
  
  const result = await response.json();
  return {
    success: result.code === 200,
    messageId: result.results?.messageID
  };
}

// Contact mapping (akan diisi nanti)
const CONTACTS: Record<string, string> = {
  // "Naufal": "6281234567890",
  // "Dosen": "6281345678901",
};

async function lookupContact(name: string): Promise<string | null> {
  const normalizedName = name.toLowerCase();
  for (const [contactName, phone] of Object.entries(CONTACTS)) {
    if (contactName.toLowerCase().includes(normalizedName)) {
      return phone;
    }
  }
  return null;
}
```

### 6.2 Computer Control Tools

```typescript
// src/tools/computer-tools.ts
import { exec, spawn } from 'child_process';
import { promisify } from 'util';
import * as path from 'path';
import * as fs from 'fs/promises';

const execAsync = promisify(exec);

// Application paths (Windows)
const APP_PATHS: Record<string, string> = {
  'kicad': 'C:\\Program Files\\KiCad\\8.0\\bin\\kicad.exe',
  'browser': 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'explorer': 'explorer.exe',
  'notepad': 'notepad.exe',
  'vscode': 'code',
};

export async function openApplication(appName: string): Promise<boolean> {
  const appPath = APP_PATHS[appName.toLowerCase()];
  if (!appPath) {
    throw new Error(`Aplikasi "${appName}" tidak ditemukan`);
  }
  
  spawn(appPath, [], { detached: true, stdio: 'ignore' });
  return true;
}

export async function openFolder(folderPath: string): Promise<boolean> {
  spawn('explorer.exe', [folderPath], { detached: true, stdio: 'ignore' });
  return true;
}

export async function findFiles(
  query: string,
  location: string = 'D:\\expo'
): Promise<string[]> {
  const { stdout } = await execAsync(
    `powershell -Command "Get-ChildItem -Path '${location}' -Recurse -Filter '*${query}*' | Select-Object -First 10 -ExpandProperty FullName"`,
    { maxBuffer: 1024 * 1024 }
  );
  
  return stdout.trim().split('\n').filter(Boolean);
}

export async function openUrl(url: string): Promise<boolean> {
  await execAsync(`start "" "${url}"`);
  return true;
}
```

---

# 5. COMPONENT SPECIFICATIONS

## 5.1 Design System Constants

```typescript
// src/styles/theme.ts
export const THEME = {
  colors: {
    primary: '#dab80b',
    primaryHover: '#bfa10a',
    backgroundLight: '#f8f8f5',
    backgroundDark: '#221f10',
    coffeeDark: '#181711',
    coffeeMedium: '#2d2a1e',
    coffeeLight: '#393628',
    cream: '#f1f0ea',
    creamMuted: '#bab59c',
  },
  
  // Status colors
  status: {
    success: '#22c55e',
    warning: '#f59e0b',
    error: '#ef4444',
    info: '#3b82f6',
  },
  
  // Integration brand colors
  brands: {
    whatsapp: '#25D366',
    google: '#4285F4',
    homeAssistant: '#41BDF5',
  },
  
  // Border radius
  radius: {
    sm: '0.5rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem',
    full: '9999px',
  },
  
  // Shadows
  shadows: {
    card: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
    cardHover: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
    primary: '0 4px 14px 0 rgba(218, 184, 11, 0.2)',
  },
};
```

## 5.2 Component Props Types

```typescript
// src/types/components.ts

// Chat Components
interface ChatBubbleProps {
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  avatar?: string;
}

// Workspace Components
interface WorkspaceCardProps {
  title: string;
  status: 'pending' | 'success' | 'error';
  description: string;
  icon: string;
  actions?: CardAction[];
  metadata?: Record<string, string>;
}

interface CardAction {
  label: string;
  icon?: string;
  variant: 'primary' | 'secondary' | 'danger';
  onClick: () => void;
}

// IoT Components
interface IoTDeviceCardProps {
  name: string;
  location: string;
  icon: string;
  status: 'online' | 'offline' | 'active' | 'alarm';
  metrics: DeviceMetric[];
  controls?: DeviceControl[];
}

interface DeviceMetric {
  label: string;
  value: string | number;
  icon?: string;
  color?: string;
  unit?: string;
}

interface DeviceControl {
  type: 'button' | 'toggle' | 'slider';
  label: string;
  value?: boolean | number;
  min?: number;
  max?: number;
  onChange: (value: any) => void;
}

// Modal Components
interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  icon?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'default' | 'danger';
  details?: ConfirmationDetail[];
}

interface ConfirmationDetail {
  label: string;
  value: string;
}
```

---

# 6. API & INTEGRATION SPECS

## 6.1 Environment Variables

```bash
# .env
# ============================================
# JAWIR OS - Environment Configuration
# ============================================

# === AI Services ===
GEMINI_API_KEY=your_gemini_api_key_here
DEEPGRAM_API_KEY=your_deepgram_api_key_here

# === MQTT IoT ===
MQTT_BROKER_URL=mqtt://YOUR_VPS_IP:1883
MQTT_USERNAME=zaks
MQTT_PASSWORD=enggangodinginmcu

# === WhatsApp Gateway ===
WHATSAPP_API_URL=http://localhost:3000
WHATSAPP_API_KEY=your_api_key_if_needed

# === Google Workspace (Optional) ===
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret

# === KiCad ===
KICAD_PATH=C:\Program Files\KiCad\8.0\bin

# === App Settings ===
APP_MODE=development
LOG_LEVEL=debug
```

## 6.2 IPC Channel Definitions

```typescript
// electron/ipc/channels.ts
export const IPC_CHANNELS = {
  // File System
  FILE_OPEN: 'file:open',
  FILE_SAVE: 'file:save',
  FILE_SEARCH: 'file:search',
  FOLDER_OPEN: 'folder:open',
  
  // App Control
  APP_OPEN: 'app:open',
  URL_OPEN: 'url:open',
  
  // Voice
  VOICE_START: 'voice:start',
  VOICE_STOP: 'voice:stop',
  VOICE_RESULT: 'voice:result',
  WAKE_WORD_DETECTED: 'wakeword:detected',
  
  // MQTT
  MQTT_CONNECT: 'mqtt:connect',
  MQTT_DISCONNECT: 'mqtt:disconnect',
  MQTT_SUBSCRIBE: 'mqtt:subscribe',
  MQTT_PUBLISH: 'mqtt:publish',
  MQTT_MESSAGE: 'mqtt:message',
  
  // KiCad MCP
  KICAD_CREATE: 'kicad:create',
  KICAD_OPEN: 'kicad:open',
  KICAD_STATUS: 'kicad:status',
  
  // Notifications
  NOTIFY_SHOW: 'notify:show',
  NOTIFY_SOUND: 'notify:sound',
};
```

## 6.3 Gemini Function Calling Schema

```typescript
// src/services/gemini-tools.ts
export const GEMINI_TOOLS = {
  // KiCad Tools
  create_schematic: {
    name: 'create_schematic',
    description: 'Membuat skematik rangkaian elektronika baru di KiCad',
    parameters: {
      type: 'OBJECT',
      properties: {
        circuit_type: {
          type: 'STRING',
          description: 'Jenis rangkaian: powerbank, amplifier, led_indicator',
          enum: ['powerbank', 'amplifier', 'led_indicator']
        },
        name: {
          type: 'STRING',
          description: 'Nama project (opsional)'
        }
      },
      required: ['circuit_type']
    }
  },
  
  // IoT Tools
  get_iot_status: {
    name: 'get_iot_status',
    description: 'Mendapatkan status perangkat IoT (sensor kebakaran atau kipas)',
    parameters: {
      type: 'OBJECT',
      properties: {
        device: {
          type: 'STRING',
          enum: ['fire_detection', 'fan_dimmer', 'all']
        }
      },
      required: ['device']
    }
  },
  
  control_buzzer: {
    name: 'control_buzzer',
    description: 'Mengontrol buzzer alarm kebakaran (nyala/mati)',
    parameters: {
      type: 'OBJECT',
      properties: {
        action: {
          type: 'STRING',
          enum: ['on', 'off']
        }
      },
      required: ['action']
    }
  },
  
  set_fan_speed: {
    name: 'set_fan_speed',
    description: 'Mengatur kecepatan kipas (0-100%)',
    parameters: {
      type: 'OBJECT',
      properties: {
        speed: {
          type: 'NUMBER',
          description: 'Kecepatan kipas dalam persen (0-100)'
        }
      },
      required: ['speed']
    }
  },
  
  // WhatsApp Tools
  send_whatsapp: {
    name: 'send_whatsapp',
    description: 'Mengirim pesan WhatsApp ke kontak',
    parameters: {
      type: 'OBJECT',
      properties: {
        contact: {
          type: 'STRING',
          description: 'Nama kontak tujuan'
        },
        message: {
          type: 'STRING',
          description: 'Isi pesan'
        }
      },
      required: ['contact', 'message']
    }
  },
  
  // Computer Control Tools
  open_application: {
    name: 'open_application',
    description: 'Membuka aplikasi di komputer',
    parameters: {
      type: 'OBJECT',
      properties: {
        app_name: {
          type: 'STRING',
          description: 'Nama aplikasi: kicad, browser, explorer, vscode'
        }
      },
      required: ['app_name']
    }
  },
  
  open_folder: {
    name: 'open_folder',
    description: 'Membuka folder di File Explorer',
    parameters: {
      type: 'OBJECT',
      properties: {
        path: {
          type: 'STRING',
          description: 'Path folder yang akan dibuka'
        }
      },
      required: ['path']
    }
  },
  
  find_file: {
    name: 'find_file',
    description: 'Mencari file di komputer berdasarkan nama atau keyword',
    parameters: {
      type: 'OBJECT',
      properties: {
        query: {
          type: 'STRING',
          description: 'Kata kunci pencarian'
        },
        location: {
          type: 'STRING',
          description: 'Folder lokasi pencarian (opsional)'
        }
      },
      required: ['query']
    }
  }
};
```

---

# 7. UI COMPONENT MAP

## 7.1 Page Structure

```
┌─────────────────────────────────────────────────────────────────────┐
│                           JAWIR OS                                   │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                        HEADER                                │   │
│  │  [batik-trim]                                               │   │
│  │  [Logo] Jawir OS    [StatusBadge]    [Settings] [History]   │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                      │
│  ┌──────────────────┐  ┌─────────────────────────────────────────┐ │
│  │                  │  │                                         │ │
│  │   CHAT SIDEBAR   │  │              WORKSPACE                  │ │
│  │                  │  │                                         │ │
│  │  ┌────────────┐  │  │  ┌─────────────────────────────────┐   │ │
│  │  │ Day Label  │  │  │  │         TAB NAVIGATION          │   │ │
│  │  └────────────┘  │  │  │  [KiCad] [Browser] [WA] [IoT]   │   │ │
│  │                  │  │  └─────────────────────────────────┘   │ │
│  │  ┌────────────┐  │  │                                         │ │
│  │  │ User Msg   │  │  │  ┌─────────────────────────────────┐   │ │
│  │  │    ●───●   │  │  │  │                                 │   │ │
│  │  └────────────┘  │  │  │       WORKSPACE CARDS           │   │ │
│  │                  │  │  │                                 │   │ │
│  │  ┌────────────┐  │  │  │  ┌───────┐  ┌───────┐          │   │ │
│  │  │ ●          │  │  │  │  │ Card  │  │ Card  │          │   │ │
│  │  │ AI Msg     │  │  │  │  └───────┘  └───────┘          │   │ │
│  │  └────────────┘  │  │  │                                 │   │ │
│  │                  │  │  └─────────────────────────────────┘   │ │
│  │                  │  │                                         │ │
│  │  ┌────────────┐  │  │                                         │ │
│  │  │ [Input]🎤 │  │  │                                         │ │
│  │  └────────────┘  │  │                                         │ │
│  └──────────────────┘  └─────────────────────────────────────────┘ │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

## 7.2 Component Hierarchy

```
App.tsx
├── ThemeProvider
├── ToastProvider
│
├── Layout
│   ├── Header
│   │   ├── Logo
│   │   ├── StatusBadge
│   │   ├── SettingsButton
│   │   ├── HistoryButton
│   │   └── UserAvatar
│   │
│   ├── ChatSidebar
│   │   ├── ChatMessages
│   │   │   ├── DayDivider
│   │   │   └── ChatBubble[]
│   │   │       ├── UserBubble
│   │   │       └── AssistantBubble
│   │   │
│   │   └── ChatInput
│   │       ├── TextInput
│   │       ├── SendButton
│   │       └── MicButton
│   │
│   └── Workspace
│       ├── TabNavigation
│       │   ├── Tab (KiCad)
│       │   ├── Tab (Browser)
│       │   ├── Tab (WhatsApp)
│       │   ├── Tab (Google)
│       │   └── Tab (IoT)
│       │
│       └── WorkspaceContent
│           ├── KiCadTab
│           │   ├── KiCadHeroCard
│           │   └── ProjectCards[]
│           │
│           ├── BrowserTab
│           │   └── ResearchCards[]
│           │
│           ├── WhatsAppTab
│           │   ├── DraftCard
│           │   └── RecentMessages[]
│           │
│           ├── GoogleTab
│           │   ├── GmailCard
│           │   ├── DriveCard
│           │   ├── CalendarCard
│           │   └── ClassroomCard
│           │
│           └── IoTTab
│               ├── FireDetectionCard
│               ├── DimmerFanCard
│               └── MqttLogPanel
│
├── Modals
│   ├── ListeningOverlay
│   ├── ConfirmationModal
│   └── SettingsModal
│       ├── VoiceSettings
│       ├── AppearanceSettings
│       ├── IntegrationSettings
│       ├── SecuritySettings
│       └── AboutPage
│
└── Notifications
    └── ToastContainer
```

---

# 8. DATA FLOW ARCHITECTURE

## 8.1 Voice → Action Flow

```
┌─────────────────────────────────────────────────────────────────────┐
│                     VOICE → ACTION FLOW                              │
└─────────────────────────────────────────────────────────────────────┘

┌──────────┐     ┌─────────────┐     ┌───────────┐     ┌────────────┐
│          │     │             │     │           │     │            │
│  USER    │────▶│  DEEPGRAM   │────▶│  GEMINI   │────▶│   TOOL     │
│  VOICE   │     │    STT      │     │   LLM     │     │  ROUTER    │
│          │     │             │     │           │     │            │
└──────────┘     └─────────────┘     └───────────┘     └────────────┘
     │                 │                   │                  │
     │                 ▼                   ▼                  │
     │           "Buatkan          function_call:        ┌────┴────┐
     │            skematik         create_schematic      │         │
     │            powerbank"       { type: "powerbank"}  ▼         ▼
     │                                               ┌──────┐  ┌──────┐
     │                                               │KiCad │  │ IoT  │
     │                                               │ MCP  │  │ MQTT │
     │                                               └──────┘  └──────┘
     │                                                   │         │
     │                                                   ▼         ▼
     │                                            ┌────────────────────┐
     │                                            │   WORKSPACE CARD   │
     │                                            │   (UI Update)      │
     │                                            └────────────────────┘
     │                                                       │
     │                                                       ▼
     │                                            ┌────────────────────┐
     │◀───────────────────────────────────────────│       TTS          │
     │           "Siap Mas, skematik              │   (Voice Response) │
     │            powerbank sudah dibuat"         └────────────────────┘
```

## 8.2 MQTT Data Flow

```
┌─────────────────────────────────────────────────────────────────────┐
│                       MQTT DATA FLOW                                 │
└─────────────────────────────────────────────────────────────────────┘

┌──────────────┐                    ┌──────────────┐
│   ESP32      │                    │   JAWIR OS   │
│  DevKit      │                    │   Desktop    │
│  (Sensors)   │                    │              │
└──────────────┘                    └──────────────┘
       │                                   │
       │ Publish: telemetry               │ Subscribe: telemetry
       │ nimak/deteksi-api/telemetry      │ nimak/deteksi-api/telemetry
       │                                   │
       ▼                                   │
┌──────────────────────────────────────────┼──────────────────────────┐
│                                          │                          │
│               MQTT BROKER                │                          │
│            (VPS: port 1883)              │                          │
│                                          │                          │
└──────────────────────────────────────────┼──────────────────────────┘
       ▲                                   │
       │                                   ▼
       │ Subscribe: cmd              ┌──────────────┐
       │ nimak/deteksi-api/cmd       │  Update UI   │
       │                             │  IoT Cards   │
       │                             └──────────────┘
       │                                   │
       │ BUZZER_OFF                        │ User Command
       │◀──────────────────────────────────┤ via Voice
       │                                   │
┌──────────────┐                    ┌──────────────┐
│   ESP32      │                    │   JAWIR OS   │
│  (Buzzer)    │                    │   Publish    │
└──────────────┘                    └──────────────┘
```

---

# 9. DEMO SCRIPT FINAL

## 9.1 Demo Timeline (5 Menit)

```
┌─────────────────────────────────────────────────────────────────────┐
│                    DEMO SCRIPT EXPO - 5 MENIT                        │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ═══════════════════════════════════════════════════════════════    │
│  OPENING (30 detik)                                                  │
│  ═══════════════════════════════════════════════════════════════    │
│                                                                      │
│  [Layar]: Jawir OS dalam keadaan Standby                            │
│  [Presenter]: "Ini adalah Jawir OS, asisten AI untuk elektronika"   │
│                                                                      │
│  ───────────────────────────────────────────────────────────────    │
│  DEMO 1: KICAD SCHEMATIC (90 detik) ⭐ HIGHLIGHT                    │
│  ───────────────────────────────────────────────────────────────    │
│                                                                      │
│  [00:30] Presenter: "Jawir, buatkan skematik modul powerbank"       │
│                                                                      │
│  [Layar]:                                                            │
│    1. Status badge → "Listening" (waveform muncul)                  │
│    2. Transcript muncul di chat                                      │
│    3. Status → "Processing"                                          │
│    4. Card muncul: "Creating Schematic..."                          │
│    5. Card update: "Schematic Created ✅"                           │
│                                                                      │
│  [01:00] Jawir: "Siap Mas, skematik powerbank sudah jadi.           │
│                  Monggo dicek."                                      │
│                                                                      │
│  [01:10] Presenter: Klik "Buka di KiCad"                            │
│  [Layar]: KiCad terbuka dengan skematik powerbank                   │
│                                                                      │
│  [01:30] Presenter: "Sekarang coba yang lebih kompleks"             │
│          "Jawir, buatkan amplifier 5 volt"                          │
│                                                                      │
│  [02:00] [Proses sama, KiCad terbuka dengan skematik amplifier]     │
│                                                                      │
│  ───────────────────────────────────────────────────────────────    │
│  DEMO 2: IOT CONTROL (90 detik)                                      │
│  ───────────────────────────────────────────────────────────────    │
│                                                                      │
│  [02:00] Presenter: "Jawir juga bisa kontrol perangkat IoT"         │
│          [Klik tab IoT Monitor]                                      │
│                                                                      │
│  [Layar]: Terlihat 2 card: Fire Detection + Dimmer Kipas            │
│                                                                      │
│  [02:15] Presenter: "Cek status sensor kebakaran"                   │
│  [Jawir]: "Status sensor: Suhu 28°C, Kelembaban 65%,                │
│            Gas level normal, tidak ada api terdeteksi"              │
│                                                                      │
│  [02:30] [Demo Fire Detection]                                       │
│          Asisten: *Nyalakan korek api dekat sensor*                 │
│                                                                      │
│  [Layar]:                                                            │
│    1. Card Fire Detection → Status "ALARM!"                         │
│    2. Notifikasi desktop muncul                                      │
│    3. Alert sound berbunyi                                          │
│                                                                      │
│  [Jawir]: "PERHATIAN! Api terdeteksi di lab workshop!"              │
│                                                                      │
│  [02:45] Presenter: "Matikan alarm"                                  │
│  [Jawir]: "Siap, buzzer sudah dimatikan"                            │
│  [Layar]: Card kembali normal                                        │
│                                                                      │
│  [03:00] Presenter: "Set kipas ke 75 persen"                        │
│  [Layar]: Dimmer fan card → slider bergerak ke 75%                  │
│  [Hardware]: Kipas berputar sesuai kecepatan                        │
│  [Jawir]: "Kecepatan kipas sudah diatur ke 75%"                     │
│                                                                      │
│  ───────────────────────────────────────────────────────────────    │
│  DEMO 3: WHATSAPP + COMPUTER (60 detik)                              │
│  ───────────────────────────────────────────────────────────────    │
│                                                                      │
│  [03:30] Presenter: "Kirim hasil ke [Nama] via WhatsApp"            │
│                                                                      │
│  [Layar]:                                                            │
│    1. Tab WhatsApp terbuka                                          │
│    2. Modal konfirmasi muncul                                        │
│    3. Terlihat: Recipient, Message preview                          │
│                                                                      │
│  [03:45] Presenter: Klik "Konfirmasi & Kirim"                       │
│  [Layar]: Card → "Pesan Terkirim ✅"                                │
│  [Jawir]: "Pesan sudah terkirim ke [Nama]"                          │
│                                                                      │
│  [04:00] Presenter: "Buka folder project expo"                      │
│  [Layar]: File Explorer terbuka                                      │
│                                                                      │
│  [04:15] Presenter: "Cari file proposal"                            │
│  [Layar]: Hasil pencarian muncul di card                            │
│  [Jawir]: "Ditemukan 3 file: proposal_v1.pdf, proposal_v2.pdf..."   │
│                                                                      │
│  ───────────────────────────────────────────────────────────────    │
│  CLOSING (30 detik)                                                  │
│  ───────────────────────────────────────────────────────────────    │
│                                                                      │
│  [04:30] Presenter: "Terima kasih Jawir"                            │
│  [Jawir]: "Sami-sami Mas. Senang bisa membantu."                    │
│                                                                      │
│  [Layar]: Kembali ke status Standby                                  │
│                                                                      │
│  [05:00] SELESAI ✅                                                  │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

## 9.2 Voice Commands yang Sudah Di-Test

```
┌─────────────────────────────────────────────────────────────────────┐
│                   TESTED VOICE COMMANDS                              │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  KICAD COMMANDS (3 template):                                        │
│  ────────────────────────────                                        │
│  ✅ "Buatkan skematik modul powerbank"                              │
│  ✅ "Buatkan skematik amplifier 5 volt"                             │
│  ✅ "Buatkan rangkaian LED indikator"                               │
│  ✅ "Buka project yang tadi"                                        │
│                                                                      │
│  IOT COMMANDS:                                                       │
│  ─────────────                                                       │
│  ✅ "Cek status sensor kebakaran"                                   │
│  ✅ "Berapa suhu di lab?"                                           │
│  ✅ "Matikan buzzer" / "Matikan alarm"                              │
│  ✅ "Nyalakan buzzer"                                               │
│  ✅ "Set kipas 50 persen"                                           │
│  ✅ "Kipas maksimal" / "Kipas full"                                 │
│  ✅ "Matikan kipas"                                                 │
│                                                                      │
│  WHATSAPP COMMANDS:                                                  │
│  ──────────────────                                                  │
│  ✅ "Kirim pesan ke [Nama]: [isi pesan]"                            │
│  ✅ "Kirim hasil ke [Nama]"                                         │
│                                                                      │
│  COMPUTER COMMANDS:                                                  │
│  ───────────────────                                                 │
│  ✅ "Buka KiCad"                                                    │
│  ✅ "Buka folder project" / "Buka folder expo"                      │
│  ✅ "Cari file proposal"                                            │
│  ✅ "Cari file terbaru"                                             │
│  ✅ "Buka browser"                                                  │
│                                                                      │
│  GENERAL COMMANDS:                                                   │
│  ─────────────────                                                   │
│  ✅ "Halo Jawir" / "Sugeng enjang"                                  │
│  ✅ "Terima kasih"                                                  │
│  ✅ "Bantuan" / "Apa yang bisa kamu lakukan?"                       │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

## 9.3 Fallback Scenarios

```
┌─────────────────────────────────────────────────────────────────────┐
│                    FALLBACK SCENARIOS                                │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  JIKA WAKE WORD GAGAL:                                              │
│  ─────────────────────                                               │
│  • Klik tombol PTT (Push-to-Talk) di UI                             │
│  • Atau klik mic button                                              │
│  • JANGAN panik, langsung gunakan PTT                               │
│                                                                      │
│  JIKA STT SALAH TRANSKRIPSI:                                        │
│  ───────────────────────────                                         │
│  • Ketik manual di chat input                                        │
│  • "Jawir, [perintah yang benar]"                                   │
│                                                                      │
│  JIKA KICAD ERROR:                                                   │
│  ─────────────────                                                   │
│  • Retry: "Coba lagi bikin skematik powerbank"                      │
│  • Atau: "Buka template powerbank yang sudah ada"                   │
│  • BACKUP: Ada 3 skematik pre-made yang sudah tersimpan            │
│                                                                      │
│  JIKA IOT OFFLINE:                                                   │
│  ─────────────────                                                   │
│  • Cek koneksi WiFi di ESP32                                        │
│  • Cek MQTT broker status                                            │
│  • Demo dengan data simulasi (dummy values)                         │
│                                                                      │
│  JIKA WHATSAPP GAGAL:                                               │
│  ────────────────────                                                │
│  • Pastikan WhatsApp Gateway running                                │
│  • Pastikan nomor sudah ter-sync                                    │
│  • Skip ke demo berikutnya                                          │
│                                                                      │
│  GENERAL FALLBACK:                                                   │
│  ─────────────────                                                   │
│  • TETAP TENANG, lanjut ke demo berikutnya                          │
│  • Jelaskan: "Fitur ini kadang butuh koneksi stabil"               │
│  • Tunjukkan video backup jika perlu                                │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

---

# 10. RISK MITIGATION

## 10.1 Technical Risks

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| Wake word miss | Medium | Low | PTT sebagai backup utama |
| STT error | Low | Medium | Manual typing, clear speech |
| KiCad MCP error | Medium | High | Pre-made templates sebagai backup |
| MQTT disconnect | Medium | Medium | Reconnect logic, offline indicator |
| API rate limit | Low | Medium | Caching, local processing |
| Build error | Low | High | Test build sebelum expo |

## 10.2 Demo Day Checklist

```
┌─────────────────────────────────────────────────────────────────────┐
│                   DEMO DAY CHECKLIST                                 │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  1 MINGGU SEBELUM:                                                   │
│  □ Semua fitur P0 dan P1 selesai                                    │
│  □ Demo script sudah dilatih 5x                                     │
│  □ Backup schematic templates tersimpan                             │
│  □ Video backup sudah direkam                                       │
│                                                                      │
│  1 HARI SEBELUM:                                                     │
│  □ Full rehearsal demo                                               │
│  □ Cek semua API keys valid                                         │
│  □ Cek koneksi internet venue                                       │
│  □ Charge semua device IoT                                          │
│  □ Prepare hotspot backup                                           │
│                                                                      │
│  PAGI HARI H:                                                        │
│  □ Test Jawir OS startup                                            │
│  □ Test voice recognition                                            │
│  □ Test IoT connection                                               │
│  □ Test WhatsApp gateway                                             │
│  □ Prepare backup laptop                                             │
│                                                                      │
│  30 MENIT SEBELUM:                                                   │
│  □ Clear chat history                                                │
│  □ Close unnecessary apps                                            │
│  □ Set display to demo mode                                          │
│  □ Connect to stable internet                                        │
│  □ Open KiCad (warm up)                                              │
│  □ Check IoT devices online                                          │
│                                                                      │
│  HARDWARE CHECKLIST:                                                 │
│  □ Laptop (charged 100%)                                             │
│  □ Laptop charger                                                    │
│  □ External mic (if needed)                                          │
│  □ ESP32 DevKit (fire detection)                                     │
│  □ Dimmer kipas module                                               │
│  □ Korek api untuk demo                                              │
│  □ USB cables                                                        │
│  □ Power strip                                                       │
│  □ Mobile hotspot (backup)                                           │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

---

# 11. CHECKLIST DEVELOPMENT

## 11.1 Phase 1 Checklist - Foundation

```
□ Project Setup
  □ Clone electron-vite-react template
  □ Install dependencies
  □ Configure Tailwind CSS
  □ Setup folder structure
  □ Verify dev server works

□ Theme System
  □ Create tailwind.config.js with colors
  □ Add Inter font
  □ Add Material Symbols
  □ Create batik-trim CSS class
  □ Create dot pattern background

□ Layout Components
  □ Header.tsx
  □ Sidebar.tsx (chat panel)
  □ Workspace.tsx
  □ TabNavigation.tsx
  □ StatusBadge.tsx

□ Basic Routing
  □ Tab switching logic
  □ Modal system
  □ Toast notifications
```

## 11.2 Phase 2 Checklist - Voice

```
□ Voice State Management
  □ Create voiceStore.ts
  □ State machine implementation
  □ Audio level tracking

□ PTT Implementation
  □ MicButton component
  □ Audio recording hook
  □ Waveform visualizer

□ Deepgram Integration
  □ API client setup
  □ Audio blob → transcript
  □ Error handling

□ UI Components
  □ ListeningOverlay.tsx
  □ VoiceVisualizer.tsx
  □ ChatInput.tsx
```

## 11.3 Phase 3 Checklist - AI Brain

```
□ Gemini Setup
  □ API client configuration
  □ System prompt
  □ Chat history management

□ Function Calling
  □ Define all tools schema
  □ Tool router implementation
  □ Response handler

□ Chat UI
  □ ChatBubble.tsx
  □ ChatPanel.tsx
  □ Message formatting
```

## 11.4 Phase 4 Checklist - KiCad

```
□ MCP Server
  □ Setup Python MCP server
  □ Stdio communication
  □ Tool wrappers

□ Templates
  □ powerbank-module.json
  □ amplifier-5v.json
  □ led-indicator.json

□ Integration
  □ kicad-mcp.ts service
  □ Create schematic flow
  □ Open in KiCad function

□ UI
  □ KiCadCard.tsx
  □ SchematicPreview (optional)
  □ Project metadata display
```

## 11.5 Phase 5 Checklist - IoT

```
□ MQTT Setup
  □ mqtt.js client
  □ Connection management
  □ Topic subscriptions

□ Data Management
  □ iotStore.ts
  □ Telemetry parsing
  □ Command publishing

□ UI Components
  □ FireDetectionCard.tsx
  □ DimmerFanCard.tsx
  □ TemperatureGauge.tsx
  □ GasLevelBar.tsx
  □ MqttLogPanel.tsx

□ Notifications
  □ Alert sounds
  □ Desktop notifications
  □ Voice alerts (TTS)
```

## 11.6 Phase 6 Checklist - WhatsApp + Extras

```
□ WhatsApp
  □ API client setup
  □ Contact mapping
  □ Send message flow
  □ WhatsAppCard.tsx
  □ ConfirmationModal.tsx

□ Wake Word
  □ openWakeWord integration
  □ Detection callback
  □ UI indicator

□ Computer Control
  □ Open app function
  □ Find file function
  □ Open folder function

□ TTS
  □ Voice synthesis service
  □ Character voice selection
```

## 11.7 Phase 7 Checklist - Polish

```
□ Error Handling
  □ API error recovery
  □ Timeout handling
  □ User-friendly messages

□ Demo Mode
  □ Clear history function
  □ Demo quick-start
  □ Pre-loaded templates

□ Testing
  □ All voice commands tested
  □ Demo script rehearsed
  □ Fallback scenarios tested

□ Build
  □ Production build
  □ Installer creation
  □ Test on clean machine
```

---

# 📎 APPENDIX

## A. Contact Mapping Template

```typescript
// Akan diisi nanti dengan data asli
export const CONTACTS: Record<string, string> = {
  // Format: "Nama": "628xxxxxxxxxx"
  // Contoh:
  // "Naufal": "6281234567890",
  // "Dosen Pembimbing": "6281345678901",
};
```

## B. MQTT Broker Configuration

```
# Akan diupdate dengan IP VPS nanti
BROKER_URL: mqtt://YOUR_VPS_IP:1883
USERNAME: zaks
PASSWORD: enggangodinginmcu

# Topics Fire Detection:
TELEMETRY: nimak/deteksi-api/telemetry
COMMAND: nimak/deteksi-api/cmd
ALERT: lab/zaks/alert
STATUS: lab/zaks/status

# Topics Dimmer Kipas:
# (Akan diupdate ketika kode tersedia)
```

## C. API Keys Required

```
□ GEMINI_API_KEY - Google AI Studio
□ DEEPGRAM_API_KEY - Deepgram Console
□ GOOGLE_CLIENT_ID - Google Cloud Console (untuk Workspace)
□ GOOGLE_CLIENT_SECRET - Google Cloud Console
```

---

**DOCUMENT VERSION**: 1.0
**LAST UPDATED**: 31 Januari 2026
**STATUS**: Ready for Development

---

> 🎯 **INSTRUKSI UNTUK PENGEMBANGAN**:
> 1. Baca dokumen ini dari awal sampai akhir
> 2. Ikuti Phase Development secara berurutan
> 3. Centang checklist setiap item selesai
> 4. Test setiap phase sebelum lanjut ke phase berikutnya
> 5. Latih demo script minimal 5x sebelum hari H
