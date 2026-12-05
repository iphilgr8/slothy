import { useRef, useState, type ReactNode } from 'react'
import { TrashIcon } from '../icons'

type Props = { onDelete: () => void; children: ReactNode }

const THRESHOLD = 90

/** Nach links wischen zum Löschen. Dahinter erscheint ein roter Bereich mit Mülleimer. */
export default function SwipeToDelete({ onDelete, children }: Props) {
  const [dx, setDx] = useState(0)
  const [leaving, setLeaving] = useState(false)
  const [dragging, setDragging] = useState(false)
  const start = useRef<{ x: number; y: number } | null>(null)
  const swiping = useRef(false)

  const end = () => {
    if (dx < -THRESHOLD) {
      setLeaving(true)
      setDx(-500)
      setTimeout(onDelete, 180)
    } else setDx(0)
    setDragging(false)
    start.current = null
    setTimeout(() => (swiping.current = false), 0)
  }

  return (
    <div className="relative overflow-hidden rounded-3xl">
      <div
        className={`absolute inset-0 flex items-center justify-end rounded-3xl pr-6 text-white transition-colors ${
          dx === 0 ? 'opacity-0' : dx < -THRESHOLD ? 'bg-coral' : 'bg-coral/60'
        }`}
        aria-hidden="true"
      >
        <TrashIcon />
      </div>
      <div
        style={{ transform: `translateX(${dx}px)`, touchAction: 'pan-y' }}
        className={dragging ? '' : 'transition-transform duration-200'}
        onPointerDown={(e) => {
          start.current = { x: e.clientX, y: e.clientY }
          setDragging(true)
        }}
        onPointerMove={(e) => {
          if (!start.current || leaving) return
          const mx = e.clientX - start.current.x
          const my = e.clientY - start.current.y
          if (!swiping.current && Math.abs(mx) > 10 && Math.abs(mx) > Math.abs(my)) swiping.current = true
          if (swiping.current) setDx(Math.min(0, mx))
        }}
        onPointerUp={end}
        onPointerCancel={() => {
          setDragging(false)
          start.current = null
          setDx(0)
        }}
        onClickCapture={(e) => {
          if (swiping.current) {
            e.stopPropagation()
            e.preventDefault()
          }
        }}
      >
        {children}
      </div>
    </div>
  )
}
