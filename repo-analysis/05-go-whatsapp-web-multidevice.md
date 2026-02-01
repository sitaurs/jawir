# Analisis Mendalam: go-whatsapp-web-multidevice

**Repo**: https://github.com/aldinokemal/go-whatsapp-web-multidevice  
**Path Lokal**: `d:\expo\repos\go-whatsapp-web-multidevice`  
**Versi**: v8.x (Multi-device support)  
**License**: MIT

---

## 1. Overview

go-whatsapp-web-multidevice adalah WhatsApp Web API server yang ditulis dalam Go, dengan dukungan REST API dan MCP (Model Context Protocol). Ini memungkinkan Jawir OS untuk mengirim dan menerima pesan WhatsApp via voice command.

### Kapabilitas Utama
- **REST API** untuk WhatsApp operations
- **MCP Server** untuk AI agent integration
- **Multi-device support** (v8+)
- **Webhook** untuk incoming messages
- **Media support** (image, video, sticker, document)
- **Group management**
- **Docker ready**

### Kenapa Cocok untuk Jawir OS?
1. ✅ MCP server built-in (direct integration dengan Gemini)
2. ✅ Multi-device support
3. ✅ Webhook untuk incoming messages
4. ✅ Go binary (fast, low memory)
5. ✅ Docker support
6. ✅ Open source & actively maintained

---

## 2. Arsitektur Sistem

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        WHATSAPP WEB                                     │
│                    (Mobile App Connection)                              │
└─────────────────────────────────┬───────────────────────────────────────┘
                                  │ WhatsApp Web Protocol
                                  │ (whatsmeow library)
                                  ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                    GO WHATSAPP SERVER                                   │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                    Infrastructure Layer                          │   │
│  │                                                                  │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐  │   │
│  │  │ whatsmeow    │  │   SQLite     │  │     Webhook          │  │   │
│  │  │ (Protocol)   │  │   (Storage)  │  │     (Outbound)       │  │   │
│  │  └──────────────┘  └──────────────┘  └──────────────────────┘  │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                    Domain Layer                                  │   │
│  │                                                                  │   │
│  │  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌───────┐ │   │
│  │  │   App   │  │  Send   │  │  Chat   │  │  Group  │  │  User │ │   │
│  │  │         │  │         │  │         │  │         │  │       │ │   │
│  │  │• Login  │  │• Text   │  │• List   │  │• Create │  │• Info │ │   │
│  │  │• Logout │  │• Image  │  │• History│  │• Join   │  │• Block│ │   │
│  │  │• Status │  │• Video  │  │• Archive│  │• Leave  │  │       │ │   │
│  │  └─────────┘  │• Contact│  └─────────┘  │• Manage │  └───────┘ │   │
│  │               │• Location│              └─────────┘            │   │
│  │               │• Sticker│                                      │   │
│  │               └─────────┘                                      │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                    UI Layer                                      │   │
│  │                                                                  │   │
│  │  ┌──────────────────┐  ┌──────────────────┐  ┌────────────────┐ │   │
│  │  │   REST API       │  │   MCP Server     │  │   WebSocket    │ │   │
│  │  │   (Fiber)        │  │   (SSE)          │  │   (Real-time)  │ │   │
│  │  │                  │  │                  │  │                │ │   │
│  │  │   Port 3000      │  │   Port 8080      │  │   /ws          │ │   │
│  │  └──────────────────┘  └──────────────────┘  └────────────────┘ │   │
│  └─────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘
                                  │
              ┌───────────────────┼───────────────────┐
              ▼                   ▼                   ▼
┌─────────────────────┐ ┌─────────────────────┐ ┌─────────────────────┐
│   Jawir OS          │ │   AI Agent          │ │   Webhook Endpoint  │
│   (Electron)        │ │   (Claude/Gemini)   │ │   (Your Server)     │
│                     │ │                     │ │                     │
│   REST API calls    │ │   MCP tools         │ │   Incoming messages │
└─────────────────────┘ └─────────────────────┘ └─────────────────────┘
```

---

## 3. Struktur Project

```
go-whatsapp-web-multidevice/
├── src/                        # Main source directory
│   ├── main.go                 # Entry point
│   │
│   ├── cmd/                    # CLI commands (Cobra)
│   │   ├── root.go             # Root command
│   │   ├── rest.go             # REST API mode
│   │   └── mcp.go              # MCP server mode
│   │
│   ├── domains/                # Business logic (DDD)
│   │   ├── app/                # App management (login, logout)
│   │   ├── send/               # Send messages
│   │   ├── chat/               # Chat operations
│   │   ├── group/              # Group management
│   │   ├── user/               # User operations
│   │   ├── message/            # Message handling
│   │   └── newsletter/         # Newsletter/channel
│   │
│   ├── ui/                     # User interface layers
│   │   ├── rest/               # REST API handlers
│   │   ├── mcp/                # MCP server handlers
│   │   │   ├── app.go          # Connection tools
│   │   │   ├── send.go         # Send message tools
│   │   │   ├── group.go        # Group tools
│   │   │   └── query.go        # Query tools
│   │   └── websocket/          # WebSocket handlers
│   │
│   ├── usecase/                # Application use cases
│   ├── infrastructure/         # External integrations
│   │   └── whatsapp/           # WhatsApp protocol
│   │
│   ├── validations/            # Input validation
│   ├── config/                 # Configuration
│   ├── pkg/                    # Shared utilities
│   │
│   ├── views/                  # HTML templates
│   ├── statics/                # Static files
│   └── storages/               # SQLite databases
│
├── docs/                       # Documentation
│   ├── openapi.yaml            # API specification
│   └── webhook-payload.md      # Webhook docs
│
├── docker/                     # Docker files
├── docker-compose.yml          # Docker compose
└── CLAUDE.md                   # AI agent guidance
```

---

## 4. Running Modes

### 4.1 REST API Mode

```bash
# Development
cd src && go run . rest

# Production
./whatsapp rest --port=3000 --webhook="http://localhost:8081/webhook"
```

**Endpoints**: `http://localhost:3000`
- Web UI untuk QR login
- REST API untuk semua operations
- WebSocket untuk real-time updates

### 4.2 MCP Server Mode

```bash
# Development
cd src && go run . mcp

# Production
./whatsapp mcp --port=8080
```

**Endpoints**:
- SSE: `http://localhost:8080/sse`
- Message: `http://localhost:8080/message`

---

## 5. MCP Tools (AI Integration)

### 5.1 Connection Management

| Tool | Description |
|------|-------------|
| `whatsapp_connection_status` | Check connection status |
| `whatsapp_login_qr` | Get QR code for login |
| `whatsapp_login_with_code` | Login with pairing code |
| `whatsapp_logout` | Logout current session |
| `whatsapp_reconnect` | Reconnect to WhatsApp |

### 5.2 Messaging

| Tool | Description |
|------|-------------|
| `whatsapp_send_text` | Send text message |
| `whatsapp_send_contact` | Send contact card |
| `whatsapp_send_link` | Send link with preview |
| `whatsapp_send_location` | Send GPS location |
| `whatsapp_send_image` | Send image with caption |
| `whatsapp_send_sticker` | Send sticker |

### 5.3 Chat & Contacts

| Tool | Description |
|------|-------------|
| `whatsapp_list_contacts` | Get all contacts |
| `whatsapp_list_chats` | Get recent chats |
| `whatsapp_get_chat_messages` | Get chat history |
| `whatsapp_download_message_media` | Download media |
| `whatsapp_archive_chat` | Archive/unarchive chat |

### 5.4 Group Management

| Tool | Description |
|------|-------------|
| `whatsapp_group_create` | Create new group |
| `whatsapp_group_join_via_link` | Join via invite link |
| `whatsapp_group_leave` | Leave group |
| `whatsapp_group_participants` | List members |
| `whatsapp_group_manage_participants` | Add/remove/promote |
| `whatsapp_group_info` | Get group info |

### 5.5 MCP Tool Implementation

```go
// src/ui/mcp/send.go

func (s *SendHandler) toolSendText() mcp.Tool {
    return mcp.NewTool("whatsapp_send_text",
        mcp.WithDescription("Send a text message to a WhatsApp contact or group."),
        mcp.WithString("phone",
            mcp.Required(),
            mcp.Description("Phone number or group ID"),
        ),
        mcp.WithString("message",
            mcp.Required(),
            mcp.Description("The text message to send"),
        ),
        mcp.WithBoolean("is_forwarded",
            mcp.Description("Whether this is forwarded"),
        ),
        mcp.WithString("reply_message_id",
            mcp.Description("Message ID to reply to"),
        ),
    )
}

func (s *SendHandler) handleSendText(ctx context.Context, request mcp.CallToolRequest) (*mcp.CallToolResult, error) {
    phone := request.GetArguments()["phone"].(string)
    message := request.GetArguments()["message"].(string)
    
    res, err := s.sendService.SendText(ctx, domainSend.MessageRequest{
        BaseRequest: domainSend.BaseRequest{Phone: phone},
        Message:     message,
    })
    
    if err != nil {
        return nil, err
    }
    
    return mcp.NewToolResultText(
        fmt.Sprintf("Message sent with ID %s", res.MessageID)
    ), nil
}
```

---

## 6. REST API Endpoints

### 6.1 Device Management (v8+)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/devices` | List all devices |
| POST | `/devices` | Add new device |
| GET | `/devices/:id` | Get device info |
| DELETE | `/devices/:id` | Remove device |
| GET | `/devices/:id/login` | Get QR code |
| POST | `/devices/:id/logout` | Logout device |

### 6.2 Messaging

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/send/message` | Send text message |
| POST | `/send/image` | Send image |
| POST | `/send/video` | Send video |
| POST | `/send/document` | Send document |
| POST | `/send/contact` | Send contact |
| POST | `/send/location` | Send location |
| POST | `/send/sticker` | Send sticker |

### 6.3 Chat Operations

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/contacts` | List contacts |
| GET | `/messages/:phone` | Get messages |
| POST | `/message/reaction` | React to message |
| POST | `/message/revoke` | Delete message |

---

## 7. Webhook System

### 7.1 Configuration

```bash
./whatsapp rest \
  --webhook="http://localhost:8081/webhook" \
  --webhook-secret="my-secret" \
  --webhook-events="message,message.ack"
```

### 7.2 Webhook Events

| Event | Description |
|-------|-------------|
| `message` | New incoming message |
| `message.reaction` | Emoji reaction |
| `message.revoked` | Deleted message |
| `message.edited` | Edited message |
| `message.ack` | Delivery/read receipt |
| `group.participants` | Member changes |

### 7.3 Webhook Payload

```json
{
  "event": "message",
  "device_id": "628123456789@s.whatsapp.net",
  "payload": {
    "message_id": "3EB0...",
    "from": "628987654321@s.whatsapp.net",
    "to": "628123456789@s.whatsapp.net",
    "timestamp": 1706745600,
    "type": "text",
    "body": "Hello Jawir!",
    "is_group": false
  }
}
```

### 7.4 HMAC Verification

```typescript
// Verify webhook signature
import crypto from 'crypto';

function verifyWebhook(body: string, signature: string, secret: string): boolean {
  const hmac = crypto.createHmac('sha256', secret);
  hmac.update(body);
  const expected = hmac.digest('hex');
  return signature === expected;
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
│  │              WhatsApp MCP Client                                │   │
│  │                                                                 │   │
│  │  Connect to: http://localhost:8080/sse                          │   │
│  │                                                                 │   │
│  │  Available tools:                                               │   │
│  │  • whatsapp_send_text                                           │   │
│  │  • whatsapp_list_contacts                                       │   │
│  │  • whatsapp_get_chat_messages                                   │   │
│  │  • ... (20+ tools)                                              │   │
│  └────────────────────────────────────────────────────────────────┘   │
│                                                                        │
│  ┌────────────────────────────────────────────────────────────────┐   │
│  │              Webhook Server                                     │   │
│  │                                                                 │   │
│  │  Listen on: http://localhost:8081/webhook                       │   │
│  │                                                                 │   │
│  │  on "message" event:                                            │   │
│  │    → Parse incoming message                                     │   │
│  │    → Send to Gemini for processing                              │   │
│  │    → Execute response actions                                   │   │
│  └────────────────────────────────────────────────────────────────┘   │
└────────────────────────────────────────────────────────────────────────┘
          │                                      ▲
          │ MCP Protocol                         │ Webhook POST
          ▼                                      │
┌────────────────────────────────────────────────────────────────────────┐
│                     GO WHATSAPP SERVER                                 │
│                     (Separate Process)                                 │
│                                                                        │
│  Mode: MCP (port 8080) + REST (port 3000)                             │
│                                                                        │
│  Note: Need to run in REST mode with webhook,                          │
│        then Jawir connects to MCP endpoint                            │
└────────────────────────────────────────────────────────────────────────┘
```

### 8.2 Docker Setup

```yaml
# docker-compose.yml for Jawir WhatsApp

version: "3.8"
services:
  whatsapp:
    image: aldinokemal2104/go-whatsapp-web-multidevice
    container_name: jawir-whatsapp
    restart: always
    ports:
      - "3000:3000"   # REST API
      - "8080:8080"   # MCP Server
    volumes:
      - whatsapp-data:/app/storages
    environment:
      - APP_PORT=3000
      - APP_DEBUG=true
      - WHATSAPP_WEBHOOK=http://host.docker.internal:8081/webhook
      - WHATSAPP_WEBHOOK_SECRET=jawir-secret
      - WHATSAPP_AUTO_MARK_READ=true
    command:
      - rest
      - --port=3000

volumes:
  whatsapp-data:
```

### 8.3 Electron Integration

```typescript
// electron/main/whatsapp-service.ts

import { spawn, ChildProcess } from 'child_process';
import express from 'express';
import { BrowserWindow, ipcMain } from 'electron';

let whatsappProcess: ChildProcess | null = null;
let webhookServer: express.Express | null = null;

export function startWhatsAppService(mainWindow: BrowserWindow) {
  // Start webhook server
  webhookServer = express();
  webhookServer.use(express.json());
  
  webhookServer.post('/webhook', (req, res) => {
    const { event, device_id, payload } = req.body;
    
    if (event === 'message') {
      // Notify renderer
      mainWindow.webContents.send('whatsapp:message', payload);
      
      // Process with Gemini if it's a command
      if (shouldProcessAsCommand(payload.body)) {
        processWhatsAppCommand(payload);
      }
    }
    
    res.status(200).send('OK');
  });
  
  webhookServer.listen(8081, () => {
    console.log('Webhook server running on port 8081');
  });
  
  // Start WhatsApp server (Docker or binary)
  // Note: For production, use Docker
}

function shouldProcessAsCommand(message: string): boolean {
  // Check if message starts with trigger word
  return message.toLowerCase().startsWith('jawir');
}

async function processWhatsAppCommand(payload: any) {
  const { from, body } = payload;
  
  // Remove trigger word
  const command = body.replace(/^jawir[,:]?\s*/i, '');
  
  // Send to Gemini for processing
  const response = await processWithGemini(command);
  
  // Reply via WhatsApp
  await sendWhatsAppMessage(from, response);
}
```

### 8.4 React Hook

```typescript
// src/hooks/useWhatsApp.ts

import { useState, useEffect, useCallback } from 'react';

interface WhatsAppMessage {
  messageId: string;
  from: string;
  to: string;
  body: string;
  timestamp: number;
  isGroup: boolean;
}

export function useWhatsApp() {
  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState<WhatsAppMessage[]>([]);
  
  useEffect(() => {
    // Listen for incoming messages
    const handler = (_: any, message: WhatsAppMessage) => {
      setMessages(prev => [...prev, message]);
    };
    
    window.ipcRenderer.on('whatsapp:message', handler);
    
    return () => {
      window.ipcRenderer.off('whatsapp:message', handler);
    };
  }, []);
  
  const sendMessage = useCallback(async (phone: string, message: string) => {
    return await window.ipcRenderer.invoke('whatsapp:send', { phone, message });
  }, []);
  
  const getContacts = useCallback(async () => {
    return await window.ipcRenderer.invoke('whatsapp:contacts');
  }, []);
  
  const getMessages = useCallback(async (phone: string, limit = 50) => {
    return await window.ipcRenderer.invoke('whatsapp:messages', { phone, limit });
  }, []);
  
  return {
    isConnected,
    messages,
    sendMessage,
    getContacts,
    getMessages
  };
}
```

### 8.5 MCP Client untuk Gemini

```typescript
// src/services/whatsapp-mcp-client.ts

import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { SSEClientTransport } from '@modelcontextprotocol/sdk/client/sse.js';

export class WhatsAppMCPClient {
  private client: Client;
  
  async connect() {
    const transport = new SSEClientTransport(
      new URL('http://localhost:8080/sse')
    );
    
    this.client = new Client({
      name: 'jawir-whatsapp',
      version: '1.0.0'
    });
    
    await this.client.connect(transport);
  }
  
  async sendText(phone: string, message: string) {
    return await this.client.callTool({
      name: 'whatsapp_send_text',
      arguments: { phone, message }
    });
  }
  
  async listContacts() {
    return await this.client.callTool({
      name: 'whatsapp_list_contacts',
      arguments: {}
    });
  }
  
  async getMessages(phone: string, limit = 50) {
    return await this.client.callTool({
      name: 'whatsapp_get_chat_messages',
      arguments: { chat_jid: phone, limit }
    });
  }
}
```

---

## 9. Demo Script untuk Expo

### Skenario: Voice Command WhatsApp

```
USER: "Jawir, kirim pesan ke John bahwa meeting ditunda ke jam 3"

JAWIR:
1. Parse intent: send_whatsapp_message
2. Extract: recipient="John", message="meeting ditunda ke jam 3"
3. Find contact: whatsapp_list_contacts → find "John"
4. Send: whatsapp_send_text(phone="628xxx", message="Hi John, meeting ditunda ke jam 3 sore ya. Thanks!")
5. Response: "Pesan sudah dikirim ke John via WhatsApp"
```

### MCP Tool Sequence

```json
// 1. Get contacts
{
  "tool": "whatsapp_list_contacts",
  "arguments": {}
}
// Returns: [{"name": "John", "phone": "628123456789"}, ...]

// 2. Send message
{
  "tool": "whatsapp_send_text",
  "arguments": {
    "phone": "628123456789",
    "message": "Hi John, meeting ditunda ke jam 3 sore ya. Thanks!"
  }
}
// Returns: {"message_id": "3EB0..."}
```

---

## 10. Setup Instructions

### 10.1 First Time Setup

1. **Run WhatsApp server**
   ```bash
   docker-compose up -d
   ```

2. **Open Web UI**
   ```
   http://localhost:3000
   ```

3. **Scan QR Code** dengan WhatsApp mobile app

4. **Connection established** ✓

### 10.2 Verify MCP Connection

```bash
# Test MCP endpoint
curl http://localhost:8080/sse
```

### 10.3 Configure Jawir

```typescript
// config/whatsapp.ts
export const WHATSAPP_CONFIG = {
  mcpUrl: 'http://localhost:8080/sse',
  restUrl: 'http://localhost:3000',
  webhookPort: 8081,
  webhookSecret: 'jawir-secret'
};
```

---

## 11. Kesimpulan

### Kelebihan
- ✅ MCP server built-in
- ✅ 20+ MCP tools tersedia
- ✅ Multi-device support
- ✅ Webhook untuk incoming messages
- ✅ Docker ready
- ✅ Well documented (OpenAPI)
- ✅ Actively maintained

### Yang Perlu Diperhatikan
- ⚠️ Perlu run as separate process (Docker recommended)
- ⚠️ QR login manual required (first time)
- ⚠️ WhatsApp may ban if spammy
- ⚠️ MCP & REST cannot run simultaneously in same process

### Estimasi Effort untuk Jawir
- Docker setup: ~1 jam
- Webhook server: ~2 jam
- MCP client integration: ~2 jam
- React hooks: ~2 jam
- Testing: ~2 jam
- **Total: ~9 jam**

### Priority: ⭐⭐⭐ MEDIUM
WhatsApp adalah fitur tambahan yang bagus tapi bukan core feature expo.

### Production Considerations
- Use Docker for stability
- Implement rate limiting (avoid WhatsApp ban)
- Store session securely
- Handle reconnection gracefully

---

*Analisis dibuat: 31 Januari 2026*
