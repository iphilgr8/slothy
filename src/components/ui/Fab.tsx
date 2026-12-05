import { PlusIcon } from '../icons'

type Props = { label: string; onClick: () => void }

/** Runder schwebender Plus-Button unten rechts über der Navigation. */
export default function Fab({ label, onClick }: Props) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-28 z-20 mx-auto flex max-w-md justify-end px-5 landscape:bottom-20 landscape:max-w-3xl">
      <button
        aria-label={label}
        title={label}
        onClick={onClick}
        className="pointer-events-auto flex h-16 w-16 items-center justify-center rounded-full bg-coral text-white shadow-soft transition hover:bg-coral-dark active:scale-90"
      >
        <PlusIcon size={30} />
      </button>
    </div>
  )
}
