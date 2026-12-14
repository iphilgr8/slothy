import { useEffect } from 'react'
import { useSettingsStore, type Theme } from '../store/settings'

const media = () => window.matchMedia('(prefers-color-scheme: dark)')

/** Setzt Hell/Dunkel an <html> und färbt die Statusleiste passend */
export function applyTheme(theme: Theme) {
  const dark = theme === 'dark' || (theme === 'auto' && media().matches)
  document.documentElement.classList.toggle('dark', dark)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#1C1712' : '#2F6B4F')
}

/** Hält die Darstellung aktuell – auch wenn das Handy abends selbst auf dunkel umschaltet */
export function useTheme() {
  const theme = useSettingsStore((s) => s.theme)
  useEffect(() => {
    applyTheme(theme)
    if (theme !== 'auto') return
    const m = media()
    const onChange = () => applyTheme('auto')
    m.addEventListener('change', onChange)
    return () => m.removeEventListener('change', onChange)
  }, [theme])
}
