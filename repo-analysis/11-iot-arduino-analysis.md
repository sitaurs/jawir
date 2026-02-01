# 🔌 Analisis Kode Arduino IoT - Deteksi Kebakaran

> Deep analysis kode ESP32 DevKit dan ESP32-CAM untuk integrasi Jawir OS
> Sistem fire detection dengan MQTT dan YOLO Vision

---

## 📁 File yang Dianalisis

1. **`kodearduinoideesp32devkitbaru.ino`** - ESP32 DevKit (Sensor Node)
2. **`kodeesp32cambaru.ino`** - ESP32-CAM (Vision Node) *belum aktif*

---

## 🔥 ESP32 DEVKIT - SENSOR NODE

### Pin Configuration
```cpp
#define SDA_PIN        21    // I2C Data (LCD)
#define SCL_PIN        22    // I2C Clock (LCD)
#define DHTPIN         23    // DHT11 Sensor
#define DHTTYPE        DHT11
#define GAS_ANALOG     34    // MQ-x Gas Sensor (ADC)
#define GAS_DIGITAL    27    // MQ-x Digital Threshold
#define FLAME_PIN      26    // Flame Sensor (IR)
#define BUZZER_PIN     25    // Alarm Buzzer
```

### Hardware Components
| Komponen | Pin | Fungsi |
|----------|-----|--------|
| LCD I2C 16x2 | 21, 22 | Display status |
| DHT11 | 23 | Temperature & Humidity |
| MQ-x Gas Sensor | 34 (A), 27 (D) | Gas/Smoke detection |
| Flame Sensor | 26 | Infrared flame detection |
| Buzzer | 25 | Alarm output |

### WiFi & MQTT Configuration
```cpp
// WiFi
const char* WIFI_SSID = "RedmiNote13";
const char* WIFI_PASS = "naufal.453";

// MQTT Broker
IPAddress MQTT_HOST_IP(3, 27, 11, 106);
const uint16_t MQTT_PORT = 1884;
const char* MQTT_USER = "zaks";
const char* MQTT_PASS = "enggangodinginmcu";
```

### MQTT Topics Structure
```cpp
// Topik PUBLISH (sensor → cloud)
const char* TOPIC_PUB   = "nimak/deteksi-api/telemetry";  // Telemetry data
const char* TOPIC_EVENT = "lab/zaks/event";               // Events
const char* TOPIC_LWT   = "lab/zaks/status";              // Online/offline
const char* TOPIC_ALERT = "lab/zaks/alert";               // ⭐ Fire alerts

// Topik SUBSCRIBE (cloud → sensor)
const char* TOPIC_SUB   = "nimak/deteksi-api/cmd";        // Commands
const char* TOPIC_ALERT = "lab/zaks/alert";               // ⭐ YOLO alerts!
```

### Alarm Logic
```cpp
// Local fire detection
bool localFire = flameTrig || (gasAnalog >= GAS_THRESHOLD);

// Total alarm = local sensors OR YOLO camera OR remote command
bool fire = localFire || forceAlarm;

// YOLO alarm auto-off after 5 seconds
const unsigned long YOLO_ALARM_DURATION = 5000;
```

### MQTT Commands Supported
| Command | Action |
|---------|--------|
| `BUZZER_ON` | Force buzzer ON |
| `BUZZER_OFF` | Force buzzer OFF |
| `THR=<value>` | Set gas threshold (0-4095) |

### Telemetry JSON Payload (30 detik interval)
```json
{
  "id": "ESP32_CHIP_ID",
  "t": 28.5,           // Temperature °C
  "h": 65.0,           // Humidity %
  "gasA": 1234,        // Gas analog value (0-4095)
  "gasMv": 1500,       // Gas millivolts
  "gasD": false,       // Gas digital trigger
  "flame": false,      // Flame detected
  "alarm": false,      // Alarm active
  "forceAlarm": false  // Remote/YOLO forced
}
```

### Alert Event Payload (saat api terdeteksi)
```json
{
  "id": "ESP32_CHIP_ID",
  "src": "esp32_flame",
  "alert": "flame",
  "t": 28.5,
  "h": 65.0,
  "gasA": 2000,
  "gasMv": 2500
}
```

### LCD Display Format
```
Line 1: T:28.5C H:65%
Line 2: G:1234 F:OFF OK
        G:2000 F:ON  ALRM YOL  ← YOLO detected
        G:2000 F:ON  ALRM FLM  ← Flame sensor
        G:4095 F:OFF ALRM GAS  ← Gas threshold
```

---

## 📷 ESP32-CAM - VISION NODE

### Pin Configuration (AI Thinker Module)
```cpp
#define PWDN_GPIO_NUM     32
#define RESET_GPIO_NUM    -1
#define XCLK_GPIO_NUM      0
#define LED_FLASH_GPIO     4   // Flash LED
// + Camera pins (Y2-Y9, VSYNC, HREF, PCLK, etc.)
```

### HTTP Endpoints
| Endpoint | Port | Function |
|----------|------|----------|
| `/` | 80 | HTML viewer page |
| `/capture` | 80 | Single JPEG snapshot |
| `:81/stream` | 81 | **MJPEG stream untuk YOLO** |
| `/led?on=1\|0` | 80 | Flash LED control |
| `/set?size=...` | 80 | Resolution control |
| `/status` | 80 | JSON status info |

### MQTT Configuration
```cpp
const char* MQTT_SERVER = "3.27.0.139";
const int MQTT_PORT = 1883;
const char* MQTT_USER = "zaks";
const char* MQTT_PASSWORD = "enggangodinginmcu";

// Topics
const char* TOPIC_IP_ANNOUNCE = "lab/zaks/esp32cam/ip";
const char* TOPIC_EVENT = "lab/zaks/event";
```

### IP Broadcasting (untuk Python YOLO client)
```json
{
  "id": "ESP32CAM_CHIP_ID",
  "ip": "192.168.x.x",
  "stream_url": "http://192.168.x.x:81/stream",
  "snapshot_url": "http://192.168.x.x/capture",
  "status_url": "http://192.168.x.x/status",
  "rssi": -45,
  "uptime": 3600,
  "free_heap": 150000,
  "ts": 123456789
}
```

### Camera Settings
- **Default Resolution**: VGA (640x480)
- **JPEG Quality**: 14 (lower = better quality)
- **Frame Buffers**: 2 (requires PSRAM)
- **Supported Resolutions**: QQVGA, QVGA, VGA, SVGA, XGA, SXGA, UXGA

### Stream URL for YOLO
```python
# Python config
"esp32_cam_url": "http://192.168.x.x:81/stream"
```

---

## 🔄 SISTEM INTEGRASI FLOW

```
┌─────────────────────────────────────────────────────────────────┐
│                        FIRE DETECTION SYSTEM                     │
└─────────────────────────────────────────────────────────────────┘
                                │
        ┌───────────────────────┼───────────────────────┐
        │                       │                       │
        ▼                       ▼                       ▼
┌──────────────┐       ┌──────────────┐       ┌──────────────┐
│ ESP32 DevKit │       │  ESP32-CAM   │       │  YOLO Model  │
│   Sensors    │       │   Stream     │       │  (Python)    │
└──────────────┘       └──────────────┘       └──────────────┘
        │                       │                       │
        │ DHT11 (T/H)           │ MJPEG                 │
        │ MQ-x (Gas)            │ :81/stream            │
        │ Flame IR              │                       │
        │                       └───────────────────────┘
        │                                   │
        │                                   │ Fire Detected!
        │                                   ▼
        │                       ┌──────────────────────┐
        │                       │ MQTT Alert Published │
        │                       │ lab/zaks/alert       │
        │                       └──────────────────────┘
        │                                   │
        ├───────────────────────────────────┤
        │           MQTT Broker             │
        │        (3.27.11.106:1884)         │
        └───────────────────────────────────┘
                        │
                        │ Subscribe: lab/zaks/alert
                        │ Subscribe: nimak/deteksi-api/telemetry
                        ▼
        ┌───────────────────────────────────┐
        │            JAWIR OS               │
        │     IoT Monitor Dashboard         │
        │                                   │
        │  ┌─────────────────────────────┐  │
        │  │ Fire Detection Card         │  │
        │  │ ├── Temperature: 28.5°C     │  │
        │  │ ├── Humidity: 65%           │  │
        │  │ ├── Gas Level: 1234         │  │
        │  │ ├── Flame: OFF              │  │
        │  │ └── Status: SAFE ✓          │  │
        │  └─────────────────────────────┘  │
        │                                   │
        │  [BUZZER ON] [BUZZER OFF]         │
        │  [Set Threshold] [View Camera]    │
        └───────────────────────────────────┘
```

---

## 🎮 JAWIR OS INTEGRATION REQUIREMENTS

### 1. MQTT Client di Electron
```typescript
// Subscribe topics
const TOPICS = {
  telemetry: "nimak/deteksi-api/telemetry",
  events: "lab/zaks/event",
  status: "lab/zaks/status",
  alert: "lab/zaks/alert",
  camIP: "lab/zaks/esp32cam/ip"
};

// Publish commands
function sendCommand(cmd: string) {
  mqttClient.publish("nimak/deteksi-api/cmd", cmd);
}
```

### 2. Data Model untuk UI
```typescript
interface FireDetectionData {
  id: string;
  temperature: number | null;
  humidity: number | null;
  gasAnalog: number;
  gasMillivolts: number;
  gasDigital: boolean;
  flameDetected: boolean;
  alarmActive: boolean;
  forceAlarm: boolean;
  timestamp: Date;
}

interface CameraNode {
  id: string;
  ip: string;
  streamUrl: string;
  snapshotUrl: string;
  rssi: number;
  uptime: number;
  isOnline: boolean;
}
```

### 3. UI Components Needed
```tsx
// Fire Detection Card
<IoTDeviceCard
  name="Deteksi Kebakaran"
  location="Lab Workshop"
  icon="local_fire_department"
  status={data.alarmActive ? "ALARM" : "safe"}
  metrics={[
    { label: "Suhu", value: `${data.temperature}°C` },
    { label: "Kelembaban", value: `${data.humidity}%` },
    { label: "Gas Level", value: data.gasAnalog },
    { label: "Api", value: data.flameDetected ? "TERDETEKSI!" : "Tidak ada" }
  ]}
  actions={[
    { label: "Buzzer ON", command: "BUZZER_ON" },
    { label: "Buzzer OFF", command: "BUZZER_OFF" }
  ]}
/>
```

### 4. Alarm Notification Flow
```typescript
mqttClient.on("message", (topic, message) => {
  if (topic === "lab/zaks/alert") {
    const alert = JSON.parse(message.toString());
    
    // Show notification
    new Notification("🔥 ALERT KEBAKARAN!", {
      body: `Sumber: ${alert.src}\nSuhu: ${alert.t}°C`,
      icon: "/icons/fire-alert.png"
    });
    
    // Speak alert
    jawerTTS.speak("Perhatian! Terdeteksi api di lab workshop!");
    
    // Update UI
    updateIoTMonitor(alert);
  }
});
```

---

## ❓ PERTANYAAN KLARIFIKASI

### 1. Dimmer Kipas
- Kapan file `.ino` untuk dimmer kipas akan tersedia?
- Apakah menggunakan PWM control atau relay?
- Protocol komunikasi: MQTT sama atau berbeda?

### 2. ESP32-CAM
- Kenapa belum diaktifkan? Apakah hardwarenya sudah tersedia?
- Apakah YOLO model sudah ada atau perlu training?
- Rencana deployment YOLO: di PC/cloud/edge?

### 3. MQTT Broker
- Apakah broker di 3.27.11.106 akan dipakai untuk expo?
- Atau perlu local broker untuk demo offline?

### 4. Integration Priority
- Apakah fire detection ini yang akan ditampilkan di IoT Monitor tab?
- Perlu real-time chart/graph untuk temperature/gas?

---

*Dokumentasi ini siap untuk implementasi integrasi IoT di Jawir OS*
