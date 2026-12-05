import level1 from '../assets/slothy/slothy-level-1.svg'
import level2 from '../assets/slothy/slothy-level-2.svg'
import level3 from '../assets/slothy/slothy-level-3.svg'
import level4 from '../assets/slothy/slothy-level-4.svg'
import level5 from '../assets/slothy/slothy-level-5.svg'

export const SLOTHY_LEVELS = [
  { level: 1, name: 'Handy-Buckel', src: level1 },
  { level: 2, name: 'Verspannt', src: level2 },
  { level: 3, name: 'Wird wach', src: level3 },
  { level: 4, name: 'Fit', src: level4 },
  { level: 5, name: 'Superstar', src: level5 },
] as const

type Props = { level: number; size?: number; animated?: boolean; className?: string }

export default function Slothy({ level, size = 200, animated = true, className = '' }: Props) {
  const entry = SLOTHY_LEVELS[Math.min(5, Math.max(1, Math.round(level))) - 1]
  return (
    <img
      src={entry.src}
      alt={`Slothy Level ${entry.level}: ${entry.name}`}
      width={size}
      height={size * 1.1}
      className={`select-none ${animated ? 'animate-bob' : ''} ${className}`}
      draggable={false}
    />
  )
}
