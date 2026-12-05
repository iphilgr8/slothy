import { useMemo } from 'react'
import { motion } from 'motion/react'

const COLORS = ['#F06A4A', '#F2B544', '#2F6B4F', '#6E8FB8', '#A47E5C']

/** Konfetti, das von oben herabwirbelt */
export default function Confetti({ count = 40 }: { count?: number }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        drift: (Math.random() - 0.5) * 160,
        delay: Math.random() * 0.5,
        dur: 2.2 + Math.random() * 1.6,
        rot: (Math.random() - 0.5) * 900,
        w: 7 + Math.random() * 6,
        round: Math.random() > 0.6,
        color: COLORS[i % COLORS.length],
      })),
    [count],
  )
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          className="absolute top-0 block"
          style={{ left: `${p.x}%`, width: p.w, height: p.round ? p.w : p.w * 0.5, background: p.color, borderRadius: p.round ? 99 : 2 }}
          initial={{ y: -30, x: 0, rotate: 0, opacity: 1 }}
          animate={{ y: '105vh', x: p.drift, rotate: p.rot, opacity: [1, 1, 0.9, 0] }}
          transition={{ duration: p.dur, delay: p.delay, ease: [0.25, 0.6, 0.4, 1] }}
        />
      ))}
    </div>
  )
}
