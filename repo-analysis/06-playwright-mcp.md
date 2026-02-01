# 🌐 ANALISIS MENDALAM: Playwright MCP Server

## 📋 Informasi Dasar

| Atribut | Detail |
|---------|--------|
| **Repository** | `microsoft/playwright-mcp` |
| **Versi** | 0.0.62 (alpha) |
| **Package NPM** | `@playwright/mcp` |
| **Lisensi** | Apache-2.0 |
| **Author** | Microsoft Corporation |
| **Node.js** | >= 18 |
| **Dependencies** | playwright 1.59.0-alpha, playwright-core 1.59.0-alpha |

---

## 🎯 Tujuan Repository

Playwright MCP adalah **Model Context Protocol server** yang menyediakan kemampuan browser automation menggunakan Playwright. Server ini memungkinkan LLM berinteraksi dengan halaman web melalui **accessibility snapshots** yang terstruktur, tanpa memerlukan screenshot atau vision models.

### Keunggulan Utama:
1. **Fast & Lightweight**: Menggunakan accessibility tree Playwright, bukan pixel-based input
2. **LLM-friendly**: Tidak butuh vision models, beroperasi murni pada structured data
3. **Deterministic**: Menghindari ambiguitas dari pendekatan screenshot-based

---

## 📁 Struktur Repository

```
playwright-mcp/
├── packages/
│   ├── playwright-mcp/          # Main MCP server package
│   │   ├── cli.js               # CLI entry point
│   │   ├── index.js             # Programmatic API
│   │   ├── index.d.ts           # TypeScript definitions
│   │   ├── config.d.ts          # Configuration types
│   │   ├── src/                  # Source code
│   │   └── tests/                # Tests
│   │
│   ├── extension/               # Chrome browser extension
│   │   ├── manifest.json        # Extension manifest
│   │   ├── src/                 # Extension source
│   │   ├── icons/               # Extension icons
│   │   ├── vite.config.mts      # Vite build config
│   │   └── README.md            # Extension documentation
│   │
│   ├── playwright-cli/          # CLI tools (alternative to MCP)
│   └── playwright-cli-stub/     # CLI stub
│
├── Dockerfile                   # Docker image
├── package.json                 # Monorepo root
└── README.md                    # Documentation
```

---

## 🔧 DAFTAR LENGKAP MCP TOOLS (30+ Tools)

### 1. Core Automation Tools

| Tool | Deskripsi | Parameters |
|------|-----------|------------|
| `browser_click` | Klik elemen di halaman web | `element`, `ref`, `doubleClick?`, `button?`, `modifiers?` |
| `browser_close` | Tutup halaman browser | None |
| `browser_console_messages` | Ambil pesan console | `level`, `filename?` |
| `browser_drag` | Drag and drop antar elemen | `startElement`, `startRef`, `endElement`, `endRef` |
| `browser_evaluate` | Jalankan JavaScript di halaman | `function`, `element?`, `ref?` |
| `browser_file_upload` | Upload file | `paths?` |
| `browser_fill_form` | Isi multiple form fields | `fields[]` |
| `browser_handle_dialog` | Handle dialog (alert/confirm/prompt) | `accept`, `promptText?` |
| `browser_hover` | Hover mouse di elemen | `element?`, `ref` |
| `browser_navigate` | Navigasi ke URL | `url` |
| `browser_navigate_back` | Kembali ke halaman sebelumnya | None |
| `browser_network_requests` | List network requests | `includeStatic`, `filename?` |
| `browser_press_key` | Tekan tombol keyboard | `key` |
| `browser_resize` | Resize browser window | `width`, `height` |
| `browser_run_code` | Jalankan kode Playwright | `code` |
| `browser_select_option` | Pilih option di dropdown | `element?`, `ref`, `values[]` |
| `browser_snapshot` | Ambil accessibility snapshot | `filename?` |
| `browser_take_screenshot` | Ambil screenshot | `type`, `filename?`, `element?`, `ref?`, `fullPage?` |
| `browser_type` | Ketik teks ke elemen | `element?`, `ref`, `text`, `submit?`, `slowly?` |
| `browser_wait_for` | Tunggu kondisi tertentu | `time?`, `text?`, `textGone?` |

### 2. Tab Management Tools

| Tool | Deskripsi | Parameters |
|------|-----------|------------|
| `browser_tabs` | Kelola tab browser | `action` (list/create/close/select), `index?` |

### 3. Browser Installation Tools

| Tool | Deskripsi | Parameters |
|------|-----------|------------|
| `browser_install` | Install browser dari config | None |

### 4. Coordinate-based Tools (Vision Capability)

*Opt-in via `--caps=vision`*

| Tool | Deskripsi | Parameters |
|------|-----------|------------|
| `browser_mouse_click_xy` | Klik pada koordinat X,Y | `x`, `y` |
| `browser_mouse_down` | Mouse button down | `button?` |
| `browser_mouse_drag_xy` | Drag dari posisi ke posisi | `startX`, `startY`, `endX`, `endY` |
| `browser_mouse_move_xy` | Gerakkan mouse ke posisi | `x`, `y` |
| `browser_mouse_up` | Mouse button up | `button?` |
| `browser_mouse_wheel` | Scroll wheel | `deltaX`, `deltaY` |

### 5. PDF Tools

*Opt-in via `--caps=pdf`*

| Tool | Deskripsi | Parameters |
|------|-----------|------------|
| `browser_pdf_save` | Save halaman sebagai PDF | `filename?` |

### 6. Testing Tools

*Opt-in via `--caps=testing`*

| Tool | Deskripsi | Parameters |
|------|-----------|------------|
| `browser_generate_locator` | Generate locator untuk testing | `element?`, `ref` |
| `browser_verify_element_visible` | Verifikasi elemen terlihat | `role`, `accessibleName` |
| `browser_verify_list_visible` | Verifikasi list terlihat | `element`, `ref`, `items[]` |
| `browser_verify_text_visible` | Verifikasi teks terlihat | `text` |
| `browser_verify_value` | Verifikasi nilai elemen | `type`, `element`, `ref`, `value` |

---

## ⚙️ KONFIGURASI SERVER

### Config File Schema (config.d.ts)

```typescript
type ToolCapability =
  'core' |
  'core-input' |
  'core-navigation' |
  'core-tabs' |
  'core-install' |
  'vision' |
  'pdf' |
  'testing' |
  'tracing';

type Config = {
  browser?: {
    browserName?: 'chromium' | 'firefox' | 'webkit';
    isolated?: boolean;
    userDataDir?: string;
    launchOptions?: playwright.LaunchOptions;
    contextOptions?: playwright.BrowserContextOptions;
    cdpEndpoint?: string;
    cdpHeaders?: Record<string, string>;
    cdpTimeout?: number;
    remoteEndpoint?: string;
    initPage?: string[];
    initScript?: string[];
  };
  
  server?: {
    port?: number;
    host?: string;
    allowedHosts?: string[];
  };
  
  capabilities?: ToolCapability[];
  saveSession?: boolean;
  saveTrace?: boolean;
  saveVideo?: { width: number; height: number };
  sharedBrowserContext?: boolean;
  secrets?: Record<string, string>;
  outputDir?: string;
  outputMode?: 'file' | 'stdout';
  
  console?: { level?: 'error' | 'warning' | 'info' | 'debug' };
  network?: { allowedOrigins?: string[]; blockedOrigins?: string[] };
  testIdAttribute?: string;
  timeouts?: { action?: number; navigation?: number };
  imageResponses?: 'allow' | 'omit';
  snapshot?: { mode?: 'incremental' | 'full' | 'none' };
  allowUnrestrictedFileAccess?: boolean;
  codegen?: 'typescript' | 'none';
};
```

### CLI Arguments Lengkap

| Argument | Deskripsi | Env Variable |
|----------|-----------|--------------|
| `--browser <browser>` | Browser: chrome, firefox, webkit, msedge | `PLAYWRIGHT_MCP_BROWSER` |
| `--headless` | Run browser tanpa GUI | `PLAYWRIGHT_MCP_HEADLESS` |
| `--caps <caps>` | Capabilities: vision, pdf, devtools | `PLAYWRIGHT_MCP_CAPS` |
| `--port <port>` | Port untuk SSE transport | `PLAYWRIGHT_MCP_PORT` |
| `--host <host>` | Host bind (default: localhost) | `PLAYWRIGHT_MCP_HOST` |
| `--cdp-endpoint <endpoint>` | CDP endpoint untuk connect | `PLAYWRIGHT_MCP_CDP_ENDPOINT` |
| `--config <path>` | Path ke config file | `PLAYWRIGHT_MCP_CONFIG` |
| `--isolated` | Mode isolated (profile di memory) | `PLAYWRIGHT_MCP_ISOLATED` |
| `--storage-state <path>` | Load storage state | `PLAYWRIGHT_MCP_STORAGE_STATE` |
| `--user-data-dir <path>` | Directory user data | `PLAYWRIGHT_MCP_USER_DATA_DIR` |
| `--device <device>` | Emulate device: "iPhone 15" | `PLAYWRIGHT_MCP_DEVICE` |
| `--viewport-size <size>` | Viewport: "1280x720" | `PLAYWRIGHT_MCP_VIEWPORT_SIZE` |
| `--proxy-server <proxy>` | Proxy server | `PLAYWRIGHT_MCP_PROXY_SERVER` |
| `--extension` | Connect ke browser yang running | `PLAYWRIGHT_MCP_EXTENSION` |
| `--save-trace` | Save Playwright trace | `PLAYWRIGHT_MCP_SAVE_TRACE` |
| `--save-video <size>` | Save video: "800x600" | `PLAYWRIGHT_MCP_SAVE_VIDEO` |
| `--init-script <path>` | JavaScript init script | `PLAYWRIGHT_MCP_INIT_SCRIPT` |
| `--init-page <path>` | TypeScript page init | `PLAYWRIGHT_MCP_INIT_PAGE` |
| `--timeout-action <ms>` | Action timeout (default: 5000) | `PLAYWRIGHT_MCP_TIMEOUT_ACTION` |
| `--timeout-navigation <ms>` | Navigation timeout (default: 60000) | `PLAYWRIGHT_MCP_TIMEOUT_NAVIGATION` |

---

## 🔌 PROGRAMMATIC API

### Membuat Connection

```typescript
import { createConnection } from '@playwright/mcp';
import type { Config } from '@playwright/mcp/config';
import type { BrowserContext } from 'playwright';

// Basic usage
const connection = await createConnection({
  browser: {
    browserName: 'chromium',
    launchOptions: { headless: true }
  },
  capabilities: ['core', 'vision', 'pdf']
});

// Dengan custom context getter
const connection = await createConnection(
  config,
  () => Promise.resolve(existingBrowserContext)
);

// Connect ke transport
await connection.connect(transport);
```

### HTTP Server dengan SSE

```typescript
import http from 'http';
import { createConnection } from '@playwright/mcp';
import { SSEServerTransport } from '@modelcontextprotocol/sdk/server/sse.js';

http.createServer(async (req, res) => {
  const connection = await createConnection({
    browser: { launchOptions: { headless: true } }
  });
  
  const transport = new SSEServerTransport('/messages', res);
  await connection.connect(transport);
});
```

---

## 🧩 BROWSER EXTENSION

### Fitur Extension

Chrome extension untuk **connect ke browser tab yang sudah ada**, memanfaatkan:
- Session login yang sudah ada
- Cookies dan storage state
- Profile browser default user

### Setup Extension

1. Download dari: https://github.com/microsoft/playwright-mcp/releases
2. Buka `chrome://extensions/`
3. Enable "Developer mode"
4. "Load unpacked" → select extension directory

### Config dengan Extension

```json
{
  "mcpServers": {
    "playwright-extension": {
      "command": "npx",
      "args": ["@playwright/mcp@latest", "--extension"],
      "env": {
        "PLAYWRIGHT_MCP_EXTENSION_TOKEN": "your-token-here"
      }
    }
  }
}
```

---

## 🐳 DOCKER SUPPORT

### Standard Docker Config

```json
{
  "mcpServers": {
    "playwright": {
      "command": "docker",
      "args": [
        "run", "-i", "--rm", "--init", "--pull=always",
        "mcr.microsoft.com/playwright/mcp"
      ]
    }
  }
}
```

### Docker sebagai Service

```bash
docker run -d -i --rm --init --pull=always \
  --entrypoint node \
  --name playwright \
  -p 8931:8931 \
  mcr.microsoft.com/playwright/mcp \
  cli.js --headless --browser chromium --no-sandbox --port 8931
```

---

## 🔗 INTEGRASI UNTUK JAWIR OS

### 1. Web Research Feature

**Use Case**: "Jawir, cari datasheet sensor DHT22"

```typescript
// Di Jawir OS MCP Router
const playwrightTools = [
  'browser_navigate',     // Navigasi ke search engine
  'browser_snapshot',     // Ambil accessibility snapshot
  'browser_click',        // Klik search result
  'browser_type',         // Ketik search query
  'browser_take_screenshot' // Capture hasil
];

// Config untuk research mode
const researchConfig = {
  browser: {
    browserName: 'chromium',
    launchOptions: { headless: false } // Headed agar user bisa lihat
  },
  capabilities: ['core', 'pdf'], // PDF untuk save datasheet
  timeouts: {
    action: 10000,
    navigation: 30000
  }
};
```

### 2. Electron Integration Pattern

```typescript
// main/services/playwright-mcp.ts
import { createConnection } from '@playwright/mcp';

class PlaywrightMCPService {
  private connection: Server | null = null;
  
  async initialize(config: Config) {
    this.connection = await createConnection({
      browser: {
        browserName: 'chromium',
        launchOptions: {
          headless: false,
          args: ['--disable-blink-features=AutomationControlled']
        }
      },
      capabilities: ['core', 'vision', 'pdf'],
      outputDir: path.join(app.getPath('userData'), 'playwright-output')
    });
  }
  
  async executeTool(toolName: string, params: any) {
    // Route tool call ke connection
    return await this.connection.callTool(toolName, params);
  }
}

// Export untuk IPC
export const playwrightMCP = new PlaywrightMCPService();
```

### 3. Demo Script untuk Expo

```typescript
// Demo: Web Research otomatis
async function demoWebResearch() {
  // 1. Buka browser
  await callTool('browser_navigate', {
    url: 'https://www.google.com'
  });
  
  // 2. Ketik search query
  await callTool('browser_type', {
    element: 'Search input',
    ref: 'search-input',
    text: 'ESP32 DHT22 sensor datasheet PDF',
    submit: true
  });
  
  // 3. Tunggu hasil
  await callTool('browser_wait_for', { time: 2 });
  
  // 4. Ambil snapshot untuk analisis
  const snapshot = await callTool('browser_snapshot', {});
  
  // 5. Klik hasil pertama yang relevan
  await callTool('browser_click', {
    element: 'First search result',
    ref: 'result-1'
  });
  
  // 6. Save sebagai PDF
  await callTool('browser_pdf_save', {
    filename: 'DHT22-datasheet.pdf'
  });
}
```

---

## 📊 Perbandingan dengan Alternatif

| Fitur | Playwright MCP | Playwright CLI | Puppeteer |
|-------|----------------|----------------|-----------|
| MCP Protocol | ✅ Native | ❌ | ❌ |
| LLM Integration | ✅ Direct | ✅ Via SKILLS | ❌ Manual |
| Accessibility Tree | ✅ | ✅ | ❌ |
| Multi-browser | ✅ Chrome/FF/WebKit | ✅ | ❌ Chrome only |
| Token Efficiency | Medium | High | N/A |
| Persistent State | ✅ | ✅ | ✅ |
| Docker Support | ✅ | ✅ | ✅ |

---

## 📝 User Profile Modes

### 1. Persistent Profile (Default)

Lokasi profile tersimpan:
- **Windows**: `%USERPROFILE%\AppData\Local\ms-playwright\mcp-{channel}-profile`
- **macOS**: `~/Library/Caches/ms-playwright/mcp-{channel}-profile`
- **Linux**: `~/.cache/ms-playwright/mcp-{channel}-profile`

### 2. Isolated Mode

```json
{
  "args": ["@playwright/mcp@latest", "--isolated"]
}
```
- Profile di memory saja
- Hilang saat browser ditutup
- Cocok untuk testing/demo

### 3. Custom Storage State

```json
{
  "args": [
    "@playwright/mcp@latest",
    "--storage-state=./auth-state.json"
  ]
}
```

---

## ⚠️ SECURITY CONSIDERATIONS

### 1. Secrets Management

```typescript
// Config dengan secrets (untuk auth tanpa expose ke LLM)
const config = {
  secrets: {
    PASSWORD: process.env.MY_PASSWORD
  },
  browser: {
    contextOptions: {
      storageState: './auth.json' // Lebih aman
    }
  }
};
```

### 2. Network Restrictions

```typescript
const config = {
  network: {
    allowedOrigins: ['https://google.com', 'https://github.com'],
    blockedOrigins: ['https://malicious-site.com']
  }
};
```

### 3. File Access Restrictions

Default: Hanya bisa akses file dalam workspace roots
Enable unrestricted: `--allow-unrestricted-file-access`

---

## 🎯 PRIORITAS UNTUK JAWIR OS

| Prioritas | Tool/Feature | Use Case |
|-----------|--------------|----------|
| **P0** | `browser_navigate`, `browser_type`, `browser_click` | Core web automation |
| **P0** | `browser_snapshot` | LLM page understanding |
| **P1** | `browser_pdf_save` | Save datasheet/documentation |
| **P1** | `browser_take_screenshot` | Visual feedback ke user |
| **P2** | `browser_tabs` | Multi-tab research |
| **P2** | Vision tools | Complex interaction |
| **P3** | Testing tools | Internal testing |

---

## 📚 Referensi

- [Playwright Documentation](https://playwright.dev/)
- [MCP Protocol Specification](https://modelcontextprotocol.io/)
- [GitHub Repository](https://github.com/microsoft/playwright-mcp)
- [NPM Package](https://www.npmjs.com/package/@playwright/mcp)
