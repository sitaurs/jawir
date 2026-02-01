// Settings Modal Component
// Allows user to configure API keys and preferences

import { useState, useEffect } from 'react'
import { useSettingsStore } from '@stores/settingsStore'
import { validateGeminiKey } from '@services/gemini'
import { validateDeepgramKey } from '@services/deepgram'

interface SettingsModalProps {
  isOpen: boolean
  onClose: () => void
}

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const settings = useSettingsStore()
  
  const [geminiKey, setGeminiKey] = useState(settings.geminiApiKey || '')
  const [deepgramKey, setDeepgramKey] = useState(settings.deepgramApiKey || '')
  const [voiceEnabled, setVoiceEnabled] = useState(settings.voiceEnabled)
  const [mqttUrl, setMqttUrl] = useState(settings.mqttBrokerUrl || '')
  
  const [geminiValid, setGeminiValid] = useState<boolean | null>(null)
  const [deepgramValid, setDeepgramValid] = useState<boolean | null>(null)
  const [isValidating, setIsValidating] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  
  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setGeminiKey(settings.geminiApiKey || '')
      setDeepgramKey(settings.deepgramApiKey || '')
      setVoiceEnabled(settings.voiceEnabled)
      setMqttUrl(settings.mqttBrokerUrl || '')
      setGeminiValid(null)
      setDeepgramValid(null)
    }
  }, [isOpen, settings])
  
  // Validate API keys
  const handleValidate = async () => {
    setIsValidating(true)
    
    try {
      const [geminiResult, deepgramResult] = await Promise.all([
        geminiKey ? validateGeminiKey(geminiKey) : Promise.resolve(false),
        deepgramKey ? validateDeepgramKey(deepgramKey) : Promise.resolve(false),
      ])
      
      setGeminiValid(geminiResult)
      setDeepgramValid(deepgramResult)
    } catch (error) {
      console.error('Validation error:', error)
    } finally {
      setIsValidating(false)
    }
  }
  
  // Save settings
  const handleSave = async () => {
    setIsSaving(true)
    
    try {
      settings.setGeminiApiKey(geminiKey)
      settings.setDeepgramApiKey(deepgramKey)
      settings.setVoiceEnabled(voiceEnabled)
      settings.setMqttBrokerUrl(mqttUrl)
      
      onClose()
    } finally {
      setIsSaving(false)
    }
  }
  
  if (!isOpen) return null
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-coffee-dark border border-coffee-light/20 rounded-2xl w-full max-w-lg shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-coffee-light/10">
          <h2 className="text-lg font-semibold text-cream">⚙️ Pengaturan</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg 
                       hover:bg-coffee-light/10 text-cream/60 hover:text-cream transition-colors"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        
        {/* Content */}
        <div className="p-4 space-y-6 max-h-[60vh] overflow-y-auto">
          {/* Gemini API Key */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-cream/80 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-lg">smart_toy</span>
              Gemini API Key
            </label>
            <div className="flex gap-2">
              <input
                type="password"
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
                placeholder="AIzaSy..."
                className="flex-1 px-3 py-2 bg-coffee-light/10 border border-coffee-light/20 
                           rounded-lg text-cream placeholder-cream/30 focus:outline-none 
                           focus:border-primary/50 text-sm"
              />
              {geminiValid !== null && (
                <span className={`flex items-center ${geminiValid ? 'text-green-500' : 'text-red-500'}`}>
                  <span className="material-symbols-outlined">
                    {geminiValid ? 'check_circle' : 'error'}
                  </span>
                </span>
              )}
            </div>
            <p className="text-xs text-cream/40">
              Dapatkan di{' '}
              <a 
                href="https://aistudio.google.com/apikey" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                Google AI Studio
              </a>
            </p>
          </div>
          
          {/* Deepgram API Key */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-cream/80 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-lg">mic</span>
              Deepgram API Key
            </label>
            <div className="flex gap-2">
              <input
                type="password"
                value={deepgramKey}
                onChange={(e) => setDeepgramKey(e.target.value)}
                placeholder="xxxxxxxx..."
                className="flex-1 px-3 py-2 bg-coffee-light/10 border border-coffee-light/20 
                           rounded-lg text-cream placeholder-cream/30 focus:outline-none 
                           focus:border-primary/50 text-sm"
              />
              {deepgramValid !== null && (
                <span className={`flex items-center ${deepgramValid ? 'text-green-500' : 'text-red-500'}`}>
                  <span className="material-symbols-outlined">
                    {deepgramValid ? 'check_circle' : 'error'}
                  </span>
                </span>
              )}
            </div>
            <p className="text-xs text-cream/40">
              Dapatkan di{' '}
              <a 
                href="https://console.deepgram.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                Deepgram Console
              </a>
            </p>
          </div>
          
          {/* MQTT Broker */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-cream/80 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-lg">hub</span>
              MQTT Broker URL
            </label>
            <input
              type="text"
              value={mqttUrl}
              onChange={(e) => setMqttUrl(e.target.value)}
              placeholder="wss://broker.hivemq.com:8884/mqtt"
              className="w-full px-3 py-2 bg-coffee-light/10 border border-coffee-light/20 
                         rounded-lg text-cream placeholder-cream/30 focus:outline-none 
                         focus:border-primary/50 text-sm"
            />
            <p className="text-xs text-cream/40">
              Kosongkan untuk menggunakan broker default
            </p>
          </div>
          
          {/* Voice Toggle */}
          <div className="flex items-center justify-between py-2">
            <label className="text-sm font-medium text-cream/80 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-lg">volume_up</span>
              Respons Suara (TTS)
            </label>
            <button
              onClick={() => setVoiceEnabled(!voiceEnabled)}
              className={`relative w-12 h-6 rounded-full transition-colors ${
                voiceEnabled ? 'bg-primary' : 'bg-coffee-light/20'
              }`}
            >
              <span
                className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                  voiceEnabled ? 'translate-x-6' : ''
                }`}
              />
            </button>
          </div>
        </div>
        
        {/* Footer */}
        <div className="flex items-center justify-between p-4 border-t border-coffee-light/10">
          <button
            onClick={handleValidate}
            disabled={isValidating}
            className="px-4 py-2 text-sm text-cream/60 hover:text-cream 
                       hover:bg-coffee-light/10 rounded-lg transition-colors
                       disabled:opacity-50"
          >
            {isValidating ? 'Validating...' : 'Validate Keys'}
          </button>
          
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm text-cream/60 hover:text-cream 
                         hover:bg-coffee-light/10 rounded-lg transition-colors"
            >
              Batal
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="px-4 py-2 text-sm bg-primary text-coffee-dark font-medium 
                         rounded-lg hover:bg-primary/90 transition-colors
                         disabled:opacity-50"
            >
              {isSaving ? 'Menyimpan...' : 'Simpan'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
