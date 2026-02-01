# Analisis Mendalam: live-node-starter (Deepgram STT)

**Repo**: https://github.com/deepgram-starters/node-live-transcription  
**Path Lokal**: `d:\expo\repos\live-node-starter`  
**Versi**: 1.0.0  
**License**: MIT

---

## 1. Overview

live-node-starter adalah starter kit untuk live speech-to-text transcription menggunakan Deepgram's Listen API. Ini adalah komponen kritis untuk voice input Jawir OS.

### Kapabilitas Utama
- **Real-time STT** via WebSocket streaming
- **Deepgram Nova-3** model (state-of-the-art accuracy)
- **Smart formatting** (punctuation, capitalization)
- **Multi-language** support
- **Linear16 PCM** audio encoding

### Kenapa Cocok untuk Jawir OS?
1. ✅ WebSocket-based (low latency)
2. ✅ Node.js backend (integrasi Electron mudah)
3. ✅ Streaming transcription (tidak perlu tunggu selesai bicara)
4. ✅ Smart formatting (hasil langsung bisa diproses)
5. ✅ Minimal dependencies

---

## 2. Arsitektur Sistem

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          Browser/Electron                               │
│                                                                         │
│  ┌──────────────────┐                ┌─────────────────────────────────┐│
│  │    Microphone    │                │      Transcription Display     ││
│  │                  │                │                                 ││
│  │  getUserMedia()  │                │  "Buatkan schematic LED..."    ││
│  │       ↓          │                │                                 ││
│  │  AudioContext    │                └─────────────────────────────────┘│
│  │       ↓          │                            ↑                      │
│  │  Linear16 PCM    │                            │                      │
│  └────────┬─────────┘                            │                      │
│           │                                      │                      │
│           ▼                                      │                      │
│  ┌──────────────────────────────────────────────┴────────────────────┐ │
│  │                     WebSocket Client                               │ │
│  │                                                                    │ │
│  │  ws://localhost:8080/stt/stream                                   │ │
│  │  ?model=nova-3&language=en&encoding=linear16&sample_rate=16000    │ │
│  └────────────────────────────────┬──────────────────────────────────┘ │
└───────────────────────────────────┼─────────────────────────────────────┘
                                    │ Binary Audio + JSON Responses
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                       Node.js WebSocket Server                          │
│                       server.js (285 lines)                             │
│                                                                         │
│  • Parse query params (model, language, encoding, sample_rate)          │
│  • Create upstream WebSocket to Deepgram                                │
│  • Bidirectional message forwarding                                     │
│  • Connection management & cleanup                                      │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                         Deepgram Cloud API                              │
│                     wss://api.deepgram.com/v1/listen                    │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                         Nova-3 Model                             │   │
│  │                                                                  │   │
│  │  • 25+ languages                                                 │   │
│  │  • Punctuation, capitalization                                   │   │
│  │  • Word-level timestamps                                         │   │
│  │  • Speaker diarization (optional)                                │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  Response: {"type":"Results","channel":{"alternatives":[{"transcript":  │
│            "buatkan schematic led blink","confidence":0.98}]}}         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Struktur Project

```
live-node-starter/
├── server.js              # Main WebSocket proxy server (285 lines)
│                          # - Express HTTP server
│                          # - WebSocket proxy to Deepgram
│                          # - Graceful shutdown
│
├── frontend/              # Submodule (shared frontend)
│   └── (empty - needs git submodule init)
│
├── package.json           # Dependencies
│   ├── ws: 8.18.0         # WebSocket library
│   ├── express: 5.2.1     # HTTP server
│   ├── dotenv: 16.4.7     # Environment variables
│   ├── toml: 3.0.0        # Config parsing
│   └── http-proxy-middleware: 3.0.5  # Dev proxy
│
├── sample.env             # Environment template
├── deepgram.toml          # Metadata configuration
├── Makefile               # Build commands
└── README.md              # Documentation
```

---

## 4. WebSocket Proxy Implementation

### 4.1 Server Configuration

```javascript
// server.js

const CONFIG = {
  deepgramApiKey: process.env.DEEPGRAM_API_KEY,
  deepgramSttUrl: 'wss://api.deepgram.com/v1/listen',
  port: process.env.PORT || 8080,
  host: process.env.HOST || '0.0.0.0',
};
```

### 4.2 WebSocket Connection Handler

```javascript
wss.on('connection', async (clientWs, request) => {
  console.log('Client connected to /stt/stream');
  
  // Parse query parameters dari client
  const url = new URL(request.url, `http://${request.headers.host}`);
  const model = url.searchParams.get('model') || 'nova-3';
  const language = url.searchParams.get('language') || 'en';
  const smart_format = url.searchParams.get('smart_format') || 'true';
  const encoding = url.searchParams.get('encoding') || 'linear16';
  const sample_rate = url.searchParams.get('sample_rate') || '16000';
  const channels = url.searchParams.get('channels') || '1';

  // Build Deepgram WebSocket URL
  const deepgramUrl = new URL(CONFIG.deepgramSttUrl);
  deepgramUrl.searchParams.set('model', model);
  deepgramUrl.searchParams.set('language', language);
  deepgramUrl.searchParams.set('smart_format', smart_format);
  deepgramUrl.searchParams.set('encoding', encoding);
  deepgramUrl.searchParams.set('sample_rate', sample_rate);
  deepgramUrl.searchParams.set('channels', channels);

  // Connect to Deepgram with API key
  const deepgramWs = new WebSocket(deepgramUrl.toString(), {
    headers: {
      'Authorization': `Token ${CONFIG.deepgramApiKey}`
    }
  });
  
  // ... bidirectional forwarding
});
```

### 4.3 Bidirectional Message Forwarding

```javascript
// Forward Deepgram responses → Client
deepgramWs.on('message', (data, isBinary) => {
  if (clientWs.readyState === WebSocket.OPEN) {
    clientWs.send(data, { binary: isBinary });
  }
});

// Forward Client audio → Deepgram
clientWs.on('message', (data, isBinary) => {
  if (deepgramWs.readyState === WebSocket.OPEN) {
    deepgramWs.send(data, { binary: isBinary });
  }
});
```

---

## 5. Deepgram API Parameters

### 5.1 Model Options

| Model | Description | Latency | Cost |
|-------|-------------|---------|------|
| `nova-3` | Latest, most accurate | ~150ms | Higher |
| `nova-2` | Previous gen, still good | ~200ms | Medium |
| `enhanced` | General purpose | ~100ms | Lower |
| `base` | Fastest, less accurate | ~50ms | Lowest |

**Untuk Jawir**: Gunakan `nova-3` untuk accuracy terbaik.

### 5.2 Language Codes

| Language | Code |
|----------|------|
| English | `en` |
| Indonesian | `id` |
| Multi (auto-detect) | `multi` |

**Untuk Jawir**: Start dengan `en`, bisa switch ke `id` untuk Bahasa Indonesia.

### 5.3 Audio Encoding

| Encoding | Description |
|----------|-------------|
| `linear16` | 16-bit PCM, uncompressed (recommended) |
| `flac` | Lossless compression |
| `mulaw` | 8-bit, phone-quality |
| `opus` | Compressed, web-friendly |

**Untuk Jawir**: Gunakan `linear16` dengan sample_rate `16000`.

### 5.4 Smart Formatting

```json
{
  "smart_format": "true",
  "punctuate": "true",
  "diarize": "false"
}
```

**Output tanpa smart_format**: `buatkan schematic led blink dengan esp32`
**Output dengan smart_format**: `Buatkan schematic LED blink dengan ESP32.`

---

## 6. Response Format

### 6.1 Transcription Result

```json
{
  "type": "Results",
  "channel_index": [0, 1],
  "duration": 1.5,
  "start": 0.0,
  "is_final": true,
  "speech_final": true,
  "channel": {
    "alternatives": [
      {
        "transcript": "Buatkan schematic LED blink.",
        "confidence": 0.98,
        "words": [
          {"word": "Buatkan", "start": 0.0, "end": 0.3, "confidence": 0.99},
          {"word": "schematic", "start": 0.35, "end": 0.8, "confidence": 0.97},
          {"word": "LED", "start": 0.85, "end": 1.0, "confidence": 0.99},
          {"word": "blink", "start": 1.05, "end": 1.3, "confidence": 0.98}
        ]
      }
    ]
  }
}
```

### 6.2 Key Fields

| Field | Description |
|-------|-------------|
| `is_final` | True jika ini hasil akhir untuk segment ini |
| `speech_final` | True jika speaker selesai bicara (pause detected) |
| `transcript` | Teks hasil transcription |
| `confidence` | Accuracy score (0-1) |
| `words` | Word-level timestamps |

---

## 7. Client Implementation (Browser)

### 7.1 Audio Capture

```javascript
// Get microphone access
const stream = await navigator.mediaDevices.getUserMedia({ 
  audio: {
    channelCount: 1,
    sampleRate: 16000,
  } 
});

// Create AudioContext
const audioContext = new AudioContext({ sampleRate: 16000 });
const source = audioContext.createMediaStreamSource(stream);

// Create ScriptProcessor for raw PCM
const processor = audioContext.createScriptProcessor(4096, 1, 1);

processor.onaudioprocess = (event) => {
  const inputData = event.inputBuffer.getChannelData(0);
  
  // Convert Float32 to Int16 (Linear16)
  const pcm16 = new Int16Array(inputData.length);
  for (let i = 0; i < inputData.length; i++) {
    pcm16[i] = Math.max(-32768, Math.min(32767, inputData[i] * 32768));
  }
  
  // Send to WebSocket
  if (socket.readyState === WebSocket.OPEN) {
    socket.send(pcm16.buffer);
  }
};

source.connect(processor);
processor.connect(audioContext.destination);
```

### 7.2 WebSocket Connection

```javascript
const socket = new WebSocket(
  'ws://localhost:8080/stt/stream?' +
  'model=nova-3&' +
  'language=en&' +
  'encoding=linear16&' +
  'sample_rate=16000&' +
  'smart_format=true'
);

socket.onmessage = (event) => {
  const data = JSON.parse(event.data);
  
  if (data.type === 'Results') {
    const transcript = data.channel.alternatives[0].transcript;
    const isFinal = data.is_final;
    
    if (isFinal) {
      console.log('Final:', transcript);
      // Process command here
      processVoiceCommand(transcript);
    } else {
      console.log('Interim:', transcript);
      // Update UI with interim results
      updateInterimDisplay(transcript);
    }
  }
};
```

---

## 8. Integrasi ke Jawir OS

### 8.1 Electron Main Process

```typescript
// electron/main/audio-server.ts

import { WebSocketServer, WebSocket } from 'ws';
import { app } from 'electron';

const DEEPGRAM_API_KEY = process.env.DEEPGRAM_API_KEY;
const DEEPGRAM_URL = 'wss://api.deepgram.com/v1/listen';

let wss: WebSocketServer | null = null;

export function startAudioServer(port: number = 8080) {
  wss = new WebSocketServer({ port });
  
  wss.on('connection', (clientWs, request) => {
    // Parse params
    const url = new URL(request.url!, `http://localhost`);
    const language = url.searchParams.get('language') || 'en';
    
    // Build Deepgram URL
    const deepgramUrl = new URL(DEEPGRAM_URL);
    deepgramUrl.searchParams.set('model', 'nova-3');
    deepgramUrl.searchParams.set('language', language);
    deepgramUrl.searchParams.set('encoding', 'linear16');
    deepgramUrl.searchParams.set('sample_rate', '16000');
    deepgramUrl.searchParams.set('smart_format', 'true');
    
    // Connect to Deepgram
    const deepgramWs = new WebSocket(deepgramUrl.toString(), {
      headers: { 'Authorization': `Token ${DEEPGRAM_API_KEY}` }
    });
    
    // Forward bidirectionally
    deepgramWs.on('message', (data) => clientWs.send(data));
    clientWs.on('message', (data) => deepgramWs.send(data));
    
    // Cleanup
    clientWs.on('close', () => deepgramWs.close());
    deepgramWs.on('close', () => clientWs.close());
  });
}

export function stopAudioServer() {
  wss?.close();
}
```

### 8.2 Preload Script

```typescript
// electron/preload/audio.ts

import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('audioAPI', {
  // Start recording
  startRecording: () => ipcRenderer.invoke('audio:start'),
  
  // Stop recording
  stopRecording: () => ipcRenderer.invoke('audio:stop'),
  
  // Listen for transcripts
  onTranscript: (callback: (data: TranscriptData) => void) => {
    ipcRenderer.on('audio:transcript', (_, data) => callback(data));
  },
  
  // Cleanup listener
  removeTranscriptListener: () => {
    ipcRenderer.removeAllListeners('audio:transcript');
  }
});
```

### 8.3 React Hook

```typescript
// src/hooks/useVoiceInput.ts

import { useState, useEffect, useRef, useCallback } from 'react';

interface TranscriptData {
  transcript: string;
  isFinal: boolean;
  confidence: number;
}

export function useVoiceInput() {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const socketRef = useRef<WebSocket | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  
  const startRecording = useCallback(async (language = 'en') => {
    // Get microphone
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { channelCount: 1, sampleRate: 16000 }
    });
    
    // Setup audio processing
    audioContextRef.current = new AudioContext({ sampleRate: 16000 });
    const source = audioContextRef.current.createMediaStreamSource(stream);
    const processor = audioContextRef.current.createScriptProcessor(4096, 1, 1);
    
    // Connect to server
    socketRef.current = new WebSocket(
      `ws://localhost:8080/stt/stream?language=${language}&model=nova-3&encoding=linear16&sample_rate=16000`
    );
    
    socketRef.current.onopen = () => {
      setIsRecording(true);
      
      processor.onaudioprocess = (event) => {
        const pcm = floatTo16BitPCM(event.inputBuffer.getChannelData(0));
        socketRef.current?.send(pcm);
      };
      
      source.connect(processor);
      processor.connect(audioContextRef.current!.destination);
    };
    
    socketRef.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'Results') {
        const text = data.channel.alternatives[0].transcript;
        if (data.is_final) {
          setTranscript(prev => prev + ' ' + text);
          setInterimTranscript('');
        } else {
          setInterimTranscript(text);
        }
      }
    };
  }, []);
  
  const stopRecording = useCallback(() => {
    socketRef.current?.close();
    audioContextRef.current?.close();
    setIsRecording(false);
  }, []);
  
  return {
    isRecording,
    transcript,
    interimTranscript,
    startRecording,
    stopRecording,
    clearTranscript: () => setTranscript('')
  };
}

function floatTo16BitPCM(float32Array: Float32Array): ArrayBuffer {
  const buffer = new ArrayBuffer(float32Array.length * 2);
  const view = new DataView(buffer);
  for (let i = 0; i < float32Array.length; i++) {
    const s = Math.max(-1, Math.min(1, float32Array[i]));
    view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
  }
  return buffer;
}
```

### 8.4 UI Component

```tsx
// src/components/VoiceInput.tsx

import { useVoiceInput } from '@/hooks/useVoiceInput';

export function VoiceInput({ onCommand }: { onCommand: (text: string) => void }) {
  const { 
    isRecording, 
    transcript, 
    interimTranscript,
    startRecording, 
    stopRecording,
    clearTranscript
  } = useVoiceInput();
  
  const handleToggle = () => {
    if (isRecording) {
      stopRecording();
      if (transcript.trim()) {
        onCommand(transcript.trim());
        clearTranscript();
      }
    } else {
      startRecording('en');
    }
  };
  
  return (
    <div className="voice-input">
      <button 
        onClick={handleToggle}
        className={`mic-button ${isRecording ? 'recording' : ''}`}
      >
        <span className="material-symbols-outlined">
          {isRecording ? 'mic' : 'mic_none'}
        </span>
      </button>
      
      {isRecording && (
        <div className="transcript-display">
          <span className="final">{transcript}</span>
          <span className="interim">{interimTranscript}</span>
        </div>
      )}
    </div>
  );
}
```

---

## 9. Flow Diagram untuk Jawir

```
┌────────────────────────────────────────────────────────────────────────┐
│                           USER SPEAKS                                  │
│                                                                        │
│                 "Jawir, buatkan schematic LED blink"                   │
└───────────────────────────────┬────────────────────────────────────────┘
                                │
                                ▼
┌────────────────────────────────────────────────────────────────────────┐
│                     WAKE WORD DETECTION                                │
│                       (openWakeWord)                                   │
│                                                                        │
│            Detects "Jawir" → Triggers recording start                  │
└───────────────────────────────┬────────────────────────────────────────┘
                                │
                                ▼
┌────────────────────────────────────────────────────────────────────────┐
│                    AUDIO CAPTURE & STREAMING                           │
│                       (getUserMedia + WebSocket)                       │
│                                                                        │
│           Microphone → Linear16 PCM → WebSocket → Deepgram            │
└───────────────────────────────┬────────────────────────────────────────┘
                                │
                                ▼
┌────────────────────────────────────────────────────────────────────────┐
│                    DEEPGRAM TRANSCRIPTION                              │
│                       (Nova-3 Model)                                   │
│                                                                        │
│    Input: Binary audio stream                                          │
│    Output: "Buatkan schematic LED blink"                               │
│    Confidence: 0.98                                                    │
└───────────────────────────────┬────────────────────────────────────────┘
                                │
                                ▼
┌────────────────────────────────────────────────────────────────────────┐
│                    COMMAND PROCESSING                                  │
│                       (Gemini AI)                                      │
│                                                                        │
│   Parse intent: "create schematic with LED component"                  │
│   Select tools: create_project, add_schematic_component, ...          │
│   Generate response: "Baik, saya akan buatkan..."                     │
└───────────────────────────────┬────────────────────────────────────────┘
                                │
                                ▼
┌────────────────────────────────────────────────────────────────────────┐
│                    TOOL EXECUTION                                      │
│                       (KiCAD MCP)                                      │
│                                                                        │
│   Execute: create_project, add_schematic_component, add_wire          │
│   Result: Schematic file created                                       │
└───────────────────────────────┬────────────────────────────────────────┘
                                │
                                ▼
┌────────────────────────────────────────────────────────────────────────┐
│                    TEXT-TO-SPEECH                                      │
│                       (Browser TTS / Deepgram TTS)                     │
│                                                                        │
│   "Schematic LED blink sudah selesai! Saya menggunakan..."            │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 10. Deepgram Pricing

### 10.1 Pay-as-you-go

| Tier | Price |
|------|-------|
| Nova-3 | $0.0043/min |
| Nova-2 | $0.0036/min |
| Enhanced | $0.0125/min |

### 10.2 Free Tier
- $200 credit for new accounts
- ~46,500 minutes with Nova-3

**Untuk Expo**: Free tier lebih dari cukup.

---

## 11. Environment Setup

### 11.1 Environment Variables

```env
# .env
DEEPGRAM_API_KEY=your_api_key_here
PORT=8080
HOST=0.0.0.0
NODE_ENV=development
```

### 11.2 Get API Key

1. Go to https://console.deepgram.com/signup
2. Create account (free $200 credit)
3. Go to Dashboard → API Keys
4. Create new key with "Member" scope

---

## 12. Kesimpulan

### Kelebihan
- ✅ Simple WebSocket proxy (285 lines)
- ✅ Real-time streaming transcription
- ✅ Nova-3 = state-of-the-art accuracy
- ✅ Smart formatting (punctuation, capitalization)
- ✅ Low latency (~150ms)
- ✅ Free tier generous ($200)

### Yang Perlu Diperhatikan
- ⚠️ Requires internet connection
- ⚠️ API key management (jangan expose di client)
- ⚠️ pnpm only (strict security)
- ⚠️ Node 24+ required

### Estimasi Effort untuk Jawir
- Server integration: ~2 jam
- React hook: ~2 jam
- UI component: ~1 jam
- Testing: ~1 jam
- **Total: ~6 jam**

### Priority: ⭐⭐⭐⭐ HIGH
Voice input adalah core feature Jawir OS.

---

*Analisis dibuat: 31 Januari 2026*
