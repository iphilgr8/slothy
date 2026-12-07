import { useSettingsStore } from '../store/settings'
import { canSpeak, say } from '../lib/speech'
import { haptic } from '../lib/motion'
import { APP_VERSION, BUILD_DATE } from '../version'
import Segmented from './ui/Segmented'
import Switch from './ui/Switch'
import { AutoIcon, MoonIcon, SpeakerIcon, SunIcon } from './icons'

/** Darstellung (Hell/Dunkel), Sprachansage und Versionsnummer */
export default function SettingsCard() {
  const { theme, setTheme, voice, setVoice } = useSettingsStore()
  return (
    <section className="mt-8">
      <h2 className="mb-3 text-xs font-extrabold tracking-widest text-bark uppercase">Einstellungen</h2>
      <div className="space-y-4 rounded-3xl bg-card p-4 shadow-soft">
        <div>
          <p className="mb-2 text-sm font-bold text-ink">Darstellung</p>
          <Segmented
            label="Darstellung"
            value={theme}
            onChange={(t) => {
              haptic()
              setTheme(t)
            }}
            options={[
              { value: 'light', label: 'Hell', icon: <SunIcon size={18} /> },
              { value: 'auto', label: 'Auto', icon: <AutoIcon size={18} /> },
              { value: 'dark', label: 'Dunkel', icon: <MoonIcon size={18} /> },
            ]}
          />
          <p className="mt-1.5 text-xs text-bark">„Auto“ folgt der Einstellung deines Handys.</p>
        </div>
        {canSpeak() && (
          <div className="flex items-center gap-3">
            <SpeakerIcon size={22} className="shrink-0 text-forest" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-ink">Sprachansage im Training</p>
              <p className="text-xs text-bark">Slothy sagt Übung, Pause und Seitenwechsel an.</p>
            </div>
            <Switch
              checked={voice}
              label="Sprachansage im Training"
              onChange={(on) => {
                setVoice(on)
                if (on) say('Sprachansage an')
              }}
            />
          </div>
        )}
      </div>
      <p className="mt-3 text-center text-xs font-bold text-bark">
        Slothy Version {APP_VERSION} · {BUILD_DATE}
      </p>
    </section>
  )
}
