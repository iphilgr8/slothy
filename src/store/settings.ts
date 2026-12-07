import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type SettingsState = {
  /** eigener Gemini-API-Schlüssel – bleibt nur in diesem Browser, wird nicht mitgesichert */
  geminiKey: string
  setGeminiKey: (key: string) => void
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      geminiKey: '',
      setGeminiKey: (geminiKey) => set({ geminiKey: geminiKey.trim() }),
    }),
    { name: 'slothy-settings', version: 1 },
  ),
)
