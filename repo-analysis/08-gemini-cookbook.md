# 🤖 ANALISIS MENDALAM: Google Gemini API Cookbook

## 📋 Informasi Dasar

| Atribut | Detail |
|---------|--------|
| **Repository** | `google-gemini/cookbook` |
| **Tipe** | Tutorial & Examples Collection |
| **Lisensi** | Apache-2.0 |
| **Author** | Google |
| **SDK Python** | `google-genai` >= 1.51.0 |
| **SDK Node.js** | `@google/generative-ai` |
| **Dokumentasi** | [ai.google.dev](https://ai.google.dev/gemini-api/docs) |

---

## 🎯 Tujuan Repository

Cookbook ini menyediakan **structured learning path** untuk menggunakan Gemini API dengan hands-on tutorials dan practical examples. Repository ini adalah **referensi resmi** dari Google untuk implementasi Gemini.

---

## 📁 Struktur Repository

```
cookbook/
├── quickstarts/               # Step-by-step tutorials
│   ├── Get_started.ipynb      # ⭐ Main entry point
│   ├── Authentication.ipynb   # API key setup
│   ├── Function_calling.ipynb # ⭐ Tool/function calling
│   ├── Streaming.ipynb        # Response streaming
│   ├── Get_started_LiveAPI.ipynb  # Real-time bidirectional
│   ├── Code_Execution.ipynb   # Python code generation
│   ├── Grounding.ipynb        # Google Search grounding
│   ├── Audio.ipynb            # Audio processing
│   ├── Video_understanding.ipynb
│   ├── PDF_Files.ipynb
│   ├── JSON_mode.ipynb        # Structured output
│   ├── Embeddings.ipynb       # Vector embeddings
│   ├── Safety.ipynb           # Safety filters
│   └── ...more
│
├── quickstarts-js/            # JavaScript examples
│
├── examples/                  # Practical use cases
│   ├── Browser_as_a_tool.ipynb    # Web browser automation
│   ├── Agents_Function_Calling_Barista_Bot.ipynb
│   ├── Search_Wikipedia_using_ReAct.ipynb
│   ├── Animated_Story_Video_Generation.ipynb
│   ├── LiveAPI_plotting_and_mapping.ipynb
│   └── ...many more
│
├── conferences/               # Conference demos
└── .gemini/                   # Gemini CLI config
```

---

## 🔧 SETUP DASAR

### 1. Install SDK

```python
# Python
%pip install -U 'google-genai>=1.51.0'

# Node.js
npm install @google/generative-ai
```

### 2. Initialize Client

```python
from google import genai
from google.genai import types

# API Key method
client = genai.Client(api_key="YOUR_API_KEY")

# Environment variable
import os
os.environ['GOOGLE_API_KEY'] = "YOUR_API_KEY"
client = genai.Client()  # Picks up from env
```

### 3. Available Models

```python
# Model IDs
MODEL_ID = "gemini-2.5-flash"          # Default recommended
MODEL_ID = "gemini-2.5-flash-lite"     # Faster, cheaper
MODEL_ID = "gemini-2.5-pro"            # Most capable
MODEL_ID = "gemini-3-flash-preview"    # Newest flash
MODEL_ID = "gemini-3-pro-preview"      # Newest pro (no free tier)
```

---

## 📝 FITUR-FITUR UTAMA

### 1. Text Generation

```python
from google import genai
from google.genai import types

client = genai.Client(api_key="YOUR_API_KEY")

# Basic text generation
response = client.models.generate_content(
    model="gemini-2.5-flash",
    contents="What's the largest planet in our solar system?"
)
print(response.text)

# With system instructions
response = client.models.generate_content(
    model="gemini-2.5-flash",
    contents="Explain quantum computing",
    config=types.GenerateContentConfig(
        system_instruction="You are a friendly teacher explaining to a 10-year-old.",
        temperature=0.7,
        top_p=0.95,
        top_k=20,
        max_output_tokens=1000,
    )
)
```

### 2. Multimodal Input (Images, Videos, Audio)

```python
import PIL.Image

# Image understanding
image = PIL.Image.open("circuit_board.jpg")
response = client.models.generate_content(
    model="gemini-2.5-flash",
    contents=[
        "Analyze this circuit board and identify the components",
        image
    ]
)

# With URL
response = client.models.generate_content(
    model="gemini-2.5-flash",
    contents=[
        types.Part.from_uri(
            file_uri="https://example.com/schematic.pdf",
            mime_type="application/pdf"
        ),
        "Summarize this schematic"
    ]
)
```

### 3. Streaming Responses

```python
# Synchronous streaming
for chunk in client.models.generate_content_stream(
    model="gemini-2.5-flash",
    contents='Tell me a story in 300 words.'
):
    print(chunk.text, end='')

# Asynchronous streaming
async for chunk in await client.aio.models.generate_content_stream(
    model="gemini-2.5-flash",
    contents="Write a poem about coding"
):
    if chunk.text:
        print(chunk.text, end='')
```

---

## 🔌 FUNCTION CALLING (TOOLS)

### Konsep Dasar

Function calling memungkinkan Gemini **memanggil fungsi Python** untuk melakukan aksi. Ini adalah **inti dari agent AI**.

### Automatic Function Calling

```python
from google import genai
from google.genai import types

# Define functions dengan type hints & docstrings
def enable_lights():
    """Turn on the lighting system."""
    return "Lights enabled."

def set_light_color(rgb_hex: str):
    """Set the light color. Lights must be enabled first.
    
    Args:
        rgb_hex: The color in hex format, e.g., '#FF0000'
    """
    return f"Color set to {rgb_hex}"

def get_current_weather(location: str):
    """Get the current weather for a location.
    
    Args:
        location: City name, e.g., 'Jakarta'
    """
    # In real app, call weather API
    return {"temperature": 30, "condition": "sunny", "location": location}

# Create chat with tools
chat = client.chats.create(
    model="gemini-2.5-flash",
    config={
        "tools": [enable_lights, set_light_color, get_current_weather],
        "system_instruction": "You are a helpful home assistant.",
        # automatic_function_calling is enabled by default!
    }
)

# SDK automatically:
# 1. Sends message to model
# 2. Model decides to call function
# 3. SDK executes function
# 4. SDK sends result back to model
# 5. Model generates final response
response = chat.send_message("It's dark in here, can you help?")
print(response.text)  # "I've turned on the lights for you!"
```

### Manual Function Calling

```python
# For more control
response = client.models.generate_content(
    model="gemini-2.5-flash",
    contents="What's the weather in Jakarta?",
    config={
        "tools": [get_current_weather],
    }
)

# Check if model wants to call a function
if response.candidates[0].content.parts[0].function_call:
    function_call = response.candidates[0].content.parts[0].function_call
    
    # Extract function name and arguments
    func_name = function_call.name  # "get_current_weather"
    func_args = function_call.args  # {"location": "Jakarta"}
    
    # Execute function
    result = get_current_weather(**func_args)
    
    # Send result back to model
    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=[
            {"role": "user", "parts": [{"text": "What's the weather in Jakarta?"}]},
            {"role": "model", "parts": [{"function_call": function_call}]},
            {"role": "user", "parts": [{"function_response": {
                "name": func_name,
                "response": {"result": result}
            }}]}
        ]
    )
    print(response.text)
```

### Function Declaration Schema

```python
# Generate schema from function
from google.genai import types

declaration = types.FunctionDeclaration.from_callable(
    callable=get_current_weather,
    client=client
)

print(declaration.to_json_dict())
# {
#     "name": "get_current_weather",
#     "description": "Get the current weather for a location.",
#     "parameters": {
#         "type": "OBJECT",
#         "properties": {
#             "location": {
#                 "type": "STRING",
#                 "description": "City name, e.g., 'Jakarta'"
#             }
#         },
#         "required": ["location"]
#     }
# }
```

---

## 🎙️ LIVE API (Real-time Bidirectional)

### Konsep

Live API memungkinkan **real-time bidirectional** voice dan video interaction dengan Gemini. Ideal untuk:
- Voice assistants
- Real-time chat
- Video analysis

### Basic Text-to-Text Live

```python
import asyncio
from google import genai
from google.genai import types

client = genai.Client(api_key="YOUR_API_KEY")

async def live_chat():
    config = {
        "response_modalities": ["TEXT"]
    }
    
    async with client.aio.live.connect(
        model="gemini-2.5-flash-native-audio-preview",
        config=config
    ) as session:
        # Send message
        await session.send_client_content(
            turns={"role": "user", "parts": [{"text": "Hello Gemini!"}]},
            turn_complete=True
        )
        
        # Receive response in real-time
        turn = session.receive()
        async for chunk in turn:
            if chunk.text:
                print(chunk.text, end='')

asyncio.run(live_chat())
```

### Text-to-Audio Live

```python
import wave

async def text_to_audio():
    config = {
        "response_modalities": ["AUDIO"]
    }
    
    async with client.aio.live.connect(
        model="gemini-2.5-flash-native-audio-preview",
        config=config
    ) as session:
        # Create wave file
        with wave.open("response.wav", "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(24000)
            
            await session.send_client_content(
                turns={"role": "user", "parts": [{"text": "Tell me a joke"}]},
                turn_complete=True
            )
            
            turn = session.receive()
            async for response in turn:
                if response.data:
                    wf.writeframes(response.data)
```

---

## 🔍 GROUNDING (Search & Facts)

### Google Search Grounding

```python
response = client.models.generate_content(
    model="gemini-2.5-flash",
    contents="What are the latest developments in AI?",
    config={
        "tools": [types.Tool(google_search=types.GoogleSearch())]
    }
)

# Response includes search results
print(response.text)
print(response.candidates[0].grounding_metadata)  # Sources
```

### URL Context Grounding

```python
response = client.models.generate_content(
    model="gemini-2.5-flash",
    contents=[
        types.Part.from_uri(
            file_uri="https://example.com/article",
            mime_type="text/html"
        ),
        "Summarize this article"
    ]
)
```

---

## 📊 JSON MODE (Structured Output)

### Basic JSON Output

```python
response = client.models.generate_content(
    model="gemini-2.5-flash",
    contents="List 3 programming languages with their pros and cons",
    config=types.GenerateContentConfig(
        response_mime_type="application/json",
    )
)

import json
data = json.loads(response.text)
```

### With Schema (Pydantic)

```python
from pydantic import BaseModel
from typing import List

class Language(BaseModel):
    name: str
    pros: List[str]
    cons: List[str]

class Languages(BaseModel):
    languages: List[Language]

response = client.models.generate_content(
    model="gemini-2.5-flash",
    contents="List 3 programming languages with their pros and cons",
    config=types.GenerateContentConfig(
        response_mime_type="application/json",
        response_schema=Languages,
    )
)

languages = Languages.model_validate_json(response.text)
```

---

## 💭 THINKING MODELS

### Enable Thinking Visibility

```python
response = client.models.generate_content(
    model="gemini-2.5-pro",
    contents="A man moves his car to a hotel and tells the owner he's bankrupt. Why?",
    config=types.GenerateContentConfig(
        include_thoughts=True,  # Show reasoning process
    )
)

# Access thoughts
for part in response.candidates[0].content.parts:
    if hasattr(part, 'thought') and part.thought:
        print("THINKING:", part.text)
    else:
        print("ANSWER:", part.text)
```

### Control Thinking Level (Gemini 3)

```python
response = client.models.generate_content(
    model="gemini-3-pro-preview",
    contents="Complex math problem...",
    config=types.GenerateContentConfig(
        thinking_config=types.ThinkingConfig(
            thinking_budget_tokens=8000  # More tokens = deeper thinking
        )
    )
)
```

---

## 📁 FILE API

### Upload Files

```python
# Upload file
file = client.files.upload(
    file="document.pdf",
    config={"display_name": "My Document"}
)

# Use in generation
response = client.models.generate_content(
    model="gemini-2.5-flash",
    contents=[
        file,
        "Summarize this document"
    ]
)

# List files
files = client.files.list()
for f in files:
    print(f.name, f.display_name)

# Delete file
client.files.delete(file.name)
```

---

## 🛡️ SAFETY SETTINGS

```python
from google.genai import types

response = client.models.generate_content(
    model="gemini-2.5-flash",
    contents="Your prompt here",
    config=types.GenerateContentConfig(
        safety_settings=[
            types.SafetySetting(
                category="HARM_CATEGORY_HARASSMENT",
                threshold="BLOCK_MEDIUM_AND_ABOVE"
            ),
            types.SafetySetting(
                category="HARM_CATEGORY_HATE_SPEECH",
                threshold="BLOCK_ONLY_HIGH"
            ),
        ]
    )
)
```

---

## 🔗 INTEGRASI UNTUK JAWIR OS

### 1. Gemini sebagai AI Brain

```typescript
// main/services/gemini-brain.ts
import { GoogleGenAI, Content, Tool, FunctionDeclaration } from '@google/generative-ai';

class GeminiBrain {
  private client: GoogleGenAI;
  private model: string = 'gemini-2.5-flash';
  private tools: Tool[];
  
  constructor(apiKey: string) {
    this.client = new GoogleGenAI(apiKey);
    this.tools = this.setupTools();
  }
  
  private setupTools(): Tool[] {
    return [{
      functionDeclarations: [
        // KiCAD MCP tools
        {
          name: 'create_schematic',
          description: 'Create a new KiCAD schematic',
          parameters: {
            type: 'object',
            properties: {
              name: { type: 'string', description: 'Project name' },
              description: { type: 'string', description: 'Schematic description' }
            },
            required: ['name']
          }
        },
        // WhatsApp tools
        {
          name: 'send_whatsapp',
          description: 'Send a WhatsApp message',
          parameters: {
            type: 'object',
            properties: {
              phone: { type: 'string', description: 'Phone number' },
              message: { type: 'string', description: 'Message text' }
            },
            required: ['phone', 'message']
          }
        },
        // Playwright tools
        {
          name: 'web_search',
          description: 'Search the web for information',
          parameters: {
            type: 'object',
            properties: {
              query: { type: 'string', description: 'Search query' }
            },
            required: ['query']
          }
        },
        // Open Interpreter tools
        {
          name: 'execute_computer_action',
          description: 'Execute an action on the computer',
          parameters: {
            type: 'object',
            properties: {
              action: { type: 'string', description: 'Action description' },
              requireConfirmation: { type: 'boolean', description: 'Whether to ask user confirmation' }
            },
            required: ['action']
          }
        }
      ]
    }];
  }
  
  async processUserInput(
    input: string, 
    conversationHistory: Content[]
  ): Promise<{
    text?: string;
    functionCall?: { name: string; args: any };
  }> {
    const model = this.client.getGenerativeModel({
      model: this.model,
      tools: this.tools,
      systemInstruction: `
        Kamu adalah Jawir, asisten AI untuk expo.
        Kamu bisa:
        - Membuat skematik PCB dengan KiCAD
        - Mengirim pesan WhatsApp
        - Melakukan research di web
        - Mengontrol komputer
        Selalu jelaskan apa yang akan kamu lakukan.
        Gunakan bahasa Indonesia.
      `
    });
    
    const chat = model.startChat({
      history: conversationHistory
    });
    
    const result = await chat.sendMessage(input);
    const response = result.response;
    
    // Check for function calls
    const functionCall = response.functionCalls()?.[0];
    if (functionCall) {
      return {
        functionCall: {
          name: functionCall.name,
          args: functionCall.args
        }
      };
    }
    
    return { text: response.text() };
  }
  
  async processWithStreaming(
    input: string,
    onChunk: (text: string) => void
  ) {
    const model = this.client.getGenerativeModel({ model: this.model });
    
    const result = await model.generateContentStream(input);
    
    for await (const chunk of result.stream) {
      const text = chunk.text();
      if (text) {
        onChunk(text);
      }
    }
  }
}

export const geminiBrain = new GeminiBrain(process.env.GEMINI_API_KEY!);
```

### 2. Tool Router Pattern

```typescript
// main/services/tool-router.ts
type ToolHandler = (args: any) => Promise<any>;

class ToolRouter {
  private handlers: Map<string, ToolHandler> = new Map();
  
  register(name: string, handler: ToolHandler) {
    this.handlers.set(name, handler);
  }
  
  async execute(name: string, args: any): Promise<any> {
    const handler = this.handlers.get(name);
    if (!handler) {
      throw new Error(`Unknown tool: ${name}`);
    }
    return handler(args);
  }
}

// Setup router
const router = new ToolRouter();

// Register KiCAD tools
router.register('create_schematic', async (args) => {
  return kicadMCP.createSchematic(args.name, args.description);
});

router.register('add_component', async (args) => {
  return kicadMCP.addComponent(args.symbol, args.reference, args.x, args.y);
});

// Register WhatsApp tools
router.register('send_whatsapp', async (args) => {
  return whatsappMCP.sendMessage(args.phone, args.message);
});

// Register Playwright tools
router.register('web_search', async (args) => {
  return playwrightMCP.navigate(`https://google.com/search?q=${args.query}`);
});

// Register Open Interpreter tools
router.register('execute_computer_action', async (args) => {
  if (args.requireConfirmation) {
    // Show confirmation dialog
    const confirmed = await showConfirmationDialog(args.action);
    if (!confirmed) return { cancelled: true };
  }
  return openInterpreter.chat(args.action);
});

export { router };
```

### 3. Conversation Flow

```typescript
// main/services/conversation.ts
async function handleUserMessage(message: string) {
  // 1. Send to Gemini
  const result = await geminiBrain.processUserInput(message, history);
  
  // 2. Check if function call needed
  if (result.functionCall) {
    // Show user what's happening
    sendToRenderer('status', `Menjalankan: ${result.functionCall.name}`);
    
    // Execute tool
    const toolResult = await router.execute(
      result.functionCall.name,
      result.functionCall.args
    );
    
    // Send result back to Gemini for final response
    const finalResponse = await geminiBrain.processWithFunctionResult(
      result.functionCall,
      toolResult
    );
    
    return finalResponse.text;
  }
  
  // 3. Return text response
  return result.text;
}
```

---

## 📊 Model Comparison

| Model | Speed | Capability | Free Tier | Best For |
|-------|-------|------------|-----------|----------|
| gemini-2.5-flash-lite | ⚡⚡⚡ | Medium | ✅ | Quick responses |
| gemini-2.5-flash | ⚡⚡ | High | ✅ | Balance |
| gemini-2.5-pro | ⚡ | Highest | ✅ (limited) | Complex tasks |
| gemini-3-flash-preview | ⚡⚡ | Very High | ✅ | Newest features |
| gemini-3-pro-preview | ⚡ | Exceptional | ❌ | Production critical |

---

## 🎯 PRIORITAS UNTUK JAWIR OS

| Prioritas | Feature | Use Case |
|-----------|---------|----------|
| **P0** | Function Calling | Tool routing ke semua MCP |
| **P0** | Streaming | Real-time response display |
| **P1** | Live API | Voice interaction |
| **P1** | Multimodal | Image/document understanding |
| **P2** | Grounding | Accurate web research |
| **P2** | JSON Mode | Structured data extraction |
| **P3** | Thinking | Complex reasoning tasks |

---

## 📚 Key Notebooks untuk Dipelajari

1. **[Get_started.ipynb](quickstarts/Get_started.ipynb)** - Foundation
2. **[Function_calling.ipynb](quickstarts/Function_calling.ipynb)** - Tools/agents
3. **[Streaming.ipynb](quickstarts/Streaming.ipynb)** - Real-time output
4. **[Get_started_LiveAPI.ipynb](quickstarts/Get_started_LiveAPI.ipynb)** - Voice
5. **[Grounding.ipynb](quickstarts/Grounding.ipynb)** - Search integration
6. **[Browser_as_a_tool.ipynb](examples/Browser_as_a_tool.ipynb)** - Web automation

---

## 📚 Referensi

- [Official Documentation](https://ai.google.dev/gemini-api/docs)
- [Python SDK](https://github.com/googleapis/python-genai)
- [Node.js SDK](https://github.com/google/generative-ai-js)
- [Google AI Studio](https://aistudio.google.com/)
- [Model Cards](https://ai.google.dev/gemini-api/docs/models)
