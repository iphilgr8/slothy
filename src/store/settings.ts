import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Theme = 'auto' | 'light' | 'dark'

type SettingsState = {
  /** eigener Gemini-API-Schlüssel – bleibt nur in diesem Browser, wird nicht mitgesichert */
  geminiKey: string
  setGeminiKey: (key: string) => void
  /** Sprachansage im Training (Übungsname, Pause, Seitenwechsel) */
  voice: boolean
  setVoice: (on: boolean) => void
  /** Hell, Dunkel oder wie das Handy eingestellt ist */
  theme: Theme
  setTheme: (theme: Theme) => void
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      geminiKey: '',
      setGeminiKey: (geminiKey) => set({ geminiKey: geminiKey.trim() }),
      voice: true,
      setVoice: (voice) => set({ voice }),
      theme: 'auto',
      setTheme: (theme) => set({ theme }),
    }),
    { name: 'slothy-settings', version: 1 },
  ),
)
