/** Sprachansagen über die eingebaute Sprachausgabe des Handys (ohne Internet, ohne Server) */
let voice: SpeechSynthesisVoice | null = null

function pickVoice() {
  const voices = window.speechSynthesis?.getVoices() ?? []
  voice = voices.find((v) => v.lang === 'de-DE' && v.localService) ?? voices.find((v) => v.lang.startsWith('de')) ?? null
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  pickVoice()
  window.speechSynthesis.addEventListener?.('voiceschanged', pickVoice)
}

export const canSpeak = () => typeof window !== 'undefined' && 'speechSynthesis' in window

/** Spricht den Text; eine laufende Ansage wird abgebrochen */
export function say(text: string) {
  if (!canSpeak()) return
  try {
    const synth = window.speechSynthesis
    synth.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'de-DE'
    if (voice) u.voice = voice
    u.rate = 1.02
    u.volume = 1
    synth.speak(u)
  } catch {
    /* Sprachausgabe nicht verfügbar */
  }
}

export function stopSpeaking() {
  if (canSpeak()) window.speechSynthesis.cancel()
}
