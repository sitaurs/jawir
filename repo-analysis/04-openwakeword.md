# Analisis Mendalam: openWakeWord

**Repo**: https://github.com/dscripka/openWakeWord  
**Path Lokal**: `d:\expo\repos\openWakeWord`  
**Versi**: 0.6.0  
**License**: Apache 2.0 (code), CC BY-NC-SA 4.0 (models)

---

## 1. Overview

openWakeWord adalah library open-source untuk wake word detection yang memungkinkan aplikasi voice-enabled untuk mendeteksi kata trigger seperti "Hey Jarvis", "Alexa", dll.

### Kapabilitas Utama
- **Pre-trained models** untuk common wake words
- **Custom wake word training** dengan synthetic speech
- **Low resource usage** (15-20 models pada RPi 3)
- **Speex noise suppression** optional
- **Silero VAD** untuk reduce false positives
- **TFLite & ONNX** inference support

### Kenapa Cocok untuk Jawir OS?
1. ✅ Open-source (tidak perlu API key)
2. ✅ Works offline (no internet required)
3. ✅ Can train custom "Jawir" wake word
4. ✅ Low latency (80ms frames)
5. ✅ Python-based (easy integration)
6. ✅ WebSocket streaming support

---

## 2. Arsitektur Model

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         INPUT AUDIO                                     │
│                    (16kHz, 16-bit PCM)                                  │
└─────────────────────────────────┬───────────────────────────────────────┘
                                  │ 80ms frames (1280 samples)
                                  ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                    SPEEX NOISE SUPPRESSION                              │
│                    (Optional, reduces background noise)                 │
└─────────────────────────────────┬───────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                    MELSPECTROGRAM COMPUTATION                           │
│                    (ONNX implementation of torch.melspectrogram)        │
│                                                                         │
│                    Audio → 32 mel bands → Spectrogram                   │
└─────────────────────────────────┬───────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                    SPEECH EMBEDDING MODEL                               │
│                    (Google TFHub, frozen)                               │
│                                                                         │
│  • Pre-trained on massive speech datasets                               │
│  • Converts spectrograms to 96-dim embeddings                          │
│  • Shared across all wake word models                                   │
└─────────────────────────────────┬───────────────────────────────────────┘
                                  │ 96-dim embedding
                                  ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                    WAKE WORD CLASSIFIER                                 │
│                    (Small FC or RNN, per wake word)                     │
│                                                                         │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐   │
│  │ "hey jarvis"│  │  "alexa"    │  │ "hey mycroft"│  │ "jawir"    │   │
│  │  Model      │  │  Model      │  │  Model       │  │  Model     │   │
│  │  Score: 0.1 │  │  Score: 0.0 │  │  Score: 0.0  │  │  Score: 0.9│   │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘   │
└─────────────────────────────────┬───────────────────────────────────────┘
                                  │ Scores per wake word (0-1)
                                  ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                    SILERO VAD (Optional)                                │
│                    (Voice Activity Detection)                           │
│                                                                         │
│  • Only allow activations when speech detected                          │
│  • Reduces false positives from non-speech sounds                       │
└─────────────────────────────────┬───────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                    DETECTION OUTPUT                                     │
│                                                                         │
│  {"jawir": 0.92, "hey_jarvis": 0.1, "alexa": 0.0}                       │
│                                                                         │
│  if score >= threshold (0.5): WAKE WORD DETECTED!                       │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Struktur Project

```
openWakeWord/
├── openwakeword/               # Main library
│   ├── __init__.py             # Package initialization
│   ├── model.py                # Model class (505 lines)
│   │                           # - Load ONNX/TFLite models
│   │                           # - Prediction logic
│   │                           # - Custom verifier support
│   │
│   ├── utils.py                # Utility functions
│   │                           # - Audio preprocessing
│   │                           # - Model downloading
│   │                           # - Bulk prediction
│   │
│   ├── vad.py                  # Silero VAD wrapper
│   ├── data.py                 # Data loading utilities
│   ├── train.py                # Training utilities
│   ├── metrics.py              # Evaluation metrics
│   └── custom_verifier_model.py # Custom verifier training
│
├── examples/                   # Example scripts
│   ├── detect_from_microphone.py # Real-time mic detection
│   ├── benchmark_efficiency.py   # Performance benchmarks
│   ├── capture_activations.py    # Record activations
│   ├── mine_false_positives.py   # Find false positives
│   └── web/                      # Web streaming examples
│       ├── streaming_server.py   # WebSocket server
│       └── streaming_client.html # Web client
│
├── notebooks/                  # Training notebooks
│   ├── automatic_model_training.ipynb
│   └── training_models.ipynb
│
├── docs/                       # Documentation
│   └── models/                 # Per-model docs
│
├── tests/                      # Unit tests
├── setup.py                    # Package setup
└── pyproject.toml              # Python project config
```

---

## 4. Core API

### 4.1 Model Initialization

```python
from openwakeword.model import Model

# Load all pre-trained models
model = Model()

# Load specific models
model = Model(wakeword_models=["hey_jarvis", "alexa"])

# Load custom model
model = Model(wakeword_models=["path/to/jawir.tflite"])

# With noise suppression and VAD
model = Model(
    wakeword_models=["hey_jarvis"],
    enable_speex_noise_suppression=True,  # Reduce background noise
    vad_threshold=0.5,  # Only allow when speech detected
    inference_framework="onnx"  # or "tflite"
)
```

### 4.2 Prediction

```python
import numpy as np

# Audio input: 16kHz, 16-bit PCM
# Frame size: 80ms = 1280 samples
audio_frame = np.frombuffer(raw_audio, dtype=np.int16)

# Get predictions for all loaded models
predictions = model.predict(audio_frame)
# Returns: {"hey_jarvis": 0.92, "alexa": 0.01, ...}

# Check for activation
for wake_word, score in predictions.items():
    if score >= 0.5:
        print(f"Detected: {wake_word} with confidence {score}")
```

### 4.3 Real-time Detection

```python
import pyaudio
import numpy as np
from openwakeword.model import Model

# Setup microphone
audio = pyaudio.PyAudio()
stream = audio.open(
    format=pyaudio.paInt16,
    channels=1,
    rate=16000,
    input=True,
    frames_per_buffer=1280  # 80ms
)

# Load model
model = Model(wakeword_models=["hey_jarvis"])

# Detection loop
while True:
    # Get audio frame
    audio_data = np.frombuffer(stream.read(1280), dtype=np.int16)
    
    # Predict
    predictions = model.predict(audio_data)
    
    # Check activation
    if predictions["hey_jarvis"] >= 0.5:
        print("Wake word detected!")
        # Trigger STT recording
```

---

## 5. Pre-trained Models

| Model | Wake Word | Quality | Notes |
|-------|-----------|---------|-------|
| `alexa` | "alexa" | Excellent | Most tested |
| `hey_mycroft` | "hey mycroft" | Excellent | Two-word phrase |
| `hey_jarvis` | "hey jarvis" | Good | Similar to "Jawir" |
| `hey_rhasspy` | "hey rhasspy" | Good | |
| `current_weather` | "what's the weather" | Good | Command phrase |
| `timers` | "set a timer" | Good | Command phrase |

### Performance Metrics

- **False-reject rate**: <5% (dengan threshold tuning)
- **False-accept rate**: <0.5/hour
- **Latency**: ~80ms per frame
- **CPU usage**: ~5% pada RPi 3 per model

---

## 6. Training Custom "Jawir" Wake Word

### 6.1 Quick Training (Google Colab)

1. Open [Training Notebook](https://colab.research.google.com/drive/1q1oe2zOyZp7UsB3jJiQ1IFn8z5YfjwEb?usp=sharing)
2. Generate synthetic "Jawir" audio dengan TTS
3. Train classifier model
4. Export .tflite/.onnx file

**Training time**: <1 hour

### 6.2 Advanced Training

```python
# Generate synthetic data
from openwakeword.utils import generate_synthetic_clips

clips = generate_synthetic_clips(
    text="Jawir",
    n_samples=5000,
    tts_models=["tts_models/en/ljspeech/vits"]
)

# Train model
from openwakeword.train import train_model

model = train_model(
    positive_clips=clips,
    negative_clips=negative_data,
    output_path="jawir.tflite"
)
```

### 6.3 Recommended Training Data

| Data Type | Amount | Source |
|-----------|--------|--------|
| Positive (wake word) | 3,000-10,000 clips | Synthetic TTS |
| Negative (non-wake) | ~30,000 hours | Speech, music, noise |

---

## 7. WebSocket Streaming Integration

### 7.1 Python Server

```python
# examples/web/streaming_server.py

import aiohttp
from aiohttp import web
import numpy as np
from openwakeword import Model
import resampy
import json

owwModel = Model(wakeword_models=["jawir"])

async def websocket_handler(request):
    ws = web.WebSocketResponse()
    await ws.prepare(request)

    # Send loaded models to client
    await ws.send_str(json.dumps({
        "loaded_models": list(owwModel.models.keys())
    }))

    async for msg in ws:
        if msg.type == aiohttp.WSMsgType.TEXT:
            sample_rate = int(msg.data)
        else:
            # Get audio data
            audio_bytes = msg.data
            
            # Pad if needed
            if len(msg.data) % 2 == 1:
                audio_bytes += b'\x00'
            
            # Convert to numpy
            data = np.frombuffer(audio_bytes, dtype=np.int16)
            
            # Resample if needed
            if sample_rate != 16000:
                data = resampy.resample(data, sample_rate, 16000)
            
            # Get predictions
            predictions = owwModel.predict(data)
            
            # Send activations
            activations = [k for k, v in predictions.items() if v >= 0.5]
            if activations:
                await ws.send_str(json.dumps({
                    "activations": activations
                }))

    return ws

# Start server
app = web.Application()
app.add_routes([web.get('/ws', websocket_handler)])
web.run_app(app, port=8080)
```

### 7.2 JavaScript Client

```javascript
// Browser audio capture + WebSocket

let audioContext, mediaStream, socket;

async function startWakeWordDetection() {
  // Get microphone
  mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
  audioContext = new AudioContext({ sampleRate: 16000 });
  
  const source = audioContext.createMediaStreamSource(mediaStream);
  const processor = audioContext.createScriptProcessor(1280, 1, 1);
  
  // Connect to wake word server
  socket = new WebSocket('ws://localhost:8080/ws');
  
  socket.onopen = () => {
    // Send sample rate
    socket.send(audioContext.sampleRate.toString());
    
    // Start processing
    processor.onaudioprocess = (event) => {
      const float32 = event.inputBuffer.getChannelData(0);
      const int16 = floatTo16BitPCM(float32);
      socket.send(int16.buffer);
    };
    
    source.connect(processor);
    processor.connect(audioContext.destination);
  };
  
  socket.onmessage = (event) => {
    const data = JSON.parse(event.data);
    if (data.activations) {
      console.log('Wake word detected:', data.activations);
      onWakeWordDetected(data.activations[0]);
    }
  };
}

function floatTo16BitPCM(float32Array) {
  const buffer = new ArrayBuffer(float32Array.length * 2);
  const view = new DataView(buffer);
  for (let i = 0; i < float32Array.length; i++) {
    const s = Math.max(-1, Math.min(1, float32Array[i]));
    view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
  }
  return new Int16Array(buffer);
}
```

---

## 8. Integrasi ke Jawir OS

### 8.1 Arsitektur Integrasi

```
┌────────────────────────────────────────────────────────────────────────┐
│                     ELECTRON MAIN PROCESS                              │
│                                                                        │
│  ┌────────────────────────────────────────────────────────────────┐   │
│  │              Python Wake Word Server                            │   │
│  │                                                                 │   │
│  │  • Spawn as child process                                       │   │
│  │  • WebSocket on localhost:8081                                  │   │
│  │  • Load "jawir" custom model                                    │   │
│  │  • Continuous listening                                         │   │
│  └────────────────────────────┬───────────────────────────────────┘   │
│                               │                                        │
│                               │ "Wake word detected: jawir"            │
│                               ▼                                        │
│  ┌────────────────────────────────────────────────────────────────┐   │
│  │              Audio Router                                       │   │
│  │                                                                 │   │
│  │  State: IDLE → LISTENING → PROCESSING                          │   │
│  │                                                                 │   │
│  │  on "jawir" detected:                                           │   │
│  │    1. Play "listening" sound                                    │   │
│  │    2. Start Deepgram STT                                        │   │
│  │    3. Show listening overlay                                    │   │
│  └────────────────────────────────────────────────────────────────┘   │
└────────────────────────────────────────────────────────────────────────┘
```

### 8.2 Electron Main Process

```typescript
// electron/main/wake-word-server.ts

import { spawn, ChildProcess } from 'child_process';
import WebSocket from 'ws';
import { BrowserWindow } from 'electron';

let pythonProcess: ChildProcess | null = null;
let wsClient: WebSocket | null = null;

export function startWakeWordServer(mainWindow: BrowserWindow) {
  // Spawn Python wake word server
  pythonProcess = spawn('python', [
    'd:/expo/repos/openWakeWord/examples/web/streaming_server.py',
    '--model_path', 'd:/expo/models/jawir.tflite'
  ]);
  
  pythonProcess.stdout?.on('data', (data) => {
    console.log('WakeWord:', data.toString());
  });
  
  pythonProcess.stderr?.on('data', (data) => {
    console.error('WakeWord Error:', data.toString());
  });
  
  // Connect to wake word server
  setTimeout(() => {
    wsClient = new WebSocket('ws://localhost:8080/ws');
    
    wsClient.on('open', () => {
      console.log('Connected to wake word server');
    });
    
    wsClient.on('message', (data) => {
      const message = JSON.parse(data.toString());
      
      if (message.activations?.includes('jawir')) {
        console.log('Wake word "Jawir" detected!');
        
        // Notify renderer
        mainWindow.webContents.send('wake-word-detected', 'jawir');
      }
    });
  }, 2000);  // Wait for server to start
}

export function stopWakeWordServer() {
  pythonProcess?.kill();
  wsClient?.close();
}
```

### 8.3 React Hook

```typescript
// src/hooks/useWakeWord.ts

import { useState, useEffect, useCallback } from 'react';

export function useWakeWord(onWakeWord: (word: string) => void) {
  const [isListening, setIsListening] = useState(false);
  
  useEffect(() => {
    // Listen for wake word events from main process
    const handler = (_: any, word: string) => {
      console.log('Wake word detected in renderer:', word);
      onWakeWord(word);
    };
    
    window.ipcRenderer.on('wake-word-detected', handler);
    setIsListening(true);
    
    return () => {
      window.ipcRenderer.off('wake-word-detected', handler);
    };
  }, [onWakeWord]);
  
  return { isListening };
}
```

### 8.4 Usage in App

```tsx
// src/App.tsx

import { useWakeWord } from '@/hooks/useWakeWord';
import { useVoiceInput } from '@/hooks/useVoiceInput';
import { useState } from 'react';

function App() {
  const [showListening, setShowListening] = useState(false);
  const { startRecording, stopRecording, transcript } = useVoiceInput();
  
  // Wake word triggers STT
  useWakeWord((word) => {
    if (word === 'jawir') {
      setShowListening(true);
      startRecording('en');
      
      // Auto-stop after 10 seconds
      setTimeout(() => {
        stopRecording();
        setShowListening(false);
      }, 10000);
    }
  });
  
  return (
    <div className="app">
      {showListening && (
        <div className="listening-overlay">
          <div className="pulse-animation" />
          <p>Listening...</p>
          <p className="transcript">{transcript}</p>
        </div>
      )}
      
      {/* Rest of app */}
    </div>
  );
}
```

---

## 9. Flow Lengkap dengan Deepgram

```
┌──────────────────────────────────────────────────────────────────────────┐
│                          USER SAYS: "Jawir"                              │
└─────────────────────────────────┬────────────────────────────────────────┘
                                  │
                                  ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                    openWakeWord Detection                                │
│                                                                          │
│  Continuous 80ms frame processing                                        │
│  prediction = model.predict(frame)                                       │
│  if prediction["jawir"] >= 0.5:                                          │
│      → TRIGGER                                                           │
└─────────────────────────────────┬────────────────────────────────────────┘
                                  │ WebSocket: {"activations": ["jawir"]}
                                  ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                    Electron Main Process                                 │
│                                                                          │
│  1. Play "ding" sound effect                                             │
│  2. Send IPC to renderer: "wake-word-detected"                           │
│  3. Start Deepgram WebSocket connection                                  │
└─────────────────────────────────┬────────────────────────────────────────┘
                                  │
                                  ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                    React Renderer                                        │
│                                                                          │
│  1. Show listening overlay with pulse animation                          │
│  2. Start audio capture (getUserMedia)                                   │
│  3. Stream to Deepgram via WebSocket                                     │
│  4. Display interim transcription                                        │
└─────────────────────────────────┬────────────────────────────────────────┘
                                  │ User says: "Buatkan schematic LED blink"
                                  ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                    Deepgram STT                                          │
│                                                                          │
│  Returns: {"transcript": "Buatkan schematic LED blink", "is_final": true}│
└─────────────────────────────────┬────────────────────────────────────────┘
                                  │
                                  ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                    Command Processing (Gemini)                           │
│                                                                          │
│  Parse intent → Select tools → Execute → Generate response               │
└──────────────────────────────────────────────────────────────────────────┘
```

---

## 10. Training "Jawir" Model

### 10.1 Approach

Karena "Jawir" mirip dengan "Jarvis", kita bisa:

1. **Use existing "hey_jarvis" model** sebagai baseline
2. **Fine-tune dengan "Jawir" pronunciation**
3. **Generate synthetic Jawir clips** dengan Indonesian TTS

### 10.2 Synthetic Data Generation

```python
# Generate "Jawir" training data

from TTS.api import TTS

# Load Indonesian TTS model
tts = TTS(model_name="tts_models/id/vits")  # or similar

# Generate variations
variations = [
    "Jawir",
    "Hey Jawir",
    "Jawir tolong",
    "Hai Jawir",
]

for i, text in enumerate(variations):
    for j in range(500):  # 500 clips per variation
        tts.tts_to_file(
            text=text,
            file_path=f"training_data/jawir_{i}_{j}.wav",
            # Add variation in pitch, speed
        )
```

### 10.3 Expected Training Time

| Step | Duration |
|------|----------|
| Synthetic data generation | 30 min |
| Model training | 30 min |
| Testing & tuning | 30 min |
| **Total** | **~1.5 hours** |

---

## 11. Performance Optimization

### 11.1 Reduce CPU Usage

```python
# Run fewer models
model = Model(
    wakeword_models=["jawir"],  # Only our custom model
    inference_framework="tflite"  # More efficient than ONNX
)

# Use larger frame sizes (trade-off latency)
CHUNK_SIZE = 2560  # 160ms instead of 80ms
```

### 11.2 Use VAD to Reduce Processing

```python
model = Model(
    wakeword_models=["jawir"],
    vad_threshold=0.3  # Only process when voice detected
)
```

### 11.3 Noise Suppression

```python
model = Model(
    wakeword_models=["jawir"],
    enable_speex_noise_suppression=True  # Linux only
)
```

---

## 12. Kesimpulan

### Kelebihan
- ✅ Open-source, gratis
- ✅ Works offline
- ✅ Custom wake word training
- ✅ Low resource usage
- ✅ WebSocket streaming ready
- ✅ "hey_jarvis" model bisa dipakai sebagai fallback

### Yang Perlu Diperhatikan
- ⚠️ Python dependency (perlu spawn process)
- ⚠️ Speex noise suppression hanya Linux
- ⚠️ Training custom model butuh waktu
- ⚠️ Pre-trained models CC BY-NC-SA 4.0 (non-commercial)

### Estimasi Effort untuk Jawir
- Python server setup: ~2 jam
- Electron integration: ~2 jam
- Custom "Jawir" model training: ~2 jam
- Testing & tuning: ~2 jam
- **Total: ~8 jam**

### Priority: ⭐⭐⭐⭐ HIGH
Wake word adalah entry point untuk voice interaction.

### Alternative: Use "hey_jarvis"
Jika training custom model terlalu lama, bisa gunakan "hey_jarvis" yang sudah ada. User bisa bilang "Hey Jarvis" yang pronunciationnya mirip dengan "Jawir" dalam Bahasa Inggris.

---

*Analisis dibuat: 31 Januari 2026*
