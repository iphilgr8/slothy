import { useEffect, useState } from 'react'
import level1 from '../assets/slothy/slothy-level-1.svg?raw'
import level2 from '../assets/slothy/slothy-level-2.svg?raw'
import level3 from '../assets/slothy/slothy-level-3.svg?raw'
import level4 from '../assets/slothy/slothy-level-4.svg?raw'
import level5 from '../assets/slothy/slothy-level-5.svg?raw'

export const SLOTHY_LEVELS = [
  { level: 1, name: 'Handy-Buckel', svg: level1 },
  { level: 2, name: 'Verspannt', svg: level2 },
  { level: 3, name: 'Wird wach', svg: level3 },
  { level: 4, name: 'Fit', svg: level4 },
  { level: 5, name: 'Superstar', svg: level5 },
] as const

/**
 * normal = wie das Level aussieht · happy = lächelt (auch in Level 1–2, ohne Stress-Blitze) ·
 * cheer = jubelt: hüpft, winkt mit den Armen, wackelt mit dem Kopf
 */
export type SlothyMood = 'normal' | 'happy' | 'cheer'

type Props = { level: number; size?: number; animated?: boolean; mood?: SlothyMood; className?: string }

/**
 * Slothy als eingebettetes SVG: so lassen sich Augen, Kopf, Arme und Körper einzeln
 * animieren (Klassen sl-… in den SVG-Dateien, Bewegungen in index.css).
 */
export default function Slothy({ level, size = 200, animated = true, mood = 'normal', className = '' }: Props) {
  const entry = SLOTHY_LEVELS[Math.min(5, Math.max(1, Math.round(level))) - 1]
  // Jubeln dauert kurz, danach bleibt Slothy fröhlich und bewegt sich ruhig weiter
  const [cheering, setCheering] = useState(mood === 'cheer')
  useEffect(() => {
    if (mood !== 'cheer') return setCheering(false)
    setCheering(true)
    const t = setTimeout(() => setCheering(false), 1700)
    return () => clearTimeout(t)
  }, [mood])
  const moodClass = mood === 'normal' ? '' : cheering ? 'happy cheer' : 'happy'
  return (
    <span
      role="img"
      aria-label={`Slothy Level ${entry.level}: ${entry.name}`}
      className={`slothy inline-block select-none ${animated ? 'alive animate-bob' : ''} ${moodClass} ${className}`}
      style={{ width: size, height: size * 1.1 }}
      dangerouslySetInnerHTML={{ __html: entry.svg }}
    />
  )
}
