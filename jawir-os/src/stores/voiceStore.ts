import { create } from 'zustand'

export type VoiceStatus = 'standby' | 'listening' | 'transcribing' | 'processing' | 'responding'

interface VoiceState {
  status: VoiceStatus
  transcript: string
  audioLevel: number  // 0-100 for visualizer
  isWakeWordActive: boolean
  
  // Actions
  setStatus: (status: VoiceStatus) => void
  setTranscript: (text: string) => void
  setAudioLevel: (level: number) => void
  setWakeWordActive: (active: boolean) => void
  startListening: () => void
  stopListening: () => void
  reset: () => void
}

export const useVoiceStore = create<VoiceState>((set) => ({
  status: 'standby',
  transcript: '',
  audioLevel: 0,
  isWakeWordActive: true,
  
  setStatus: (status) => set({ status }),
  
  setTranscript: (transcript) => set({ transcript }),
  
  setAudioLevel: (audioLevel) => set({ audioLevel: Math.min(100, Math.max(0, audioLevel)) }),
  
  setWakeWordActive: (isWakeWordActive) => set({ isWakeWordActive }),
  
  startListening: () => set({ 
    status: 'listening', 
    transcript: '',
    audioLevel: 0 
  }),
  
  stopListening: () => set({ 
    status: 'transcribing',
    audioLevel: 0 
  }),
  
  reset: () => set({
    status: 'standby',
    transcript: '',
    audioLevel: 0,
  }),
}))
