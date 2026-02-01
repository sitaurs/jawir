# Analisis Mendalam: KiCAD-MCP-Server

**Repo**: https://github.com/mixelpixx/KiCAD-MCP-Server  
**Path Lokal**: `d:\expo\repos\KiCAD-MCP-Server`  
**Versi**: 2.1.0-alpha  
**License**: MIT

---

## 1. Overview

KiCAD-MCP-Server adalah implementasi Model Context Protocol (MCP) yang memungkinkan AI assistant untuk mengontrol KiCAD secara otomatis. Ini adalah **FITUR UTAMA EXPO** - memungkinkan user untuk mendesain PCB dengan perintah suara.

### Kapabilitas Utama
- **64 tools** dengan JSON Schema validation
- **Smart tool router** (reduce AI context 70%)
- **8 dynamic resources** untuk project state
- **~10,000+ KiCad symbols** via dynamic loading
- **JLCPCB integration** untuk parts catalog + pricing
- **Cross-platform** (Linux, Windows, macOS)
- **Real-time UI sync** via IPC API (KiCAD 9.0+)

### Kenapa Ini GAME CHANGER untuk Expo?

```
USER: "Buatkan schematic untuk LED blink dengan Arduino Nano"

JAWIR: 
1. create_project "LED_Blink"
2. add_schematic_component "MCU:Arduino_Nano" U1
3. add_schematic_component "Device:LED" D1
4. add_schematic_component "Device:R" R1 "220"
5. add_schematic_connection U1/D13 → R1/1
6. add_schematic_connection R1/2 → D1/A
7. add_schematic_connection D1/K → GND
8. export_schematic_pdf "LED_Blink.pdf"

"Schematic sudah selesai! Saya telah membuat rangkaian LED blink dengan 
resistor 220Ω sebagai current limiter."
```

---

## 2. Arsitektur Sistem

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        AI ASSISTANT (Claude/Gemini)                     │
│                                                                         │
│  "Buatkan schematic LED blink dengan ESP32"                            │
└─────────────────────────────┬───────────────────────────────────────────┘
                              │ MCP Protocol (JSON-RPC 2.0)
                              ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                    TypeScript MCP Server (Node.js)                      │
│                    src/server.ts                                        │
│                                                                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌────────────┐ │
│  │  Tool Router │  │   64 Tools   │  │  Resources   │  │   Prompts  │ │
│  │              │  │              │  │              │  │            │ │
│  │ • Discovery  │  │ • Project    │  │ • Board      │  │ • Design   │ │
│  │ • Search     │  │ • Board      │  │ • Components │  │ • Routing  │ │
│  │ • Execute    │  │ • Component  │  │ • Nets       │  │ • Review   │ │
│  └──────────────┘  │ • Routing    │  │ • DRC        │  └────────────┘ │
│                    │ • Schematic  │  └──────────────┘                  │
│                    │ • Export     │                                    │
│                    │ • JLCPCB     │                                    │
│                    └──────────────┘                                    │
└─────────────────────────────┬───────────────────────────────────────────┘
                              │ stdio (JSON)
                              ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                    Python Interface Layer                                │
│                    python/kicad_interface.py                            │
│                                                                         │
│  ┌──────────────────────────┐  ┌──────────────────────────────────────┐ │
│  │    Command Handlers      │  │      Symbol & Wire Managers          │ │
│  │                          │  │                                      │ │
│  │ • project.py             │  │ • dynamic_symbol_loader.py           │ │
│  │ • board.py               │  │   → Load 10,000+ symbols             │ │
│  │ • component.py           │  │   → S-expression parser              │ │
│  │ • schematic.py           │  │                                      │ │
│  │ • routing.py             │  │ • pin_locator.py                     │ │
│  │ • export.py              │  │   → Rotation-aware pin discovery     │ │
│  │ • jlcpcb.py              │  │                                      │ │
│  └──────────────────────────┘  │ • wire_manager.py                    │ │
│                                │   → Intelligent routing              │ │
│                                │   → Orthogonal paths                 │ │
│                                └──────────────────────────────────────┘ │
└─────────────────────────────┬───────────────────────────────────────────┘
                              │
              ┌───────────────┴───────────────┐
              ▼                               ▼
┌─────────────────────────────┐   ┌────────────────────────────────────────┐
│    KiCAD API Backends       │   │        KiCad Application               │
│                             │   │                                        │
│  ┌───────────────────────┐  │   │  ┌────────────────┐                    │
│  │ SWIG Backend          │  │   │  │ Real-time UI   │ ◄── IPC sync       │
│  │ (python/pcbnew)       │  │   │  │ Preview        │                    │
│  │                       │  │   │  └────────────────┘                    │
│  │ • Direct API calls    │  │   │                                        │
│  │ • Requires reload     │  │   │  ┌────────────────┐                    │
│  └───────────────────────┘  │   │  │ .kicad_pcb     │ ◄── File output    │
│                             │   │  │ .kicad_sch     │                    │
│  ┌───────────────────────┐  │   │  └────────────────┘                    │
│  │ IPC Backend (v9.0+)   │  │   │                                        │
│  │ (kicad-python/kipy)   │  │   │  ┌────────────────┐                    │
│  │                       │  │   │  │ Symbol Libraries│                   │
│  │ • Real-time sync      │  │   │  │ 10,000+ symbols │                   │
│  │ • No reload needed    │  │   │  └────────────────┘                    │
│  └───────────────────────┘  │   │                                        │
└─────────────────────────────┘   └────────────────────────────────────────┘
```

---

## 3. Struktur Project

```
KiCAD-MCP-Server/
├── src/                          # TypeScript MCP Server
│   ├── index.ts                  # Entry point, spawn Python
│   ├── server.ts                 # McpServer class, tool registration
│   ├── config.ts                 # Configuration loader
│   ├── logger.ts                 # Winston-style logging
│   │
│   ├── tools/                    # 64 MCP Tools
│   │   ├── index.ts              # Tool exports
│   │   ├── registry.ts           # Tool registry untuk router
│   │   ├── router.ts             # Smart tool discovery
│   │   ├── project.ts            # create_project, open_project, save_project
│   │   ├── board.ts              # set_board_size, add_board_outline
│   │   ├── component.ts          # place_component, move_component
│   │   ├── routing.ts            # route_trace, add_via
│   │   ├── schematic.ts          # add_schematic_component, add_wire
│   │   ├── design-rules.ts       # set_design_rules, run_drc
│   │   ├── export.ts             # export_gerber, export_pdf
│   │   ├── library.ts            # list_libraries, search_footprints
│   │   ├── library-symbol.ts     # Symbol library tools
│   │   ├── jlcpcb-api.ts         # JLCPCB parts integration
│   │   └── ui.ts                 # check_kicad_ui, launch_kicad_ui
│   │
│   ├── resources/                # 8 MCP Resources
│   │   ├── project.js            # kicad://project/current/info
│   │   ├── board.js              # kicad://board/preview.png
│   │   ├── component.js          # kicad://project/current/components
│   │   └── library.js            # kicad://library/...
│   │
│   ├── prompts/                  # MCP Prompts
│   │   ├── component.js          # Component placement prompts
│   │   ├── routing.js            # Routing assistance
│   │   └── design.js             # Design review prompts
│   │
│   └── utils/                    # TypeScript utilities
│
├── python/                       # Python KiCAD Interface
│   ├── kicad_interface.py        # Main interface (1979 lines)
│   │                             # - JSON command dispatcher
│   │                             # - Backend selection (IPC/SWIG)
│   │                             # - Platform detection
│   │
│   ├── commands/                 # Command handlers
│   │   ├── project.py            # Project management
│   │   ├── board.py              # Board operations
│   │   ├── component.py          # PCB component placement
│   │   ├── component_schematic.py # Schematic component placement
│   │   ├── schematic.py          # Schematic operations
│   │   ├── routing.py            # Trace routing
│   │   ├── export.py             # File export (Gerber, PDF)
│   │   ├── design_rules.py       # DRC configuration
│   │   ├── library.py            # Footprint library
│   │   ├── library_symbol.py     # Symbol library
│   │   ├── library_schematic.py  # Schematic library
│   │   ├── jlcpcb.py             # JLCPCB local search
│   │   ├── jlcpcb_parts.py       # JLCPCB API
│   │   ├── jlcsearch.py          # JLCPCB search utilities
│   │   │
│   │   │  # === DYNAMIC SYSTEM (BREAKTHROUGH) ===
│   │   ├── dynamic_symbol_loader.py  # Load ANY of 10,000+ symbols
│   │   ├── pin_locator.py            # Rotation-aware pin discovery
│   │   ├── wire_manager.py           # Intelligent wire routing
│   │   └── connection_schematic.py   # Pin-to-pin connections
│   │
│   ├── kicad_api/                # KiCAD API Abstraction
│   │   ├── __init__.py
│   │   ├── base.py               # Abstract base class
│   │   ├── factory.py            # Backend factory
│   │   ├── swig_backend.py       # pcbnew SWIG API
│   │   └── ipc_backend.py        # KiCAD 9.0 IPC API
│   │
│   ├── utils/                    # Python utilities
│   │   ├── platform_helper.py    # Cross-platform path handling
│   │   └── kicad_process.py      # KiCAD process management
│   │
│   ├── schemas/                  # Tool schemas (JSON)
│   │   └── tool_schemas.py       # 64 tool definitions
│   │
│   ├── resources/                # Resource handlers
│   │   └── resource_definitions.py
│   │
│   └── templates/                # Schematic templates
│       └── (13 static component templates)
│
├── config/                       # Configuration files
├── docs/                         # Documentation
├── tests/                        # Test suites
├── scripts/                      # Build scripts
│
├── package.json                  # NPM dependencies
├── tsconfig.json                 # TypeScript config
├── requirements.txt              # Python dependencies
├── setup-windows.ps1             # Windows auto-setup
└── electron-builder.json         # Not used (ini bukan Electron app)
```

---

## 4. MCP Protocol Implementation

### 4.1 Server Initialization

```typescript
// src/server.ts
export class KiCADMcpServer {
  private server: McpServer;
  private pythonProcess: ChildProcess | null = null;
  
  constructor(kicadScriptPath: string, logLevel: string) {
    // Initialize MCP server
    this.server = new McpServer({
      name: 'kicad-mcp-server',
      version: '1.0.0',
      description: 'MCP server for KiCAD PCB design operations'
    });
    
    // Initialize STDIO transport
    this.stdioTransport = new StdioServerTransport();
    
    // Register tools, resources, and prompts
    this.registerAll();
  }
}
```

### 4.2 Tool Registration Pattern

```typescript
// src/tools/schematic.ts
export function registerSchematicTools(server: McpServer, callKicadScript: Function) {
  
  server.tool(
    "add_schematic_component",  // Tool name
    "Add a component to the schematic. Symbol format is 'Library:SymbolName'",  // Description
    {
      // JSON Schema dengan Zod
      schematicPath: z.string().describe("Path to the schematic file"),
      symbol: z.string().describe("Symbol library:name reference (e.g., Device:R)"),
      reference: z.string().describe("Component reference (e.g., R1, U1)"),
      value: z.string().optional().describe("Component value"),
      position: z.object({
        x: z.number(),
        y: z.number()
      }).optional().describe("Position on schematic"),
    },
    async (args) => {
      // Transform parameters
      const [library, symbolName] = args.symbol.split(':');
      
      const transformed = {
        schematicPath: args.schematicPath,
        component: {
          library,
          type: symbolName,
          reference: args.reference,
          value: args.value,
          x: args.position?.x ?? 0,
          y: args.position?.y ?? 0
        }
      };
      
      // Call Python backend
      const result = await callKicadScript("add_schematic_component", transformed);
      
      return {
        content: [{
          type: "text",
          text: result.success 
            ? `Successfully added ${args.reference}` 
            : `Failed: ${result.message}`
        }]
      };
    }
  );
}
```

### 4.3 Smart Tool Router

Router pattern mengurangi AI context consumption 70%:

```typescript
// src/tools/router.ts
export function registerRouterTools(server: McpServer, callKicadScript: Function) {
  
  // 1. List semua kategori
  server.tool("list_tool_categories", {}, async () => {
    return {
      categories: [
        { name: "board", description: "Board operations", tool_count: 9 },
        { name: "component", description: "Component placement", tool_count: 10 },
        { name: "routing", description: "Routing & nets", tool_count: 8 },
        { name: "schematic", description: "Schematic design", tool_count: 9 },
        { name: "export", description: "File export", tool_count: 5 },
        { name: "drc", description: "Design rules", tool_count: 4 },
        { name: "library", description: "Library management", tool_count: 4 },
      ]
    };
  });
  
  // 2. Get tools dalam kategori
  server.tool("get_category_tools", {
    category: z.string()
  }, async ({ category }) => {
    const tools = getCategory(category);
    return { tools: tools.map(t => ({ name: t.name, description: t.description })) };
  });
  
  // 3. Search tools
  server.tool("search_tools", {
    query: z.string()
  }, async ({ query }) => {
    const results = registrySearchTools(query);
    return { tools: results };
  });
  
  // 4. Execute any tool
  server.tool("execute_tool", {
    tool_name: z.string(),
    params: z.record(z.unknown()).optional()
  }, async ({ tool_name, params }) => {
    const handler = toolHandlers.get(tool_name);
    return await handler(params || {});
  });
}
```

---

## 5. Python Interface Layer

### 5.1 Command Dispatch

```python
# python/kicad_interface.py

def process_command(command: str, params: Dict[str, Any]) -> Dict[str, Any]:
    """Route command to appropriate handler"""
    
    handlers = {
        # Project
        "create_project": project_commands.create_project,
        "open_project": project_commands.open_project,
        "save_project": project_commands.save_project,
        
        # Board
        "set_board_size": board_commands.set_board_size,
        "add_board_outline": board_commands.add_board_outline,
        
        # Schematic - CRITICAL FOR EXPO
        "create_schematic": schematic_commands.create_schematic,
        "add_schematic_component": schematic_commands.add_component,
        "add_schematic_connection": connection_commands.add_connection,
        "add_schematic_wire": wire_commands.add_wire,
        "add_schematic_net_label": schematic_commands.add_net_label,
        
        # Export
        "export_gerber": export_commands.export_gerber,
        "export_pdf": export_commands.export_pdf,
        "export_schematic_pdf": export_commands.export_schematic_pdf,
        
        # ... 50+ more handlers
    }
    
    handler = handlers.get(command)
    if handler:
        return handler(**params)
    else:
        return {"success": False, "message": f"Unknown command: {command}"}
```

### 5.2 Dynamic Symbol Loader (BREAKTHROUGH!)

```python
# python/commands/dynamic_symbol_loader.py

class DynamicSymbolLoader:
    """
    Load ANY symbol from 10,000+ KiCad libraries dynamically
    
    Workflow:
    1. Parse .kicad_sym library file (S-expression)
    2. Extract symbol definition
    3. Inject into schematic's lib_symbols section
    4. Create offscreen template instance
    5. Clone template to create actual component
    """
    
    def load_symbol_dynamically(self, sch_path: str, library: str, symbol_name: str) -> bool:
        """
        Load a symbol from KiCad libraries into schematic
        
        Args:
            sch_path: Path to .kicad_sch file
            library: Library name (e.g., "Device", "MCU_ST_STM32F1")
            symbol_name: Symbol name (e.g., "R", "STM32F103C8Tx")
        
        Returns:
            True if symbol was loaded successfully
        """
        # 1. Find library file
        lib_file = self.find_library_file(library)
        # → C:/Program Files/KiCad/9.0/share/kicad/symbols/Device.kicad_sym
        
        # 2. Parse S-expression
        lib_data = self.parse_library_file(lib_file)
        
        # 3. Extract symbol definition
        symbol_def = self.extract_symbol(lib_data, symbol_name)
        # → (symbol "R" (property "Reference" "R") (pin ...) ...)
        
        # 4. Inject into schematic
        self.inject_symbol_into_schematic(sch_path, library, symbol_def)
        
        # 5. Create offscreen template
        self.create_template_instance(sch_path, library, symbol_name)
        
        return True
    
    def find_kicad_symbol_libraries(self) -> List[Path]:
        """Find KiCad symbol library directories on all platforms"""
        paths = [
            # Linux
            Path("/usr/share/kicad/symbols"),
            # Windows
            Path("C:/Program Files/KiCad/9.0/share/kicad/symbols"),
            # macOS
            Path("/Applications/KiCad/KiCad.app/Contents/SharedSupport/symbols"),
            # User libraries
            Path.home() / ".local/share/kicad/9.0/symbols",
        ]
        return [p for p in paths if p.exists()]
```

### 5.3 Pin Locator (Rotation-Aware)

```python
# python/commands/pin_locator.py

class PinLocator:
    """
    Locate pin positions on components with rotation support
    
    KiCad menyimpan pin positions relatif ke symbol origin.
    Saat symbol dirotasi, pin positions berubah.
    Class ini menghitung absolute pin positions setelah rotasi.
    """
    
    def get_pin_position(self, component, pin_name: str) -> Tuple[float, float]:
        """
        Get absolute pin position considering component rotation
        
        Args:
            component: Component instance with x, y, rotation
            pin_name: Pin name or number (e.g., "1", "VCC", "GND")
        
        Returns:
            Tuple (x, y) of absolute pin position
        """
        # Get relative pin position from symbol definition
        rel_x, rel_y = self.get_relative_pin_position(component.symbol, pin_name)
        
        # Apply rotation transformation
        rotation = component.rotation  # 0, 90, 180, 270
        abs_x, abs_y = self.rotate_point(rel_x, rel_y, rotation)
        
        # Add component offset
        return (component.x + abs_x, component.y + abs_y)
    
    def rotate_point(self, x: float, y: float, angle: int) -> Tuple[float, float]:
        """Rotate point around origin by angle degrees"""
        if angle == 0:
            return (x, y)
        elif angle == 90:
            return (-y, x)
        elif angle == 180:
            return (-x, -y)
        elif angle == 270:
            return (y, -x)
```

### 5.4 Wire Manager (Smart Routing)

```python
# python/commands/wire_manager.py

class WireManager:
    """
    Intelligent wire routing for schematic connections
    
    Supports:
    - Direct lines
    - Orthogonal paths (horizontal-first or vertical-first)
    - Wire graph analysis for net connectivity
    """
    
    def add_connection(self, sch_path: str, 
                       source_ref: str, source_pin: str,
                       target_ref: str, target_pin: str,
                       routing: str = "orthogonal_h") -> bool:
        """
        Connect two component pins with a wire
        
        Args:
            sch_path: Path to schematic
            source_ref: Source component reference (e.g., "R1")
            source_pin: Source pin (e.g., "1")
            target_ref: Target component reference (e.g., "C1")
            target_pin: Target pin (e.g., "1")
            routing: "direct", "orthogonal_h", or "orthogonal_v"
        """
        # 1. Get pin positions
        pin_locator = PinLocator()
        source_pos = pin_locator.get_pin_position(source_ref, source_pin)
        target_pos = pin_locator.get_pin_position(target_ref, target_pin)
        
        # 2. Calculate wire path
        if routing == "direct":
            points = [source_pos, target_pos]
        elif routing == "orthogonal_h":
            # Horizontal first, then vertical
            mid_y = source_pos[1]
            points = [
                source_pos,
                (target_pos[0], mid_y),
                target_pos
            ]
        elif routing == "orthogonal_v":
            # Vertical first, then horizontal
            mid_x = source_pos[0]
            points = [
                source_pos,
                (mid_x, target_pos[1]),
                target_pos
            ]
        
        # 3. Create wire segments (S-expression injection)
        for i in range(len(points) - 1):
            self.inject_wire_segment(sch_path, points[i], points[i+1])
        
        return True
```

---

## 6. KiCAD API Backends

### 6.1 SWIG Backend (Fallback)

```python
# python/kicad_api/swig_backend.py

class SWIGBackend(KiCADBackend):
    """
    SWIG-based backend using pcbnew module
    
    Pros:
    - Works without running KiCAD
    - Full API access
    
    Cons:
    - Changes require manual reload in KiCAD UI
    - Can conflict with running KiCAD session
    """
    
    def load_board(self, path: str) -> Any:
        import pcbnew
        return pcbnew.LoadBoard(path)
    
    def save_board(self, board, path: str) -> bool:
        import pcbnew
        return pcbnew.SaveBoard(path, board)
```

### 6.2 IPC Backend (KiCAD 9.0+) - RECOMMENDED

```python
# python/kicad_api/ipc_backend.py

class IPCBackend(KiCADBackend):
    """
    IPC API backend for real-time UI synchronization
    
    Uses official kicad-python (kipy) library.
    Changes appear IMMEDIATELY in KiCAD UI!
    
    Requires:
    - KiCAD 9.0+
    - IPC server enabled: Preferences > Plugins > Enable IPC API Server
    """
    
    def connect(self, socket_path: Optional[str] = None) -> bool:
        from kipy import KiCad
        
        socket_paths = [
            'ipc:///tmp/kicad/api.sock',           # Linux
            f'ipc:///run/user/{os.getuid()}/kicad/api.sock',  # XDG
        ]
        
        for path in socket_paths:
            try:
                self._kicad = KiCad(socket_path=path)
                self._kicad.ping()  # Verify connection
                return True
            except:
                continue
        
        return False
    
    def get_board(self) -> Any:
        """Get currently open board from running KiCAD"""
        return self._kicad.get_active_board()
    
    def add_footprint(self, board, footprint, position) -> None:
        """Add footprint - appears immediately in UI!"""
        with board.create_transaction() as txn:
            board.add_footprint(footprint, position)
            txn.commit()  # Changes visible immediately
```

---

## 7. JLCPCB Integration

### 7.1 Parts Search

```python
# python/commands/jlcpcb_parts.py

class JLCPCBPartsAPI:
    """
    Search 100k+ JLCPCB parts with real-time pricing
    
    Features:
    - Basic vs Extended part identification
    - Quantity break pricing
    - Stock availability
    - Alternative suggestions
    """
    
    def search_parts(self, query: str, category: str = None) -> List[Dict]:
        """
        Search JLCPCB parts catalog
        
        Returns:
            List of parts with:
            - lcsc_part: LCSC part number
            - description: Part description
            - package: Package type (0603, SOT-23, etc)
            - price_breaks: {1: $0.10, 10: $0.08, 100: $0.05}
            - stock: Available quantity
            - basic: True if basic part (free assembly)
        """
```

### 7.2 Cost Optimization

```python
def suggest_alternatives(self, part_number: str) -> List[Dict]:
    """
    Suggest cheaper or better available alternatives
    
    Strategy:
    1. If Extended → find Basic equivalent
    2. If low stock → find in-stock alternative
    3. If expensive → find cheaper compatible part
    """
```

---

## 8. Complete Tool List (64 Tools)

### Project Management (4)
| Tool | Description |
|------|-------------|
| `create_project` | Initialize new KiCAD project |
| `open_project` | Load existing project |
| `save_project` | Save current state |
| `get_project_info` | Get metadata |

### Board Operations (9)
| Tool | Description |
|------|-------------|
| `set_board_size` | Configure PCB dimensions |
| `add_board_outline` | Create board edge |
| `add_layer` | Add custom layers |
| `set_active_layer` | Switch working layer |
| `get_layer_list` | List all layers |
| `get_board_info` | Get board properties |
| `get_board_2d_view` | Generate preview image |
| `add_mounting_hole` | Place mounting holes |
| `add_board_text` | Add text annotations |

### Component Placement (10)
| Tool | Description |
|------|-------------|
| `place_component` | Place single component |
| `move_component` | Reposition component |
| `rotate_component` | Rotate by angle |
| `delete_component` | Remove component |
| `edit_component` | Modify properties |
| `get_component_properties` | Query details |
| `get_component_list` | List all components |
| `place_component_array` | Create grids |
| `align_components` | Align multiple |
| `duplicate_component` | Copy existing |

### Routing & Nets (8)
| Tool | Description |
|------|-------------|
| `add_net` | Create electrical net |
| `route_trace` | Route copper traces |
| `add_via` | Place vias |
| `delete_trace` | Remove traces |
| `get_nets_list` | List all nets |
| `create_netclass` | Define net class |
| `add_copper_pour` | Create copper zones |
| `route_differential_pair` | Route diff signals |

### Library Management (4)
| Tool | Description |
|------|-------------|
| `list_libraries` | List footprint libs |
| `search_footprints` | Search footprints |
| `list_library_footprints` | List in library |
| `get_footprint_info` | Get details |

### JLCPCB (5)
| Tool | Description |
|------|-------------|
| `download_jlcpcb_database` | Download catalog |
| `search_jlcpcb_parts` | Search 100k+ parts |
| `get_jlcpcb_part` | Get part details |
| `get_jlcpcb_database_stats` | View stats |
| `suggest_jlcpcb_alternatives` | Find cheaper |

### Design Rules (4)
| Tool | Description |
|------|-------------|
| `set_design_rules` | Configure DRC |
| `get_design_rules` | Get current rules |
| `run_drc` | Execute DRC check |
| `get_drc_violations` | Get error report |

### Export (5)
| Tool | Description |
|------|-------------|
| `export_gerber` | Generate Gerber files |
| `export_pdf` | Export PDF docs |
| `export_svg` | Create SVG graphics |
| `export_3d` | Generate 3D models |
| `export_bom` | Produce BOM |

### Schematic Design (9) ⭐ CRITICAL FOR EXPO
| Tool | Description |
|------|-------------|
| `create_schematic` | Initialize schematic |
| `load_schematic` | Open existing |
| `add_schematic_component` | Place symbols (10,000+ available) |
| `list_schematic_libraries` | List symbol libs |
| `export_schematic_pdf` | Export PDF |
| `add_schematic_wire` | Create wires |
| `add_schematic_connection` | Auto-connect pins |
| `add_schematic_net_label` | Add net labels |
| `connect_to_net` | Connect to named net |

### UI Management (2)
| Tool | Description |
|------|-------------|
| `check_kicad_ui` | Check if KiCAD running |
| `launch_kicad_ui` | Launch KiCAD |

### Router Tools (4)
| Tool | Description |
|------|-------------|
| `list_tool_categories` | Browse categories |
| `get_category_tools` | View tools in category |
| `search_tools` | Find by keyword |
| `execute_tool` | Run any tool |

---

## 9. Demo Script untuk Expo

### Skenario: "Buatkan rangkaian sensor suhu dengan ESP32"

```
USER: "Jawir, buatkan schematic sensor suhu dengan ESP32 dan LM35"

JAWIR: 
1. create_project "Temperature_Sensor"
2. create_schematic "Temperature_Sensor"
3. add_schematic_component symbol="MCU_Espressif:ESP32-WROOM-32D" ref="U1"
4. add_schematic_component symbol="Sensor_Temperature:LM35-LP" ref="U2"
5. add_schematic_component symbol="Device:C" ref="C1" value="100nF"
6. add_schematic_component symbol="Device:C" ref="C2" value="10uF"
7. add_schematic_connection U1/IO34 → U2/Vout
8. connect_to_net U1/VCC → VCC
9. connect_to_net U2/VCC → VCC
10. connect_to_net U1/GND → GND
11. connect_to_net U2/GND → GND
12. add_schematic_net_label "TEMP_SENSE" position=[100, 50]
13. export_schematic_pdf "Temperature_Sensor.pdf"

"Schematic sensor suhu selesai! Saya menggunakan ESP32-WROOM-32D 
dengan LM35 sebagai sensor analog. Output LM35 dihubungkan ke GPIO34 
(ADC) pada ESP32. Decoupling capacitors 100nF dan 10uF ditambahkan 
untuk stabilitas power supply."
```

---

## 10. Integrasi ke Jawir OS

### 10.1 Electron IPC Bridge

```typescript
// electron/main/kicad-bridge.ts

import { spawn, ChildProcess } from 'child_process';
import { ipcMain } from 'electron';

let mcpServer: ChildProcess | null = null;

export function initKiCADMCP() {
  // Spawn KiCAD MCP Server
  mcpServer = spawn('node', [
    'd:/expo/repos/KiCAD-MCP-Server/dist/index.js'
  ], {
    env: {
      ...process.env,
      PYTHONPATH: 'C:\\Program Files\\KiCad\\9.0\\lib\\python3\\dist-packages'
    }
  });
  
  // IPC Handlers
  ipcMain.handle('kicad:tool', async (_, toolName, params) => {
    return await callMCPTool(toolName, params);
  });
  
  ipcMain.handle('kicad:resource', async (_, resourceUri) => {
    return await getMCPResource(resourceUri);
  });
}

async function callMCPTool(name: string, params: any) {
  // Send JSON-RPC request to MCP server
  const request = {
    jsonrpc: "2.0",
    id: Date.now(),
    method: "tools/call",
    params: {
      name,
      arguments: params
    }
  };
  
  mcpServer.stdin.write(JSON.stringify(request) + '\n');
  
  // Wait for response
  return new Promise((resolve) => {
    mcpServer.stdout.once('data', (data) => {
      resolve(JSON.parse(data.toString()));
    });
  });
}
```

### 10.2 React Hook

```typescript
// src/hooks/useKiCAD.ts

export function useKiCAD() {
  const createSchematic = async (projectName: string) => {
    await window.ipcRenderer.invoke('kicad:tool', 'create_project', { 
      name: projectName 
    });
    return await window.ipcRenderer.invoke('kicad:tool', 'create_schematic', { 
      name: projectName 
    });
  };
  
  const addComponent = async (schematicPath: string, config: {
    symbol: string;
    reference: string;
    value?: string;
    position?: { x: number; y: number };
  }) => {
    return await window.ipcRenderer.invoke('kicad:tool', 'add_schematic_component', {
      schematicPath,
      ...config
    });
  };
  
  const connectPins = async (
    schematicPath: string,
    source: { ref: string; pin: string },
    target: { ref: string; pin: string }
  ) => {
    return await window.ipcRenderer.invoke('kicad:tool', 'add_schematic_connection', {
      schematicPath,
      sourceRef: source.ref,
      sourcePin: source.pin,
      targetRef: target.ref,
      targetPin: target.pin
    });
  };
  
  return {
    createSchematic,
    addComponent,
    connectPins,
    // ... more methods
  };
}
```

---

## 11. Prerequisites untuk Jawir OS

### 11.1 Software Requirements

1. **KiCAD 9.0+**
   - Download: https://www.kicad.org/download/
   - Enable IPC API: Preferences > Plugins > Enable IPC API Server

2. **Python Dependencies**
   ```bash
   cd d:\expo\repos\KiCAD-MCP-Server
   pip install -r requirements.txt
   ```
   
   - kicad-python (kipy) >= 0.5.0
   - kicad-skip >= 0.1.0
   - Pillow >= 9.0.0
   - sexpdata (untuk S-expression parsing)

3. **Node.js Dependencies**
   ```bash
   npm install
   npm run build
   ```

### 11.2 Environment Variables

```env
PYTHONPATH=C:\Program Files\KiCad\9.0\lib\python3\dist-packages
KICAD_BACKEND=auto  # auto, ipc, or swig
KICAD_AUTO_LAUNCH=false
LOG_LEVEL=info
```

---

## 12. Kesimpulan

### Kelebihan
- ✅ 64 tools lengkap untuk PCB design automation
- ✅ Dynamic symbol loading (10,000+ symbols)
- ✅ Intelligent wiring dengan rotation awareness
- ✅ Real-time UI sync via IPC (KiCAD 9.0+)
- ✅ JLCPCB integration untuk parts + pricing
- ✅ Cross-platform support

### Yang Perlu Diperhatikan
- ⚠️ Butuh KiCAD 9.0+ untuk IPC backend
- ⚠️ Windows setup perlu PYTHONPATH configuration
- ⚠️ Python dependencies cukup banyak
- ⚠️ Schematic tools masih alpha (v2.1.0-alpha)

### Estimasi Effort untuk Jawir
- MCP server integration: ~4-6 jam
- Electron IPC bridge: ~2-3 jam
- React hooks & UI: ~4-6 jam
- Testing & debugging: ~4-6 jam
- **Total: 2-3 hari**

### Priority: ⭐⭐⭐⭐⭐ CRITICAL
Ini adalah FITUR UTAMA EXPO. Harus bekerja dengan sempurna.

---

*Analisis dibuat: 31 Januari 2026*
