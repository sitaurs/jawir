import { StatusBadge } from './StatusBadge'
import { useSettingsStore } from '@stores/settingsStore'

export function Header() {
  const openSettings = useSettingsStore((state) => state.openSettings)
  
  return (
    <header className="h-header bg-coffee-dark border-b border-coffee-medium relative flex-shrink-0">
      {/* Batik Trim - Animated gradient pattern at top */}
      <div className="batik-trim absolute top-0 left-0 right-0" />
      
      <div className="flex items-center justify-between h-full px-6">
        {/* Logo Section */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <span className="material-symbols-outlined text-primary text-2xl">spa</span>
          </div>
          <div>
            <h1 className="text-xl font-bold text-cream tracking-tight">Jawir OS</h1>
            <p className="text-xs text-cream-muted -mt-0.5">AI Assistant</p>
          </div>
        </div>
        
        {/* Status Badge - Center */}
        <div className="absolute left-1/2 -translate-x-1/2">
          <StatusBadge />
        </div>
        
        {/* Actions - Right */}
        <div className="flex items-center gap-2">
          {/* History Button */}
          <button 
            className="btn-ghost p-2.5 rounded-xl hover:bg-coffee-light transition-colors"
            title="Riwayat Chat"
          >
            <span className="material-symbols-outlined text-cream-muted text-xl">history</span>
          </button>
          
          {/* Settings Button */}
          <button 
            onClick={openSettings}
            className="btn-ghost p-2.5 rounded-xl hover:bg-coffee-light transition-colors"
            title="Pengaturan"
          >
            <span className="material-symbols-outlined text-cream-muted text-xl">settings</span>
          </button>
          
          {/* User Avatar */}
          <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center ml-2 cursor-pointer hover:ring-2 hover:ring-primary/50 transition-all">
            <span className="text-coffee-dark font-bold text-sm">J</span>
          </div>
        </div>
      </div>
    </header>
  )
}
