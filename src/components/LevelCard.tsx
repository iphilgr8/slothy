import { motion } from 'motion/react'
import { SLOTHY_LEVELS } from './Slothy'

type Props = { level: number; inLevel: number; points: number }

/** Level-Name, Punkte-Balken und wie viel bis zum nächsten Level fehlt */
export default function LevelCard({ level, inLevel, points }: Props) {
  const max = level >= 5
  return (
    <div className="rounded-3xl bg-white p-5 shadow-soft">
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <p className="font-extrabold text-ink">
          Level {level}: <span className="text-forest">{SLOTHY_LEVELS[level - 1].name}</span>
        </p>
        <p className="text-sm font-bold text-bark tabular-nums">{points}/100</p>
      </div>
      <div className="flex gap-1.5">
        {SLOTHY_LEVELS.map((l) => {
          const fill = l.level < level ? 100 : l.level === level ? (max ? 100 : inLevel * 5) : 0
          return (
            <div key={l.level} className="h-3 flex-1 overflow-hidden rounded-full bg-sand">
              <motion.div
                className="h-full rounded-full bg-forest"
                initial={{ width: 0 }}
                animate={{ width: `${fill}%` }}
                transition={{ duration: 0.9, delay: 0.15 + l.level * 0.08, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          )
        })}
      </div>
      <p className="mt-2 text-xs text-bark">
        {max ? 'Höchstes Level – Slothy ist ein Superstar!' : `Noch ${20 - inLevel} Punkte bis „${SLOTHY_LEVELS[level].name}“ · +8 pro Training`}
      </p>
    </div>
  )
}
