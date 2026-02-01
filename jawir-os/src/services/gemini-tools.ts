// Gemini Function Calling Tools Definition
// These are the tools that Gemini can call to perform actions

import { FunctionDeclarationSchemaType } from '@google/generative-ai'

interface ToolDefinition {
  name: string
  description: string
  parameters: {
    type: FunctionDeclarationSchemaType
    properties: Record<string, {
      type: FunctionDeclarationSchemaType
      description: string
      enum?: string[]
    }>
    required: string[]
  }
}

export const GEMINI_TOOLS: Record<string, ToolDefinition> = {
  // ============================================
  // KICAD TOOLS
  // ============================================
  create_schematic: {
    name: 'create_schematic',
    description: 'Membuat skematik rangkaian elektronika menggunakan KiCad. Tersedia template: powerbank (modul charging TP4056), amplifier (PAM8403 5V stereo), dan led_indicator (rangkaian LED sederhana).',
    parameters: {
      type: FunctionDeclarationSchemaType.OBJECT,
      properties: {
        template: {
          type: FunctionDeclarationSchemaType.STRING,
          description: 'Jenis template skematik yang akan dibuat',
          enum: ['powerbank', 'amplifier', 'led_indicator'],
        },
        project_name: {
          type: FunctionDeclarationSchemaType.STRING,
          description: 'Nama project untuk skematik (opsional, akan di-generate otomatis jika kosong)',
        },
      },
      required: ['template'],
    },
  },
  
  open_kicad_project: {
    name: 'open_kicad_project',
    description: 'Membuka project KiCad yang sudah ada di aplikasi KiCad',
    parameters: {
      type: FunctionDeclarationSchemaType.OBJECT,
      properties: {
        project_path: {
          type: FunctionDeclarationSchemaType.STRING,
          description: 'Path lengkap ke file project KiCad (.kicad_sch atau .kicad_pro)',
        },
      },
      required: ['project_path'],
    },
  },
  
  // ============================================
  // IOT TOOLS
  // ============================================
  get_iot_status: {
    name: 'get_iot_status',
    description: 'Mendapatkan status perangkat IoT (fire detection atau dimmer kipas)',
    parameters: {
      type: FunctionDeclarationSchemaType.OBJECT,
      properties: {
        device: {
          type: FunctionDeclarationSchemaType.STRING,
          description: 'Perangkat yang ingin dicek statusnya',
          enum: ['fire_detection', 'fan_dimmer', 'all'],
        },
      },
      required: ['device'],
    },
  },
  
  control_buzzer: {
    name: 'control_buzzer',
    description: 'Mengontrol buzzer/alarm pada sensor fire detection',
    parameters: {
      type: FunctionDeclarationSchemaType.OBJECT,
      properties: {
        action: {
          type: FunctionDeclarationSchemaType.STRING,
          description: 'Aksi yang dilakukan pada buzzer',
          enum: ['on', 'off'],
        },
      },
      required: ['action'],
    },
  },
  
  set_fan_speed: {
    name: 'set_fan_speed',
    description: 'Mengatur kecepatan kipas pada dimmer fan',
    parameters: {
      type: FunctionDeclarationSchemaType.OBJECT,
      properties: {
        speed: {
          type: FunctionDeclarationSchemaType.NUMBER,
          description: 'Kecepatan kipas dalam persen (0-100). 0 = mati, 100 = maksimal',
        },
      },
      required: ['speed'],
    },
  },
  
  // ============================================
  // WHATSAPP TOOLS
  // ============================================
  send_whatsapp: {
    name: 'send_whatsapp',
    description: 'Mengirim pesan WhatsApp ke kontak. Memerlukan konfirmasi sebelum mengirim.',
    parameters: {
      type: FunctionDeclarationSchemaType.OBJECT,
      properties: {
        contact_name: {
          type: FunctionDeclarationSchemaType.STRING,
          description: 'Nama kontak penerima pesan',
        },
        message: {
          type: FunctionDeclarationSchemaType.STRING,
          description: 'Isi pesan yang akan dikirim',
        },
      },
      required: ['contact_name', 'message'],
    },
  },
  
  // ============================================
  // COMPUTER CONTROL TOOLS
  // ============================================
  open_application: {
    name: 'open_application',
    description: 'Membuka aplikasi di komputer',
    parameters: {
      type: FunctionDeclarationSchemaType.OBJECT,
      properties: {
        app_name: {
          type: FunctionDeclarationSchemaType.STRING,
          description: 'Nama aplikasi yang akan dibuka',
          enum: ['kicad', 'browser', 'chrome', 'vscode', 'explorer', 'notepad', 'terminal'],
        },
      },
      required: ['app_name'],
    },
  },
  
  open_folder: {
    name: 'open_folder',
    description: 'Membuka folder di File Explorer',
    parameters: {
      type: FunctionDeclarationSchemaType.OBJECT,
      properties: {
        folder_path: {
          type: FunctionDeclarationSchemaType.STRING,
          description: 'Path folder yang akan dibuka (bisa relatif seperti "project" atau absolut)',
        },
      },
      required: ['folder_path'],
    },
  },
  
  find_file: {
    name: 'find_file',
    description: 'Mencari file di komputer berdasarkan nama atau keyword',
    parameters: {
      type: FunctionDeclarationSchemaType.OBJECT,
      properties: {
        query: {
          type: FunctionDeclarationSchemaType.STRING,
          description: 'Kata kunci pencarian file (nama file atau sebagian nama)',
        },
        location: {
          type: FunctionDeclarationSchemaType.STRING,
          description: 'Lokasi pencarian (opsional, default: D:\\expo)',
        },
        file_type: {
          type: FunctionDeclarationSchemaType.STRING,
          description: 'Filter jenis file (opsional)',
          enum: ['all', 'documents', 'images', 'code', 'kicad'],
        },
      },
      required: ['query'],
    },
  },
  
  open_url: {
    name: 'open_url',
    description: 'Membuka URL di browser default',
    parameters: {
      type: FunctionDeclarationSchemaType.OBJECT,
      properties: {
        url: {
          type: FunctionDeclarationSchemaType.STRING,
          description: 'URL yang akan dibuka',
        },
      },
      required: ['url'],
    },
  },
  
  // ============================================
  // WEB RESEARCH TOOLS
  // ============================================
  web_search: {
    name: 'web_search',
    description: 'Melakukan pencarian web dan mengambil informasi dari internet',
    parameters: {
      type: FunctionDeclarationSchemaType.OBJECT,
      properties: {
        query: {
          type: FunctionDeclarationSchemaType.STRING,
          description: 'Query pencarian',
        },
        num_results: {
          type: FunctionDeclarationSchemaType.NUMBER,
          description: 'Jumlah hasil yang diinginkan (default: 5)',
        },
      },
      required: ['query'],
    },
  },
  
  browse_url: {
    name: 'browse_url',
    description: 'Mengunjungi URL dan mengekstrak konten utama dari halaman web',
    parameters: {
      type: FunctionDeclarationSchemaType.OBJECT,
      properties: {
        url: {
          type: FunctionDeclarationSchemaType.STRING,
          description: 'URL halaman yang akan dikunjungi',
        },
        extract_type: {
          type: FunctionDeclarationSchemaType.STRING,
          description: 'Jenis konten yang diekstrak',
          enum: ['text', 'summary', 'full'],
        },
      },
      required: ['url'],
    },
  },
  
  // ============================================
  // GOOGLE WORKSPACE TOOLS
  // ============================================
  gmail_read: {
    name: 'gmail_read',
    description: 'Membaca email dari Gmail',
    parameters: {
      type: FunctionDeclarationSchemaType.OBJECT,
      properties: {
        filter: {
          type: FunctionDeclarationSchemaType.STRING,
          description: 'Filter email',
          enum: ['unread', 'recent', 'important', 'all'],
        },
        count: {
          type: FunctionDeclarationSchemaType.NUMBER,
          description: 'Jumlah email yang ditampilkan (default: 5)',
        },
      },
      required: ['filter'],
    },
  },
  
  drive_list: {
    name: 'drive_list',
    description: 'Menampilkan file dari Google Drive',
    parameters: {
      type: FunctionDeclarationSchemaType.OBJECT,
      properties: {
        folder: {
          type: FunctionDeclarationSchemaType.STRING,
          description: 'Nama folder atau path (default: root)',
        },
        file_type: {
          type: FunctionDeclarationSchemaType.STRING,
          description: 'Filter jenis file',
          enum: ['all', 'documents', 'spreadsheets', 'presentations', 'images'],
        },
      },
      required: [],
    },
  },
  
  calendar_events: {
    name: 'calendar_events',
    description: 'Mendapatkan jadwal dari Google Calendar',
    parameters: {
      type: FunctionDeclarationSchemaType.OBJECT,
      properties: {
        range: {
          type: FunctionDeclarationSchemaType.STRING,
          description: 'Rentang waktu',
          enum: ['today', 'tomorrow', 'this_week', 'next_week'],
        },
      },
      required: ['range'],
    },
  },
}
