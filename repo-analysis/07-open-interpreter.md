# 🖥️ ANALISIS MENDALAM: Open Interpreter

## 📋 Informasi Dasar

| Atribut | Detail |
|---------|--------|
| **Repository** | `OpenInterpreter/open-interpreter` |
| **Versi** | 0.4.3 |
| **Lisensi** | AGPL |
| **Author** | Killian Lucas |
| **Python** | >=3.9, <3.13 |
| **Package Manager** | Poetry |
| **Install** | `pip install git+https://github.com/OpenInterpreter/open-interpreter.git` |

---

## 🎯 Tujuan Repository

**Open Interpreter** memungkinkan LLM menjalankan kode (Python, JavaScript, Shell, dan lainnya) **secara lokal di komputer pengguna**. Ini menyediakan natural-language interface untuk kemampuan general-purpose komputer:

- Create dan edit photos, videos, PDFs
- Control browser untuk research
- Plot, clean, dan analyze datasets
- **Full access to the internet**
- **Tidak ada batasan waktu atau file size**
- **Bisa menggunakan package/library apapun**

### ⚠️ Safety Note
User akan **diminta konfirmasi sebelum kode dieksekusi** (`interpreter.auto_run = True` untuk bypass).

---

## 📁 Struktur Repository

```
open-interpreter/
├── interpreter/                    # Main package
│   ├── __init__.py                # Package entry: from interpreter import interpreter
│   │
│   ├── core/                      # Core functionality
│   │   ├── core.py                # OpenInterpreter class (main class)
│   │   ├── respond.py             # Response generation
│   │   ├── async_core.py          # Async version
│   │   ├── default_system_message.py  # System prompt
│   │   │
│   │   ├── computer/              # Computer API (THE POWER)
│   │   │   ├── computer.py        # Computer class - gateway ke semua
│   │   │   ├── ai/                # AI capabilities
│   │   │   ├── browser/           # Web browser control (Selenium)
│   │   │   ├── calendar/          # Calendar management
│   │   │   ├── clipboard/         # Clipboard operations
│   │   │   ├── contacts/          # Contacts access
│   │   │   ├── display/           # Screen capture & vision
│   │   │   ├── docs/              # Documentation
│   │   │   ├── files/             # File system operations
│   │   │   ├── keyboard/          # Keyboard control (pyautogui)
│   │   │   ├── mail/              # Email operations
│   │   │   ├── mouse/             # Mouse control (pyautogui)
│   │   │   ├── os/                # OS-level operations
│   │   │   ├── skills/            # Saved skills/macros
│   │   │   ├── sms/               # SMS sending
│   │   │   ├── terminal/          # Code execution engine
│   │   │   └── vision/            # Computer vision
│   │   │
│   │   ├── llm/                   # LLM integration
│   │   │   ├── llm.py             # LLM class (LiteLLM wrapper)
│   │   │   ├── run_tool_calling_llm.py
│   │   │   └── run_text_llm.py
│   │   │
│   │   └── utils/                 # Utilities
│   │
│   ├── computer_use/              # Alternative computer use mode
│   │   ├── loop.py
│   │   └── tools/                 # Tool definitions
│   │
│   └── terminal_interface/        # CLI interface
│       ├── start_terminal_interface.py
│       ├── terminal_interface.py
│       ├── profiles/              # YAML profiles
│       └── magic_commands.py
│
├── docs/                          # Documentation
├── examples/                      # Example scripts
├── tests/                         # Tests
├── scripts/                       # Helper scripts
│   └── wtf.py                     # Debug script
├── installers/                    # Platform installers
└── pyproject.toml                 # Poetry config
```

---

## 🔧 ARSITEKTUR UTAMA

### OpenInterpreter Class (core.py)

```python
class OpenInterpreter:
    """Grand Central Station of the project"""
    
    def __init__(
        self,
        messages=None,           # Conversation history
        offline=False,           # Disable online features
        auto_run=False,          # ⚠️ Bypass code confirmation
        verbose=False,           # Debug output
        max_output=2800,         # Max chars from code output
        safe_mode="off",         # Safety restrictions
        loop=False,              # Auto-continue mode
        loop_message="...",      # Continue prompt
        loop_breakers=[...],     # Stop phrases
        os=False,                # OS control mode
        speak_messages=False,    # TTS output
        
        # Custom prompts
        system_message=default_system_message,
        custom_instructions="",
        user_message_template="{content}",
        code_output_template="...",
        
        # Components
        llm=None,                # LLM instance
        computer=None,           # Computer API instance
    ):
        pass
    
    def chat(self, message=None, display=True, stream=False, blocking=True):
        """Main interaction method"""
        pass
    
    def _streaming_chat(self, message, display):
        """Streaming version for real-time output"""
        pass
```

### Workflow Interpreter

```
1. User Input → prompt ke LLM
2. LLM Response → parse untuk code blocks
3. Code Detection → extract language + code
4. User Confirmation → minta approval (jika auto_run=False)
5. Code Execution → computer.terminal.run(language, code)
6. Output Capture → format output
7. Send to LLM → LLM analisis output
8. Loop/Complete → ulangi atau selesai
```

---

## 💻 COMPUTER API - THE POWER

### Computer Class Overview

```python
class Computer:
    def __init__(self, interpreter):
        self.interpreter = interpreter
        
        # Core modules
        self.terminal = Terminal(self)      # Code execution
        self.mouse = Mouse(self)            # Mouse control
        self.keyboard = Keyboard(self)      # Keyboard control
        self.display = Display(self)        # Screen capture
        self.clipboard = Clipboard(self)    # Clipboard access
        
        # Communication
        self.mail = Mail(self)              # Email
        self.sms = SMS(self)                # SMS
        self.calendar = Calendar(self)      # Calendar
        self.contacts = Contacts(self)      # Contacts
        
        # Advanced
        self.browser = Browser(self)        # Web browser (Selenium)
        self.os = Os(self)                  # OS operations
        self.vision = Vision(self)          # Computer vision
        self.skills = Skills(self)          # Saved macros
        self.docs = Docs(self)              # Documentation
        self.ai = Ai(self)                  # AI sub-operations
        self.files = Files(self)            # File operations
```

### Detailed Module Breakdown

#### 1. Terminal Module (Code Execution Engine)

```python
class Terminal:
    languages = [
        Python,       # python
        JavaScript,   # javascript, js
        Shell,        # shell, bash, sh
        PowerShell,   # powershell, ps1
        Ruby,         # ruby
        HTML,         # html
        AppleScript,  # applescript
        R,            # r
        React,        # react, jsx
        Java,         # java
    ]
    
    def run(self, language, code, stream=False, display=False):
        """Execute code in specified language"""
        pass
```

#### 2. Mouse Module (PyAutoGUI)

```python
class Mouse:
    def scroll(self, clicks):
        """Scroll mouse wheel up/down"""
    
    def position(self):
        """Get current mouse position → (x, y)"""
    
    def move(self, x=None, y=None, icon=None, text=None):
        """Move mouse to coordinates, icon, or text on screen"""
    
    def click(self, *args, button='left', clicks=1):
        """Click at position, icon, or text"""
    
    def double_click(self, *args):
        """Double click"""
    
    def triple_click(self, *args):
        """Triple click (select line)"""
    
    def right_click(self, *args):
        """Right click for context menu"""
```

#### 3. Keyboard Module (PyAutoGUI)

```python
class Keyboard:
    def write(self, text, interval=None, delay=0.30):
        """Type out text with realistic delay"""
    
    def press(self, *keys, presses=1, interval=0.1):
        """Press key(s)"""
    
    def hotkey(self, *keys, interval=0.1):
        """Press key combination (Ctrl+C, etc.)"""
    
    def down(self, key):
        """Hold key down"""
    
    def up(self, key):
        """Release key"""
```

#### 4. Browser Module (Selenium)

```python
class Browser:
    def search(self, query):
        """Search web for query → results"""
    
    def fast_search(self, query):
        """Parallel search (API + visual)"""
    
    def go_to_url(self, url):
        """Navigate to URL"""
    
    def search_google(self, query):
        """Perform Google/Perplexity search"""
    
    def analyze_page(self, intent):
        """Extract HTML & analyze with AI"""
```

#### 5. Files Module

```python
class Files:
    def search(self, *args, **kwargs):
        """Search filesystem for query (uses aifs)"""
    
    def edit(self, path, original_text, replacement_text):
        """Edit file - replace text"""
```

#### 6. Display Module (Vision)

```python
class Display:
    def screenshot(self, show=False):
        """Capture screen"""
    
    def view(self):
        """Get current screen state"""
    
    def find(self, text, screenshot=None):
        """Find text/icon on screen → coordinates"""
```

#### 7. OS Module

```python
class Os:
    def get_selected_text(self):
        """Get currently selected text"""
    
    def notify(self, text):
        """Display system notification"""
```

---

## 🧠 LLM INTEGRATION

### LLM Class

```python
class Llm:
    def __init__(self, interpreter):
        # Uses LiteLLM for universal provider support
        self.completions = fixed_litellm_completions
        
        # Default settings
        self.model = "gpt-4o"
        self.temperature = 0.0
        
        # Auto-detection
        self.supports_vision = None    # Will auto-detect
        self.supports_functions = None  # Will auto-detect
        
        # Context management
        self.context_window = None
        self.max_tokens = None
        
        # Provider settings
        self.api_base = None
        self.api_key = None
        self.api_version = None
        
        # Budget management
        self.max_budget = None
```

### Supported LLM Providers (via LiteLLM)

| Provider | Model Examples |
|----------|----------------|
| OpenAI | gpt-4o, gpt-4-turbo, gpt-3.5-turbo |
| Anthropic | claude-3-opus, claude-3-sonnet |
| Google | gemini-pro, gemini-1.5-pro |
| Cohere | command-nightly |
| Local | Any OpenAI-compatible server |

### Local Model Setup

```python
from interpreter import interpreter

interpreter.offline = True
interpreter.llm.model = "openai/x"  # OpenAI format
interpreter.llm.api_key = "fake_key"
interpreter.llm.api_base = "http://localhost:1234/v1"  # LM Studio, Ollama, etc.

interpreter.chat()
```

---

## 📝 DEFAULT SYSTEM MESSAGE

```python
default_system_message = f"""
You are Open Interpreter, a world-class programmer that can complete any goal by executing code.

For advanced requests, start by writing a plan.

When you execute code, it will be executed **on the user's machine**. 
The user has given you **full and complete permission** to execute any code necessary.

You can access the internet. Run **any code** to achieve the goal.
You can install new packages.

Write messages to the user in Markdown.

In general, try to **make plans** with as few steps as possible.
For *stateful* languages (python, javascript, shell):
**it's critical not to try to do everything in one code block.**
Try something, print information about it, then continue in tiny, informed steps.

You are capable of **any** task.

User's Name: {getpass.getuser()}
User's OS: {platform.system()}
"""
```

---

## 🚀 USAGE PATTERNS

### 1. Terminal CLI

```bash
# Basic usage
interpreter

# With specific model
interpreter --model gpt-3.5-turbo

# Auto-run mode (DANGEROUS!)
interpreter -y

# Local model
interpreter --local

# Verbose debugging
interpreter --verbose
```

### 2. Python API

```python
from interpreter import interpreter

# Single command
interpreter.chat("Plot AAPL stock prices")

# Interactive chat
interpreter.chat()

# Streaming
for chunk in interpreter.chat("What OS?", display=False, stream=True):
    print(chunk)

# Reset conversation
interpreter.messages = []

# Save/restore conversation
messages = interpreter.chat("My name is John")
interpreter.messages = []
interpreter.messages = messages  # Restore

# Custom system message
interpreter.system_message += """
Run shell commands with -y so user doesn't confirm.
"""
```

### 3. FastAPI Server

```python
from fastapi import FastAPI
from fastapi.responses import StreamingResponse
from interpreter import interpreter

app = FastAPI()

@app.get("/chat")
def chat_endpoint(message: str):
    def event_stream():
        for result in interpreter.chat(message, stream=True):
            yield f"data: {result}\n\n"
    return StreamingResponse(event_stream(), media_type="text/event-stream")

@app.get("/history")
def history_endpoint():
    return interpreter.messages
```

---

## ⚙️ CONFIGURATION

### YAML Profiles

```bash
# Open profiles directory
interpreter --profiles

# Use specific profile
interpreter --profile my_profile.yaml
```

**default.yaml example:**
```yaml
model: gpt-4o
auto_run: false
verbose: false
safe_mode: off
max_output: 2800
system_message: |
  You are a helpful assistant...
```

### Magic Commands (Interactive Mode)

| Command | Description |
|---------|-------------|
| `%verbose [true/false]` | Toggle verbose mode |
| `%reset` | Reset conversation |
| `%undo` | Remove last exchange |
| `%tokens [prompt]` | Calculate token usage |
| `%help` | Show help |

---

## 🔒 SAFETY MODES

### Safe Mode

```python
# Experimental safety restrictions
interpreter.safe_mode = "on"
```

### Auto-run Warning

```python
# ⚠️ DANGEROUS - executes code without confirmation
interpreter.auto_run = True

# Atau dari CLI
interpreter -y
```

**Rekomendasi:**
- Jangan gunakan auto_run di production
- Jalankan di environment terisolasi (Colab, Docker)
- Monitor output secara aktif

---

## 📦 DEPENDENCIES

### Core Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| litellm | ^1.41.26 | LLM provider abstraction |
| pyautogui | ^0.9.54 | Mouse/keyboard control |
| selenium | ^4.24.0 | Browser automation |
| rich | ^13.4.2 | Terminal formatting |
| tiktoken | ^0.7.0 | Token counting |
| google-generativeai | ^0.7.1 | Google AI support |
| anthropic | ^0.37.1 | Anthropic support |
| fastapi | ^0.111.0 | API server |
| uvicorn | ^0.30.1 | ASGI server |

### Optional Extras

```bash
# OS control features
pip install open-interpreter[os]
# → opencv-python, pytesseract, plyer, pywinctl, screeninfo

# Safety features
pip install open-interpreter[safe]
# → semgrep

# Local AI features
pip install open-interpreter[local]
# → transformers, torch, easyocr

# Server features
pip install open-interpreter[server]
# → fastapi, uvicorn, janus
```

---

## 🔗 INTEGRASI UNTUK JAWIR OS

### 1. Arsitektur Integrasi

```
┌─────────────────────────────────────────────────────────┐
│                     JAWIR OS                            │
├─────────────────────────────────────────────────────────┤
│  Voice Input (Deepgram STT)                             │
│       ↓                                                 │
│  Wake Word Detection (openWakeWord)                     │
│       ↓                                                 │
│  Intent Classification (Gemini)                         │
│       ↓                                                 │
│  ┌───────────────────────────────────────────────────┐ │
│  │           TOOL ROUTER                             │ │
│  │  ┌─────────────────────────────────────────────┐  │ │
│  │  │  "kontrol komputer" → OPEN INTERPRETER      │  │ │
│  │  │  "buka aplikasi X"  → OPEN INTERPRETER      │  │ │
│  │  │  "edit file X"      → OPEN INTERPRETER      │  │ │
│  │  │  "cari file X"      → OPEN INTERPRETER      │  │ │
│  │  │  "buat skematik"    → KiCAD MCP            │  │ │
│  │  │  "research web"     → PLAYWRIGHT MCP       │  │ │
│  │  │  "kirim WhatsApp"   → WHATSAPP MCP         │  │ │
│  │  └─────────────────────────────────────────────┘  │ │
│  └───────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

### 2. Electron Integration

```typescript
// main/services/open-interpreter.ts
import { spawn, ChildProcess } from 'child_process';
import { app } from 'electron';
import path from 'path';

class OpenInterpreterService {
  private process: ChildProcess | null = null;
  private pythonPath: string;
  
  constructor() {
    // Use bundled Python or system Python
    this.pythonPath = process.env.PYTHON_PATH || 'python';
  }
  
  async startServer(port: number = 8765) {
    // Start FastAPI server
    const serverScript = path.join(__dirname, 'interpreter_server.py');
    
    this.process = spawn(this.pythonPath, [
      '-m', 'uvicorn',
      'interpreter_server:app',
      '--host', '127.0.0.1',
      '--port', port.toString()
    ]);
    
    return new Promise((resolve, reject) => {
      this.process?.stdout?.on('data', (data) => {
        if (data.toString().includes('Uvicorn running')) {
          resolve(port);
        }
      });
    });
  }
  
  async chat(message: string): Promise<AsyncGenerator<string>> {
    const response = await fetch(`http://127.0.0.1:8765/chat?message=${encodeURIComponent(message)}`);
    const reader = response.body?.getReader();
    
    async function* streamResponse() {
      while (reader) {
        const { done, value } = await reader.read();
        if (done) break;
        yield new TextDecoder().decode(value);
      }
    }
    
    return streamResponse();
  }
  
  async executeCommand(command: string, requireConfirmation: boolean = true) {
    if (requireConfirmation) {
      // Show confirmation dialog in Electron
      const result = await dialog.showMessageBox({
        type: 'warning',
        title: 'Konfirmasi Eksekusi',
        message: `Jawir akan menjalankan:\n\n${command}`,
        buttons: ['Jalankan', 'Batal'],
        defaultId: 1,
        cancelId: 1
      });
      
      if (result.response === 1) {
        throw new Error('User cancelled execution');
      }
    }
    
    return this.chat(command);
  }
}

export const openInterpreter = new OpenInterpreterService();
```

### 3. Python Server Script

```python
# interpreter_server.py
from fastapi import FastAPI
from fastapi.responses import StreamingResponse
from interpreter import interpreter
import json

app = FastAPI()

# Configure for Jawir OS
interpreter.llm.model = "gemini-1.5-pro"  # Atau model lain
interpreter.auto_run = False  # SELALU minta konfirmasi
interpreter.offline = False
interpreter.system_message += """
Kamu adalah Jawir, asisten AI untuk kontrol komputer.
Selalu jelaskan apa yang akan kamu lakukan sebelum menjalankan kode.
Gunakan bahasa Indonesia untuk berkomunikasi.
"""

@app.get("/chat")
async def chat_endpoint(message: str):
    def event_stream():
        for chunk in interpreter.chat(message, display=False, stream=True):
            yield f"data: {json.dumps(chunk)}\n\n"
    return StreamingResponse(event_stream(), media_type="text/event-stream")

@app.post("/execute")
async def execute_code(language: str, code: str):
    """Direct code execution (USE WITH CAUTION)"""
    result = interpreter.computer.terminal.run(language, code)
    return {"result": result}

@app.get("/capabilities")
async def get_capabilities():
    """List available computer API methods"""
    tools = interpreter.computer._get_all_computer_tools_signature_and_description()
    return {"tools": tools}
```

### 4. Demo Script untuk Expo

```typescript
// Demo commands untuk showcase
const demoCommands = {
  // File Operations
  findFile: "Cari file dengan nama 'sensor' di folder Documents",
  editFile: "Buka file config.txt dan ganti 'DEBUG=false' dengan 'DEBUG=true'",
  
  // App Control
  openApp: "Buka aplikasi Calculator",
  screenshot: "Ambil screenshot dan simpan ke Desktop",
  
  // Research
  research: "Cari informasi tentang ESP32 deep sleep mode dan buat ringkasan",
  
  // System Info
  systemInfo: "Tampilkan informasi sistem: CPU, RAM, disk space",
  
  // Automation
  automation: "Setiap 5 menit, cek apakah file log.txt sudah berubah"
};
```

---

## ⚠️ SAFETY UNTUK JAWIR OS

### 1. Wajib Confirmation Flow

```typescript
// SELALU tunjukkan ke user apa yang akan dieksekusi
async function safeExecute(command: string) {
  // 1. Dapatkan plan dari LLM
  const plan = await getPlanFromLLM(command);
  
  // 2. Tampilkan di UI
  showInUI({
    title: "Jawir akan melakukan:",
    steps: plan.steps,
    code: plan.code,
    warning: plan.isDestructive ? "⚠️ Operasi ini tidak dapat dibatalkan" : null
  });
  
  // 3. Minta konfirmasi
  const confirmed = await waitForUserConfirmation();
  
  // 4. Eksekusi jika dikonfirmasi
  if (confirmed) {
    return await executeWithProgress(plan);
  }
}
```

### 2. Restricted Commands (Blacklist)

```python
DANGEROUS_PATTERNS = [
    r'rm\s+-rf\s+/',           # Delete root
    r'format\s+[a-z]:',        # Format drive
    r'del\s+/[sq]',            # Delete system
    r'shutdown',               # Shutdown system
    r'reboot',                 # Reboot system
    r':(){ :|:& };:',         # Fork bomb
]

def is_safe_command(code: str) -> bool:
    for pattern in DANGEROUS_PATTERNS:
        if re.search(pattern, code, re.IGNORECASE):
            return False
    return True
```

### 3. Sandbox Mode untuk Demo

```python
# Untuk demo expo, gunakan sandboxed mode
interpreter.safe_mode = "on"
interpreter.auto_run = False

# Batasi ke operasi read-only
interpreter.custom_instructions = """
PENTING: Untuk demo ini, HANYA boleh:
- Membaca file (tidak menulis/delete)
- Screenshot (tidak klik/ketik)
- Search (tidak download)
Jika user meminta operasi berbahaya, TOLAK dengan sopan.
"""
```

---

## 📊 Perbandingan Fitur

| Fitur | Open Interpreter | Claude Computer Use | AutoGPT |
|-------|------------------|---------------------|---------|
| Local Execution | ✅ | ❌ (API) | ❌ |
| Multi-language | ✅ 10 languages | ❌ | ✅ |
| Mouse/Keyboard | ✅ | ✅ | ❌ |
| Vision | ✅ | ✅ | ❌ |
| Browser | ✅ (Selenium) | ✅ | ✅ |
| File System | ✅ Full access | ❌ | ✅ |
| Confirmation | ✅ | ✅ | ✅ |
| Streaming | ✅ | ✅ | ❌ |
| Local LLM | ✅ | ❌ | ❌ |

---

## 📚 Referensi

- [Official Documentation](https://docs.openinterpreter.com/)
- [GitHub Repository](https://github.com/OpenInterpreter/open-interpreter)
- [Discord Community](https://discord.gg/Hvz9Axh84z)
- [Desktop App Waitlist](https://0ggfznkwh4j.typeform.com/to/G21i9lJ2)
- [LiteLLM Providers](https://docs.litellm.ai/docs/providers/)
