import { useEffect } from 'react'

type Props = { message: string; actionLabel?: string; onAction?: () => void; onClose: () => void; duration?: number }

/** Kurze Meldung über der Navigation, optional mit Aktion (z. B. „Rückgängig“). */
export default function Toast({ message, actionLabel, onAction, onClose, duration = 5000 }: Props) {
  useEffect(() => {
    const t = setTimeout(onClose, duration)
    return () => clearTimeout(t)
  }, [message, duration, onClose])

  return (
    <div className="fixed inset-x-0 bottom-28 z-40 flex justify-center px-4 pb-[env(safe-area-inset-bottom)]">
      <div role="status" className="flex w-full max-w-md animate-pop-in items-center gap-3 rounded-2xl bg-ink px-5 py-3 text-white shadow-soft">
        <span className="flex-1 font-bold">{message}</span>
        {actionLabel && (
          <button onClick={onAction} className="rounded-full bg-white/15 px-4 py-1.5 font-extrabold text-sunny active:scale-95">
            {actionLabel}
          </button>
        )}
      </div>
    </div>
  )
}
