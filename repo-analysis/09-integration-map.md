# 🗺️ JAWIR OS - INTEGRATION MAP

## 📋 Ringkasan Arsitektur

Dokumen ini menghubungkan semua 8 repository yang telah dianalisis dan menjelaskan bagaimana mereka bekerja bersama dalam sistem Jawir OS.

---

## 🏗️ ARSITEKTUR TINGKAT TINGGI

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              JAWIR OS                                       │
│                    "AI Assistant untuk Expo PCB"                            │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                     🎤 INPUT LAYER                                   │   │
│  │  ┌─────────────┐    ┌─────────────────┐    ┌──────────────────┐    │   │
│  │  │ openWakeWord│───▶│ Deepgram STT    │───▶│ Text Input       │    │   │
│  │  │ "Hey Jawir" │    │ live-node-starter│    │ (keyboard/paste) │    │   │
│  │  └─────────────┘    └─────────────────┘    └──────────────────┘    │   │
│  └───────────────────────────────┬─────────────────────────────────────┘   │
│                                  │                                          │
│                                  ▼                                          │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                     🧠 AI BRAIN (Gemini)                            │   │
│  │  ┌──────────────────────────────────────────────────────────────┐   │   │
│  │  │  Google Gemini 2.5 Flash/Pro                                 │   │   │
│  │  │  - Intent Classification                                      │   │   │
│  │  │  - Function Calling → Tool Selection                         │   │   │
│  │  │  - Streaming Response                                        │   │   │
│  │  │  - Conversation Memory                                       │   │   │
│  │  └──────────────────────────────────────────────────────────────┘   │   │
│  └───────────────────────────────┬─────────────────────────────────────┘   │
│                                  │                                          │
│                                  ▼                                          │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                     🔧 TOOL ROUTER (MCP)                            │   │
│  │  ┌─────────────────────────────────────────────────────────────┐    │   │
│  │  │                   MCP Protocol Gateway                       │    │   │
│  │  │    Route function calls ke appropriate MCP server           │    │   │
│  │  └─────────────────────────────────────────────────────────────┘    │   │
│  └─────────┬────────────┬────────────┬────────────┬──────────────────┘   │
│            │            │            │            │                       │
│            ▼            ▼            ▼            ▼                       │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐    │
│  │   KiCAD MCP  │ │ Playwright   │ │ WhatsApp     │ │ Open         │    │
│  │   Server     │ │ MCP          │ │ MCP          │ │ Interpreter  │    │
│  │              │ │              │ │              │ │              │    │
│  │ 64 PCB Tools │ │ 30+ Browser  │ │ 20+ Message  │ │ Computer     │    │
│  │              │ │ Tools        │ │ Tools        │ │ Control      │    │
│  └──────┬───────┘ └──────┬───────┘ └──────┬───────┘ └──────┬───────┘    │
│         │                │                │                │             │
│         ▼                ▼                ▼                ▼             │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐    │
│  │   KiCAD      │ │  Chromium    │ │  WhatsApp    │ │  Local OS    │    │
│  │   Python     │ │  Browser     │ │  Web         │ │  (Files,     │    │
│  │   API        │ │              │ │              │ │   Apps, etc) │    │
│  └──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘    │
│                                                                          │
├──────────────────────────────────────────────────────────────────────────┤
│                     🖥️ DESKTOP SHELL (Electron)                         │
│  ┌───────────────────────────────────────────────────────────────────┐   │
│  │  electron-vite-react                                               │   │
│  │  - Main Process: IPC handlers, MCP connections, system tray       │   │
│  │  - Renderer Process: React UI, chat interface, workspace view     │   │
│  │  - Preload: contextBridge for secure IPC                          │   │
│  └───────────────────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────────────────┘
```

---

## 📦 REPOSITORY MAPPING

| # | Repository | Role | Port/Protocol | Priority |
|---|------------|------|---------------|----------|
| 1 | **electron-vite-react** | Desktop Shell | N/A (main app) | P0 |
| 2 | **KiCAD-MCP-Server** | PCB Design Automation | MCP stdio | P0 ⭐ |
| 3 | **live-node-starter** | Speech-to-Text | WebSocket 3001 | P1 |
| 4 | **openWakeWord** | Wake Word Detection | WebSocket 9000 | P1 |
| 5 | **go-whatsapp-web-multidevice** | WhatsApp Integration | REST 3000 / MCP | P2 |
| 6 | **playwright-mcp** | Web Automation | MCP stdio | P2 |
| 7 | **open-interpreter** | Computer Control | REST 8765 | P2 |
| 8 | **cookbook** | AI Brain Reference | N/A (library) | P0 |

---

## 🔄 DATA FLOW DIAGRAMS

### 1. Voice Command Flow

```
[Microphone]
     │
     ▼
┌──────────────────────────────────────────────────────────────┐
│ openWakeWord (Python Server, port 9000)                      │
│ - Listens for "Hey Jawir" wake word                          │
│ - melspectrogram → embedding → classifier                    │
│ - On detection → Signal to Electron                          │
└──────────────────────────────────────────────────────────────┘
     │ WebSocket: {"wake_word_detected": true}
     ▼
┌──────────────────────────────────────────────────────────────┐
│ Electron Main Process                                         │
│ - Start recording audio                                       │
│ - Stream to Deepgram                                          │
└──────────────────────────────────────────────────────────────┘
     │ Audio chunks (Linear16 PCM, 16kHz)
     ▼
┌──────────────────────────────────────────────────────────────┐
│ Deepgram STT (via live-node-starter proxy)                   │
│ - WebSocket proxy on port 3001                               │
│ - Nova-3 model, streaming transcription                      │
│ - Punctuation, smart formatting                              │
└──────────────────────────────────────────────────────────────┘
     │ {"transcript": "buat skematik sensor suhu DHT22"}
     ▼
┌──────────────────────────────────────────────────────────────┐
│ Gemini AI Brain                                               │
│ - Analyze intent                                              │
│ - Select function: create_schematic                          │
│ - Generate function call with arguments                      │
└──────────────────────────────────────────────────────────────┘
     │ FunctionCall: {"name": "create_schematic", "args": {...}}
     ▼
[Tool Router → KiCAD MCP → Result → Gemini → Response → TTS/Display]
```

### 2. KiCAD Schematic Creation Flow (MAIN EXPO FEATURE)

```
User: "Buat skematik sensor suhu DHT22 dengan ESP32"
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Gemini Brain - Function Calling                              │
│ Intent: Create schematic with temperature sensor             │
│                                                              │
│ Step 1: create_schematic("DHT22_Sensor_Project")            │
│ Step 2: add_component("ESP32-WROOM-32", "U1", 100, 100)     │
│ Step 3: add_component("DHT22", "U2", 200, 100)              │
│ Step 4: add_wire(U1.GPIO4, U2.DATA)                         │
│ Step 5: add_power_symbols()                                  │
└─────────────────────────────────────────────────────────────┘
                    │ MCP Tool Calls
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ KiCAD MCP Server (Python)                                    │
│                                                              │
│ Available Tools (64 total):                                  │
│ - create_schematic_project                                   │
│ - search_symbol("ESP32") → returns matching symbols          │
│ - place_symbol_instance                                      │
│ - add_wire_by_name_match                                     │
│ - add_power_port, add_label                                  │
│ - run_erc (Electrical Rules Check)                          │
│ - export_svg, export_bom                                     │
│ - jlcpcb_generate_files                                      │
└─────────────────────────────────────────────────────────────┘
                    │ KiPython Bridge
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ KiCAD Application                                            │
│ - Headless mode or GUI                                       │
│ - Schematic Editor                                           │
│ - 10,000+ symbols from kicad-symbols                        │
│ - Real-time rendering                                        │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
[Schematic File (.kicad_sch) + Preview Image → Display in UI]
```

### 3. Web Research Flow

```
User: "Cari datasheet sensor DHT22"
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Gemini Brain                                                 │
│ Intent: Web research for datasheet                           │
│ Function: browser_navigate + browser_click + browser_pdf    │
└─────────────────────────────────────────────────────────────┘
                    │ MCP Tool Calls
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Playwright MCP                                               │
│                                                              │
│ 1. browser_navigate("https://google.com")                   │
│ 2. browser_type(ref="search", text="DHT22 datasheet PDF")  │
│ 3. browser_snapshot() → accessibility tree                  │
│ 4. browser_click(ref="first-result")                        │
│ 5. browser_pdf_save("DHT22-datasheet.pdf")                  │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Chromium Browser (headed/headless)                           │
│ - Accessibility snapshot (LLM-friendly)                      │
│ - No vision model needed                                     │
│ - PDF generation                                             │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
[PDF saved to disk → Show preview in UI → Gemini summarizes]
```

### 4. WhatsApp Integration Flow

```
User: "Kirim datasheet ke WhatsApp 08123456789"
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Gemini Brain                                                 │
│ Intent: Send file via WhatsApp                               │
│ Function: whatsapp_send_document                             │
└─────────────────────────────────────────────────────────────┘
                    │ MCP or REST call
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ go-whatsapp-web-multidevice                                  │
│                                                              │
│ MCP Mode:                                                    │
│ - whatsapp_send_document(phone, path, caption)              │
│                                                              │
│ REST Mode:                                                   │
│ - POST /send/document                                        │
│ - Webhook callbacks for status                               │
└─────────────────────────────────────────────────────────────┘
                    │ WhatsApp Web Protocol
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ WhatsApp Web                                                 │
│ - Multi-device support                                       │
│ - End-to-end encrypted                                       │
│ - QR code linking (one-time setup)                          │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
[Message delivered → Webhook notification → UI update]
```

### 5. Computer Control Flow (with Safety)

```
User: "Buka folder Documents dan cari file sensor"
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Gemini Brain                                                 │
│ Intent: File operation                                       │
│ Function: execute_computer_action(requireConfirmation=true) │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Electron Main Process                                        │
│                                                              │
│ ⚠️ CONFIRMATION DIALOG                                      │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ Jawir akan menjalankan:                                 │ │
│ │                                                          │ │
│ │ ```shell                                                 │ │
│ │ dir C:\Users\*\Documents\*sensor*                        │ │
│ │ ```                                                      │ │
│ │                                                          │ │
│ │         [Jalankan]  [Batal]                             │ │
│ └─────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                    │ User confirms
                    ▼
┌─────────────────────────────────────────────────────────────┐
│ Open Interpreter (Python)                                    │
│                                                              │
│ computer.files.search("sensor", "Documents")                │
│ computer.terminal.run("shell", "dir ...")                   │
│                                                              │
│ Output:                                                      │
│ - DHT22_datasheet.pdf                                        │
│ - temperature_sensor_schematic.kicad_sch                    │
└─────────────────────────────────────────────────────────────┘
                    │
                    ▼
[Results displayed in UI → Gemini explains findings]
```

---

## 🔌 COMMUNICATION PROTOCOLS

### MCP (Model Context Protocol)

```
┌────────────────────┐         stdio          ┌────────────────────┐
│   Electron Main    │◄──────────────────────▶│   MCP Server       │
│   (MCP Client)     │                        │   (Python/Node)    │
│                    │  JSON-RPC messages     │                    │
│ - Call tools       │  - initialize          │ - Tool definitions │
│ - Get resources    │  - tools/list          │ - Execute tools    │
│ - Handle responses │  - tools/call          │ - Return results   │
└────────────────────┘  - resources/read      └────────────────────┘
```

### WebSocket (Deepgram STT)

```
┌────────────────────┐       WebSocket        ┌────────────────────┐
│   Electron         │◄──────────────────────▶│  Deepgram Proxy    │
│   Renderer         │       port 3001        │  (Node.js)         │
│                    │                        │                    │
│ Send:              │                        │ Forward to:        │
│ - Audio chunks     │                        │ - Deepgram API     │
│ (Linear16 PCM)     │                        │                    │
│                    │                        │ Receive:           │
│ Receive:           │                        │ - Transcripts      │
│ - {"transcript":   │                        │ - is_final flags   │
│    "text..."}      │                        │                    │
└────────────────────┘                        └────────────────────┘
```

### REST API (WhatsApp)

```
┌────────────────────┐         HTTP           ┌────────────────────┐
│   Electron Main    │───────────────────────▶│   WhatsApp Server  │
│                    │       port 3000        │   (Go)             │
│ POST /send/text    │                        │                    │
│ POST /send/image   │                        │ - QR code auth     │
│ POST /send/document│                        │ - Message queue    │
│ GET /user/info     │                        │ - Webhook support  │
│                    │◀───────────────────────│                    │
│ Webhook callbacks  │       HTTP POST        │ - Status updates   │
└────────────────────┘                        └────────────────────┘
```

---

## 📁 FOLDER STRUCTURE (Final)

```
d:\expo\
├── jawir-os/                     # Main Electron app
│   ├── src/
│   │   ├── main/                 # Electron main process
│   │   │   ├── index.ts          # Entry point
│   │   │   ├── ipc-handlers.ts   # IPC handlers
│   │   │   ├── services/
│   │   │   │   ├── gemini-brain.ts       # AI coordination
│   │   │   │   ├── tool-router.ts        # MCP tool routing
│   │   │   │   ├── mcp-clients/
│   │   │   │   │   ├── kicad-mcp.ts      # KiCAD client
│   │   │   │   │   ├── playwright-mcp.ts  # Browser client
│   │   │   │   │   └── whatsapp-mcp.ts   # WhatsApp client
│   │   │   │   ├── deepgram-stt.ts       # STT service
│   │   │   │   ├── wake-word.ts          # Wake word detection
│   │   │   │   └── open-interpreter.ts   # Computer control
│   │   │   └── tray.ts           # System tray
│   │   │
│   │   ├── renderer/             # React UI
│   │   │   ├── App.tsx
│   │   │   ├── components/
│   │   │   │   ├── ChatPanel/
│   │   │   │   ├── WorkspaceView/
│   │   │   │   ├── SchematicPreview/
│   │   │   │   └── VoiceIndicator/
│   │   │   └── styles/
│   │   │       └── tailwind.css
│   │   │
│   │   └── preload/
│   │       └── index.ts          # contextBridge
│   │
│   ├── mcp-servers/              # Bundled MCP servers
│   │   ├── kicad-mcp-server/     # From repos
│   │   └── playwright-mcp/        # From repos
│   │
│   ├── python-services/          # Python components
│   │   ├── wake-word-server/     # openWakeWord
│   │   └── interpreter-server/   # Open Interpreter
│   │
│   ├── package.json
│   └── electron-builder.yml
│
├── repos/                        # Cloned repositories
│   ├── electron-vite-react/      # ✅ Analyzed
│   ├── KiCAD-MCP-Server/         # ✅ Analyzed
│   ├── live-node-starter/        # ✅ Analyzed
│   ├── openWakeWord/             # ✅ Analyzed
│   ├── go-whatsapp-web-multidevice/  # ✅ Analyzed
│   ├── playwright-mcp/           # ✅ Analyzed
│   ├── open-interpreter/         # ✅ Analyzed
│   └── cookbook/                 # ✅ Analyzed
│
├── repo-analysis/                # Analysis documents
│   ├── 01-electron-vite-react.md
│   ├── 02-kicad-mcp-server.md
│   ├── 03-deepgram-live-node-starter.md
│   ├── 04-openwakeword.md
│   ├── 05-go-whatsapp-web-multidevice.md
│   ├── 06-playwright-mcp.md
│   ├── 07-open-interpreter.md
│   ├── 08-gemini-cookbook.md
│   └── 09-integration-map.md     # This document
│
└── JAWIR_OS_MASTERPLAN.md        # Master development plan
```

---

## ⚙️ STARTUP SEQUENCE

```
1. Electron App Start
   │
   ├── 2. Initialize Gemini Client (API key from env)
   │
   ├── 3. Spawn MCP Servers
   │   ├── KiCAD MCP (Python): spawn("python", ["main.py"])
   │   ├── Playwright MCP: spawn("npx", ["@playwright/mcp"])
   │   └── WhatsApp MCP: spawn("./whatsapp-mcp")
   │
   ├── 4. Start Python Services
   │   ├── openWakeWord Server (port 9000)
   │   └── Open Interpreter Server (port 8765)
   │
   ├── 5. Connect to Deepgram Proxy (port 3001)
   │
   ├── 6. Initialize React UI
   │   ├── Load chat history
   │   ├── Connect to IPC channels
   │   └── Show ready state
   │
   └── 7. Start Wake Word Listening
       └── System ready for voice input
```

---

## 🎯 DEVELOPMENT PHASES

### Phase 1: Foundation (Week 1-2)
- [ ] Setup electron-vite-react base
- [ ] Implement Gemini client with function calling
- [ ] Create basic chat UI with Tailwind theme

### Phase 2: KiCAD Integration (Week 3-4) ⭐ MAIN FEATURE
- [ ] Integrate KiCAD MCP Server
- [ ] Implement schematic preview component
- [ ] Create demo commands for expo

### Phase 3: Voice Interface (Week 5)
- [ ] Integrate Deepgram STT
- [ ] Setup openWakeWord
- [ ] Voice feedback (TTS)

### Phase 4: Additional Tools (Week 6-7)
- [ ] Playwright MCP for web research
- [ ] WhatsApp integration
- [ ] Open Interpreter (with safety)

### Phase 5: Polish (Week 8)
- [ ] Error handling & recovery
- [ ] Performance optimization
- [ ] Packaging & distribution

---

## 📊 PRIORITY MATRIX

| Tool | Expo Demo Value | Complexity | Priority |
|------|-----------------|------------|----------|
| KiCAD MCP | ⭐⭐⭐⭐⭐ | High | P0 |
| Gemini AI | ⭐⭐⭐⭐⭐ | Medium | P0 |
| Voice Input | ⭐⭐⭐⭐ | Medium | P1 |
| Playwright | ⭐⭐⭐ | Low | P2 |
| WhatsApp | ⭐⭐⭐ | Medium | P2 |
| Open Interpreter | ⭐⭐ | High | P3 |

---

## 🔒 SECURITY CONSIDERATIONS

| Component | Risk | Mitigation |
|-----------|------|------------|
| Open Interpreter | Code execution | Always require confirmation |
| WhatsApp | Message abuse | Rate limiting, logging |
| Playwright | Web navigation | Blocked origins list |
| API Keys | Exposure | Environment variables, keychain |
| MCP Servers | Arbitrary commands | Sandbox mode for demo |

---

## 🚀 DEMO SCRIPT untuk EXPO

```typescript
const demoSequence = [
  // 1. Voice activation
  "Hey Jawir",
  
  // 2. KiCAD Demo (MAIN FEATURE)
  "Buat skematik sensor suhu dengan ESP32 dan DHT22",
  "Tambahkan LED indikator di GPIO 2",
  "Export ke format JLCPCB",
  
  // 3. Research Demo
  "Cari datasheet DHT22 dan buat ringkasan",
  
  // 4. WhatsApp Demo
  "Kirim skematik ke WhatsApp saya",
  
  // 5. Computer Demo
  "Buka folder project di Explorer"
];
```

---

## 📚 REFERENSI DOKUMEN

| Dokumen | Path | Konten |
|---------|------|--------|
| Electron Base | [01-electron-vite-react.md](01-electron-vite-react.md) | IPC, Tailwind, build |
| KiCAD MCP | [02-kicad-mcp-server.md](02-kicad-mcp-server.md) | 64 tools, Python bridge |
| Deepgram STT | [03-deepgram-live-node-starter.md](03-deepgram-live-node-starter.md) | WebSocket, streaming |
| Wake Word | [04-openwakeword.md](04-openwakeword.md) | Custom training |
| WhatsApp | [05-go-whatsapp-web-multidevice.md](05-go-whatsapp-web-multidevice.md) | MCP & REST |
| Playwright | [06-playwright-mcp.md](06-playwright-mcp.md) | Browser automation |
| Open Interpreter | [07-open-interpreter.md](07-open-interpreter.md) | Computer control |
| Gemini | [08-gemini-cookbook.md](08-gemini-cookbook.md) | Function calling |

---

## ✅ ANALISIS SELESAI

Semua 8 repository telah dianalisis secara mendalam:

1. ✅ electron-vite-react - Desktop foundation
2. ✅ KiCAD-MCP-Server - Main expo feature (64 tools)
3. ✅ live-node-starter - Speech-to-text
4. ✅ openWakeWord - Wake word detection
5. ✅ go-whatsapp-web-multidevice - WhatsApp integration
6. ✅ playwright-mcp - Web automation
7. ✅ open-interpreter - Computer control
8. ✅ cookbook - Gemini AI reference

**Total halaman dokumentasi: ~500+ halaman**
**Total tools yang tersedia: 100+ MCP tools**

---

*Dokumen ini dibuat untuk perencanaan Jawir OS - AI Assistant Desktop App untuk Expo PCB.*
