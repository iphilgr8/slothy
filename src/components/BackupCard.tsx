import { useCallback, useRef, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import { downloadBackup, readBackup, restoreBackup, type BackupSummary } from '../lib/backup'
import Button from './ui/Button'
import Sheet from './ui/Sheet'
import Toast from './ui/Toast'
import { DownloadIcon, UploadIcon } from './icons'

type Pending = Awaited<ReturnType<typeof readBackup>>

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

function describe(s: BackupSummary) {
  const date = s.createdAt ? new Date(s.createdAt).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' }) : null
  return { date, text: `${count(s.sessions, 'Training', 'Trainings')} im Verlauf, ${count(s.workouts, 'Trainingsplan', 'Trainingspläne')}, ${count(s.customExercises, 'eigene Übung', 'eigene Übungen')}` }
}

/** Daten sichern (Datei herunterladen) und aus einer Sicherung laden – für Umzug oder neues Handy. */
export default function BackupCard() {
  const input = useRef<HTMLInputElement>(null)
  const [pending, setPending] = useState<Pending | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const hideToast = useCallback(() => setToast(null), [])

  const onFile = async (file?: File) => {
    if (!file) return
    try {
      setPending(await readBackup(file))
    } catch (e) {
      setToast(e instanceof Error ? e.message : 'Die Datei konnte nicht gelesen werden.')
    }
  }

  const info = pending && describe(pending.summary)

  return (
    <section className="mt-8">
      <h2 className="mb-3 text-xs font-extrabold tracking-widest text-bark uppercase">Daten sichern</h2>
      <div className="rounded-3xl bg-white p-4 shadow-soft">
        <p className="text-sm text-bark">
          Deine Daten liegen nur auf diesem Handy. Mit einer Sicherung nimmst du Verlauf, Trainings und eigene Übungen mit – auf ein neues Handy oder eine neue Adresse.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button
            variant="secondary"
            size="sm"
            icon={<DownloadIcon size={18} />}
            onClick={() => {
              downloadBackup()
              setToast('Sicherung gespeichert (Ordner „Downloads“)')
            }}
          >
            Sichern
          </Button>
          <Button variant="secondary" size="sm" icon={<UploadIcon size={18} />} onClick={() => input.current?.click()}>
            Laden
          </Button>
        </div>
        <input
          ref={input}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            onFile(e.target.files?.[0])
            e.target.value = ''
          }}
        />
      </div>

      <Sheet open={!!pending} onClose={() => setPending(null)} title="Sicherung laden?">
        {info && (
          <div className="pb-2">
            <p className="text-bark-dark">
              {info.date ? <>Sicherung vom <b>{info.date}</b>: </> : null}
              {info.text}.
            </p>
            <p className="mt-3 rounded-2xl bg-coral-soft p-3 text-sm font-bold text-coral-dark">
              Alles, was gerade auf diesem Handy gespeichert ist, wird dabei ersetzt.
            </p>
            <div className="mt-5 grid gap-2">
              <Button
                fullWidth
                onClick={() => {
                  restoreBackup(pending!.backup)
                  setPending(null)
                  setToast('Sicherung geladen – willkommen zurück!')
                }}
              >
                Ja, laden
              </Button>
              <Button fullWidth variant="ghost" onClick={() => setPending(null)}>
                Abbrechen
              </Button>
            </div>
          </div>
        )}
      </Sheet>

      <AnimatePresence>{toast && <Toast key={toast} message={toast} onClose={hideToast} />}</AnimatePresence>
    </section>
  )
}
