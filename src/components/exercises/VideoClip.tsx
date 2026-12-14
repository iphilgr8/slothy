import { useState } from 'react'
import type { ExerciseVideo } from '../../data/types'
import { embedUrl, formatTime, thumbnailUrl, watchUrl } from '../../lib/youtube'
import { PlayIcon } from '../icons'

type Props = { video: ExerciseVideo; className?: string }

/**
 * Ausschnitt aus dem YouTube-Video, aus dem die Übung stammt.
 * Lädt erst beim Antippen (spart Daten, funktioniert nur online).
 */
export default function VideoClip({ video, className = '' }: Props) {
  const [playing, setPlaying] = useState(false)
  const offline = typeof navigator !== 'undefined' && !navigator.onLine

  return (
    <div className={className}>
      <div className="relative aspect-video w-full overflow-hidden rounded-3xl bg-night shadow-soft">
        {playing ? (
          <iframe
            src={embedUrl(video)}
            title="Video zur Übung"
            className="absolute inset-0 h-full w-full"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <button type="button" onClick={() => setPlaying(true)} disabled={offline} className="group absolute inset-0 press-soft" aria-label="Video an dieser Stelle abspielen">
            <img src={thumbnailUrl(video.id)} alt="" className="h-full w-full object-cover opacity-80" loading="lazy" />
            <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-white">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-coral shadow-pop">
                <PlayIcon size={26} />
              </span>
              <span className="rounded-full bg-night/60 px-3 py-1 text-xs font-extrabold">
                {offline ? 'Nur online' : `Ausschnitt ${formatTime(video.start)}${video.end ? `–${formatTime(video.end)}` : ''}`}
              </span>
            </span>
          </button>
        )}
      </div>
      <a href={watchUrl(video)} target="_blank" rel="noreferrer" className="mt-2 block text-center text-xs font-bold text-bark underline underline-offset-4">
        In YouTube öffnen
      </a>
    </div>
  )
}
