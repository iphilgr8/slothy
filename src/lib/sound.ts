/** Kleine Töne per Web Audio – ganz ohne Sounddateien */
let ctx: AudioContext | null = null

/** Muss einmal nach einem Antippen aufgerufen werden (Browser-Regel für Ton) */
export function unlockAudio() {
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
  } catch {
    ctx = null
  }
}

function tone(freq: number, start: number, length: number, volume = 0.18) {
  if (!ctx) return
  const t = ctx.currentTime + start
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = 'sine'
  osc.frequency.value = freq
  gain.gain.setValueAtTime(0, t)
  gain.gain.linearRampToValueAtTime(volume, t + 0.015)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length)
  osc.connect(gain).connect(ctx.destination)
  osc.start(t)
  osc.stop(t + length + 0.05)
}

const vibrate = (pattern: number | number[]) => {
  try {
    navigator.vibrate?.(pattern)
  } catch {
    /* nicht unterstützt */
  }
}

export const sounds = {
  /** die letzten 3 Sekunden */
  tick: () => {
    tone(880, 0, 0.12, 0.12)
    vibrate(40)
  },
  /** Seite wechseln */
  switchSide: () => {
    tone(587, 0, 0.16)
    tone(587, 0.2, 0.16)
    vibrate([40, 60, 40, 60, 40])
  },
  /** Übung beginnt */
  go: () => {
    tone(660, 0, 0.18)
    tone(990, 0.12, 0.28)
    vibrate([70, 40, 70])
  },
  /** Pause beginnt */
  rest: () => {
    tone(740, 0, 0.18)
    tone(520, 0.14, 0.3)
    vibrate(120)
  },
  /** Training geschafft */
  done: () => {
    ;[523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.35))
    vibrate([60, 50, 60, 50, 200])
  },
}
