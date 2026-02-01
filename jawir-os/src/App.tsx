import { useEffect } from 'react'
import { Header, Sidebar, Workspace } from '@components/layout'
import { ListeningOverlay, SettingsModal } from '@components/modals'
import { useVoiceController } from '@hooks/useVoiceController'
import { useSettingsStore } from '@stores/settingsStore'
import { connectMqtt } from '@services/mqtt'
import { initGemini } from '@services/gemini'

function App() {
  const { geminiApiKey, mqttBrokerUrl, isSettingsOpen, closeSettings } = useSettingsStore()
  
  // Initialize voice controller (handles PTT Space key)
  useVoiceController()
  
  // Initialize services on mount
  useEffect(() => {
    // Initialize Gemini if API key exists
    if (geminiApiKey) {
      initGemini(geminiApiKey)
    }
    
    // Connect to MQTT broker
    connectMqtt(mqttBrokerUrl).catch(console.error)
  }, [geminiApiKey, mqttBrokerUrl])
  
  return (
    <div className="h-screen w-screen bg-coffee-dark flex flex-col overflow-hidden">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <Workspace />
      </div>
      
      {/* Voice listening overlay */}
      <ListeningOverlay />
      
      {/* Settings modal */}
      <SettingsModal isOpen={isSettingsOpen} onClose={closeSettings} />
    </div>
  )
}

export default App
