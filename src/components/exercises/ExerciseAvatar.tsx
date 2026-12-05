import type { Exercise } from '../../data/types'
import ExerciseIcon, { CATEGORY_BG } from '../ExerciseIcon'

type Props = { exercise: Pick<Exercise, 'name' | 'category' | 'icon' | 'image'>; size?: number; className?: string }

/** Bild einer Übung: eigenes Foto, Figuren-Icon oder (ohne Icon) der Anfangsbuchstabe. */
export default function ExerciseAvatar({ exercise, size = 56, className = '' }: Props) {
  if (exercise.image) {
    return (
      <img
        src={exercise.image}
        alt=""
        width={size}
        height={size}
        className={`shrink-0 rounded-full object-cover ${className}`}
        style={{ width: size, height: size }}
      />
    )
  }
  if (exercise.icon) return <ExerciseIcon icon={exercise.icon} category={exercise.category} size={size} className={className} />
  return (
    <div
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full font-black text-bark ${className}`}
      style={{ width: size, height: size, background: CATEGORY_BG[exercise.category], fontSize: size * 0.42 }}
    >
      {exercise.name.trim().charAt(0).toUpperCase() || '?'}
    </div>
  )
}
