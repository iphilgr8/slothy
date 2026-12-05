import { useEffect, type ReactNode } from 'react'

type Props = { open: boolean; onClose: () => void; title?: string; children: ReactNode }

/** Fenster, das von unten hereinfährt (Bottom Sheet). */
export default function Sheet({ open, onClose, title, children }: Props) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-30 flex items-end justify-center">
      <div className="absolute inset-0 animate-fade-in bg-ink/40" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative max-h-[92dvh] w-full max-w-md landscape:max-w-xl animate-slide-up overflow-y-auto rounded-t-[2rem] bg-cream px-5 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-soft"
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-sand" />
        {title && <h2 className="mb-4 text-2xl font-black text-ink">{title}</h2>}
        {children}
      </div>
    </div>
  )
}
