# Analisis Mendalam: electron-vite-react

**Repo**: https://github.com/electron-vite/electron-vite-react  
**Path Lokal**: `d:\expo\repos\electron-vite-react`  
**Versi**: 2.2.0  
**License**: MIT

---

## 1. Overview

electron-vite-react adalah boilerplate modern untuk membuat aplikasi desktop dengan:
- **Electron** (v33.2.0) - Framework desktop app
- **React** (v18.3.1) - UI library
- **Vite** (v5.4.11) - Build tool super cepat
- **TypeScript** (v5.4.2) - Type safety
- **Tailwind CSS** (v3.4.15) - Utility-first CSS

### Kenapa Cocok untuk Jawir OS?
1. ✅ Build cepat (Vite HMR)
2. ✅ Tailwind sudah terintegrasi
3. ✅ TypeScript ready
4. ✅ IPC pattern sudah ada
5. ✅ Auto-updater built-in
6. ✅ Electron-builder untuk packaging

---

## 2. Struktur Project

```
electron-vite-react/
├── electron/                    # MAIN PROCESS (Node.js)
│   ├── main/
│   │   ├── index.ts            # Entry point Electron
│   │   └── update.ts           # Auto-updater logic
│   ├── preload/
│   │   └── index.ts            # Bridge antara main & renderer
│   └── electron-env.d.ts       # TypeScript declarations
│
├── src/                         # RENDERER PROCESS (React)
│   ├── main.tsx                # React entry point
│   ├── App.tsx                 # Root component
│   ├── App.css                 # Component styles
│   ├── index.css               # Global styles + Tailwind
│   ├── components/             # React components
│   │   └── update/             # Auto-update UI
│   ├── demos/
│   │   └── ipc.ts              # IPC demo usage
│   ├── assets/                 # Static assets (SVG, images)
│   └── type/                   # TypeScript types
│
├── public/                      # Static files (copied as-is)
├── dist/                        # Built renderer output
├── dist-electron/               # Built main process output
├── release/                     # Packaged app output
│
├── vite.config.ts              # Vite + Electron plugin config
├── tailwind.config.js          # Tailwind configuration
├── postcss.config.cjs          # PostCSS (Tailwind processing)
├── tsconfig.json               # TypeScript config
├── electron-builder.json       # Packaging config
├── package.json                # Dependencies
└── index.html                  # HTML template
```

---

## 3. Build System

### 3.1 Vite Configuration (`vite.config.ts`)

```typescript
export default defineConfig(({ command }) => {
  // Hapus dist-electron sebelum build
  rmSync('dist-electron', { recursive: true, force: true })

  const isServe = command === 'serve'  // Development
  const isBuild = command === 'build'  // Production

  return {
    resolve: {
      alias: {
        '@': path.join(__dirname, 'src')  // Import alias @/
      },
    },
    plugins: [
      react(),
      electron({
        main: {
          entry: 'electron/main/index.ts',
          vite: {
            build: {
              outDir: 'dist-electron/main',
              rollupOptions: {
                // Jangan bundle node_modules
                external: Object.keys(pkg.dependencies),
              },
            },
          },
        },
        preload: {
          input: 'electron/preload/index.ts',
          vite: {
            build: {
              outDir: 'dist-electron/preload',
            },
          },
        },
        renderer: {},  // Renderer polyfills
      }),
    ],
  }
})
```

**Key Points**:
- `vite-plugin-electron/simple` - Plugin yang handle main + preload + renderer
- Alias `@/` untuk import dari `src/`
- External dependencies tidak di-bundle (pakai node_modules)
- Sourcemap enabled saat development

### 3.2 Build Output Structure

```
├─┬ dist-electron/
│ ├─┬ main/
│ │ └── index.js        → Compiled main process
│ └─┬ preload/
│   └── index.mjs       → Compiled preload scripts
├─┬ dist/
│ └── index.html        → Built React app
```

### 3.3 NPM Scripts

```json
{
  "dev": "vite",                           // Development dengan HMR
  "build": "tsc && vite build && electron-builder",  // Production build
  "preview": "vite preview"                // Preview built app
}
```

---

## 4. Electron Architecture

### 4.1 Process Model

```
┌─────────────────────────────────────────────────────────────┐
│                     MAIN PROCESS                            │
│  (electron/main/index.ts)                                   │
│  • Full Node.js access                                      │
│  • Window management                                        │
│  • System APIs (file, shell, etc)                           │
│  • IPC handlers                                             │
├─────────────────────────────────────────────────────────────┤
│                    PRELOAD SCRIPT                           │
│  (electron/preload/index.ts)                                │
│  • Bridge antara main & renderer                            │
│  • contextBridge.exposeInMainWorld()                        │
│  • Limited Node.js access                                   │
├─────────────────────────────────────────────────────────────┤
│                   RENDERER PROCESS                          │
│  (src/)                                                     │
│  • React app                                                │
│  • TIDAK ada akses Node.js langsung                         │
│  • Komunikasi via window.ipcRenderer                        │
└─────────────────────────────────────────────────────────────┘
```

### 4.2 Main Process (`electron/main/index.ts`)

**Window Creation**:
```typescript
async function createWindow() {
  win = new BrowserWindow({
    title: 'Main window',
    icon: path.join(process.env.VITE_PUBLIC, 'favicon.ico'),
    webPreferences: {
      preload,  // Path ke preload script
      // nodeIntegration: false (default, lebih aman)
      // contextIsolation: true (default, lebih aman)
    },
  })

  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL)  // Development: load dari Vite server
    win.webContents.openDevTools()
  } else {
    win.loadFile(indexHtml)  // Production: load dari file
  }
}
```

**IPC Handler Example**:
```typescript
// Handle request dari renderer
ipcMain.handle('open-win', (_, arg) => {
  const childWindow = new BrowserWindow({...})
  childWindow.loadURL(`${VITE_DEV_SERVER_URL}#${arg}`)
})
```

**Push Message ke Renderer**:
```typescript
win.webContents.on('did-finish-load', () => {
  win?.webContents.send('main-process-message', new Date().toLocaleString())
})
```

### 4.3 Preload Script (`electron/preload/index.ts`)

**contextBridge Pattern** (Recommended & Secure):
```typescript
import { ipcRenderer, contextBridge } from 'electron'

// Expose limited ipcRenderer ke window object
contextBridge.exposeInMainWorld('ipcRenderer', {
  // Listener
  on(...args: Parameters<typeof ipcRenderer.on>) {
    const [channel, listener] = args
    return ipcRenderer.on(channel, (event, ...args) => listener(event, ...args))
  },
  off(...args: Parameters<typeof ipcRenderer.off>) {
    const [channel, ...omit] = args
    return ipcRenderer.off(channel, ...omit)
  },
  // One-way message (fire & forget)
  send(...args: Parameters<typeof ipcRenderer.send>) {
    const [channel, ...omit] = args
    return ipcRenderer.send(channel, ...omit)
  },
  // Two-way message (request-response)
  invoke(...args: Parameters<typeof ipcRenderer.invoke>) {
    const [channel, ...omit] = args
    return ipcRenderer.invoke(channel, ...omit)
  },
})
```

**Loading Screen**:
- Preload juga menampilkan loading spinner saat app start
- Dihapus via `postMessage({ payload: 'removeLoading' }, '*')` dari main.tsx

### 4.4 IPC Communication Patterns

```typescript
// RENDERER → MAIN (request-response)
const result = await window.ipcRenderer.invoke('some-channel', data)

// RENDERER → MAIN (fire & forget)
window.ipcRenderer.send('some-channel', data)

// MAIN → RENDERER (push)
win.webContents.send('some-channel', data)

// RENDERER (listen)
window.ipcRenderer.on('some-channel', (event, ...args) => {
  console.log('Received:', args)
})
```

---

## 5. Tailwind CSS Setup

### 5.1 Configuration (`tailwind.config.js`)

```javascript
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {},  // Tambahkan custom theme di sini
  },
  corePlugins: {
    preflight: false,  // Disabled! Perlu enable untuk Jawir
  },
  plugins: [],
}
```

**⚠️ Note**: `preflight: false` berarti Tailwind CSS reset tidak aktif. Untuk Jawir OS, perlu di-enable.

### 5.2 PostCSS (`postcss.config.cjs`)

```javascript
module.exports = {
  plugins: {
    'postcss-import': {},      // Import CSS files
    'tailwindcss/nesting': {}, // CSS nesting support
    tailwindcss: {},           // Tailwind processing
    autoprefixer: {},          // Browser prefixes
  },
}
```

### 5.3 CSS Entry (`src/index.css`)

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  /* Custom CSS variables */
  color-scheme: light dark;
  color: rgba(255, 255, 255, 0.87);
  background-color: #242424;
}
```

---

## 6. TypeScript Configuration

### 6.1 Main Config (`tsconfig.json`)

```jsonc
{
  "compilerOptions": {
    "target": "ESNext",
    "module": "ESNext",
    "moduleResolution": "Node",
    "jsx": "react-jsx",
    "strict": true,
    "baseUrl": "./",
    "paths": {
      "@/*": ["src/*"]  // Import alias
    }
  },
  "include": ["src", "electron"]
}
```

### 6.2 Window Type Declaration

Untuk TypeScript mengenali `window.ipcRenderer`, perlu declare:

```typescript
// src/type/global.d.ts
interface Window {
  ipcRenderer: {
    on: (channel: string, listener: (...args: any[]) => void) => void
    off: (channel: string, listener: (...args: any[]) => void) => void
    send: (channel: string, ...args: any[]) => void
    invoke: (channel: string, ...args: any[]) => Promise<any>
  }
}
```

---

## 7. Auto-Update System

### 7.1 Update Logic (`electron/main/update.ts`)

```typescript
import { autoUpdater } from 'electron-updater'

export function update(win: BrowserWindow) {
  autoUpdater.autoDownload = false  // Manual download
  
  // Events
  autoUpdater.on('update-available', (arg) => {
    win.webContents.send('update-can-available', { 
      update: true, 
      version: app.getVersion(), 
      newVersion: arg.version 
    })
  })
  
  // IPC Handlers
  ipcMain.handle('check-update', async () => {
    return await autoUpdater.checkForUpdatesAndNotify()
  })
  
  ipcMain.handle('start-download', (event) => {
    autoUpdater.on('download-progress', (info) => {
      event.sender.send('download-progress', info)
    })
    autoUpdater.downloadUpdate()
  })
  
  ipcMain.handle('quit-and-install', () => {
    autoUpdater.quitAndInstall(false, true)
  })
}
```

### 7.2 Update UI Component

Ada di `src/components/update/` untuk menampilkan update notification ke user.

---

## 8. Packaging (`electron-builder.json`)

```json
{
  "appId": "YourAppID",
  "asar": true,
  "directories": {
    "output": "release/${version}"
  },
  "files": [
    "dist-electron",
    "dist"
  ],
  "win": {
    "target": [{ "target": "nsis", "arch": ["x64"] }],
    "artifactName": "${productName}_${version}.${ext}"
  },
  "mac": {
    "target": ["dmg", "zip"]
  },
  "nsis": {
    "oneClick": false,
    "perMachine": false,
    "allowToChangeInstallationDirectory": true
  }
}
```

**Output**:
- Windows: `.exe` installer (NSIS)
- macOS: `.dmg` dan `.zip`
- Output folder: `release/{version}/`

---

## 9. Yang Perlu Dimodifikasi untuk Jawir OS

### 9.1 Tailwind Config

```javascript
// tailwind.config.js
export default {
  darkMode: "class",
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        "primary": "#dab80b",
        "primary-hover": "#bfa10a",
        "background-dark": "#221f10",
        "coffee-dark": "#181711",
        "coffee-medium": "#2d2a1e",
        "coffee-light": "#393628",
        "cream": "#f1f0ea",
        "cream-muted": "#bab59c",
      },
      fontFamily: {
        "display": ["Inter", "sans-serif"]
      },
    },
  },
  corePlugins: {
    preflight: true,  // Enable CSS reset
  },
}
```

### 9.2 Tambahan IPC Channels untuk Jawir

```typescript
// electron/main/index.ts - tambahkan:

// Audio/Microphone
ipcMain.handle('audio:start-recording', async () => {...})
ipcMain.handle('audio:stop-recording', async () => {...})

// Tool Router
ipcMain.handle('tool:execute', async (_, toolName, params) => {...})
ipcMain.handle('tool:get-result', async (_, taskId) => {...})

// Open App (Open Interpreter Level A)
ipcMain.handle('control:open-app', async (_, appName) => {...})
ipcMain.handle('control:open-folder', async (_, path) => {...})
ipcMain.handle('control:find-file', async (_, query) => {...})

// External process (MCP servers, Python)
ipcMain.handle('subprocess:spawn', async (_, config) => {...})
ipcMain.handle('subprocess:send', async (_, id, message) => {...})
```

### 9.3 Window Configuration untuk Jawir

```typescript
win = new BrowserWindow({
  title: 'Jawir OS',
  width: 1400,
  height: 900,
  minWidth: 1024,
  minHeight: 700,
  frame: true,  // atau false untuk custom titlebar
  webPreferences: {
    preload,
    nodeIntegration: false,
    contextIsolation: true,
  },
})
```

---

## 10. Development Workflow

```bash
# Install dependencies
npm install

# Development (dengan HMR)
npm run dev

# Build untuk production
npm run build

# Test built app
npm run preview
```

**Hot Module Replacement (HMR)**:
- Renderer: React HMR via Vite
- Main: Restart otomatis via vite-plugin-electron

---

## 11. Integrasi ke Jawir OS

### File yang Perlu Dibuat/Modifikasi

| File | Action | Deskripsi |
|------|--------|-----------|
| `tailwind.config.js` | Modify | Tambah Jawir colors & fonts |
| `src/App.tsx` | Replace | Layout 2 kolom (Chat + Workspace) |
| `src/index.css` | Modify | Dark theme, batik-trim, scrollbar |
| `electron/main/index.ts` | Extend | Tambah IPC handlers |
| `electron/preload/index.ts` | Extend | Expose more APIs |
| `src/components/` | Create | ChatPanel, WorkspacePanel, etc |
| `src/hooks/` | Create | useAudio, useToolRouter, etc |
| `src/stores/` | Create | Zustand stores |
| `index.html` | Modify | Add Google Fonts, icons |

### Dependencies Tambahan

```json
{
  "dependencies": {
    "zustand": "^4.x",           // State management
    "@google/generative-ai": "^x", // Gemini API
    "ws": "^8.x"                  // WebSocket client
  },
  "devDependencies": {
    "@types/ws": "^8.x"
  }
}
```

---

## 12. Kesimpulan

**Kelebihan**:
- Modern stack (Vite, React 18, TypeScript)
- Tailwind sudah terintegrasi
- IPC pattern yang secure
- Auto-updater built-in
- Build system yang mature

**Yang Perlu Diperhatikan**:
- Tailwind preflight disabled by default
- Perlu setup font loading (Google Fonts)
- Perlu setup Material Symbols icons
- IPC channels perlu di-extend untuk Jawir features

**Estimasi Effort untuk Jawir**: 
- Base setup: ~2 jam
- UI components: ~1-2 hari
- IPC integration: ~4-6 jam

---

*Analisis dibuat: 31 Januari 2026*
