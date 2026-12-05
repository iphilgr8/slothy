import type { Category } from '../data/types'

/**
 * Übungs-Icons: kleine Figuren im Slothy-Stil (Braun + Creme, runde Linien),
 * auf einem Kreis in der Kategorie-Farbe. Bewegungen als gestrichelte Koralle-Linie.
 * Koordinaten in einem 64×64-Feld, Boden bei y = 55.
 */
type Pt = [number, number]
type Pose = {
  head: Pt
  torso: Pt[]
  limbs: Pt[][]
  motion?: string
  prop?: 'wall' | 'door'
  noGround?: boolean
}

const STAND_LEGS: Pt[][] = [[[32, 37], [28, 54]], [[32, 37], [36, 54]]]

export const EXERCISE_POSES: Record<string, Pose> = {
  superman: { head: [13, 40], torso: [[19, 44], [40, 48]], limbs: [[[19, 44], [5, 36]], [[40, 48], [58, 41]]] },
  schwimmer: { head: [13, 41], torso: [[19, 45], [40, 48]], limbs: [[[20, 45], [5, 37]], [[20, 46], [7, 51]], [[40, 48], [58, 43]], [[40, 48], [57, 52]]] },
  'bird-dog': { head: [14, 28], torso: [[21, 35], [41, 36]], limbs: [[[21, 35], [21, 54]], [[41, 36], [41, 54], [50, 54]], [[21, 34], [5, 31]], [[41, 36], [59, 31]]] },
  bruecke: { head: [8, 49], torso: [[14, 50], [33, 40]], limbs: [[[33, 40], [45, 35], [48, 54]], [[14, 51], [27, 53]]] },
  schneeengel: { head: [13, 42], torso: [[19, 46], [42, 49]], limbs: [[[20, 46], [30, 38]], [[42, 49], [58, 48]]], motion: 'M8 32 Q22 20 36 30' },
  'y-heben': { head: [14, 43], torso: [[20, 47], [42, 49]], limbs: [[[20, 46], [9, 30]], [[42, 49], [58, 50]]] },
  wandengel: { head: [31, 12], torso: [[31, 19], [31, 37]], limbs: [[[31, 37], [31, 54]], [[31, 22], [40, 22], [41, 10]]], prop: 'wall', motion: 'M47 24 V10' },
  'good-morning': { head: [11, 25], torso: [[34, 36], [16, 29]], limbs: [[[34, 36], [34, 54]], [[18, 29], [12, 20]]] },
  plank: { head: [11, 35], torso: [[17, 39], [40, 47]], limbs: [[[40, 47], [58, 54]], [[17, 40], [17, 54], [27, 54]]] },
  seitstuetz: { head: [14, 29], torso: [[19, 34], [40, 45]], limbs: [[[40, 45], [58, 54]], [[19, 35], [18, 54]], [[20, 34], [22, 12]]] },
  'dead-bug': { head: [9, 47], torso: [[15, 48], [34, 48]], limbs: [[[17, 47], [17, 26]], [[19, 47], [7, 37]], [[34, 48], [34, 32], [48, 32]], [[34, 48], [56, 42]]] },
  'hollow-hold': { head: [13, 38], torso: [[18, 44], [26, 48], [35, 49]], limbs: [[[17, 42], [4, 34]], [[35, 49], [58, 40]]] },
  bergsteiger: { head: [11, 30], torso: [[16, 35], [38, 43]], limbs: [[[16, 35], [16, 54]], [[38, 43], [58, 54]], [[38, 43], [27, 45], [31, 54]]] },
  beinheben: { head: [8, 49], torso: [[14, 49], [34, 49]], limbs: [[[34, 49], [42, 18]], [[16, 50], [30, 53]]], motion: 'M50 20 Q58 34 54 46' },
  'reverse-plank': { head: [10, 30], torso: [[14, 36], [38, 44]], limbs: [[[14, 36], [12, 54]], [[38, 44], [58, 54]]] },
  'knee-plank': { head: [11, 35], torso: [[17, 39], [40, 47]], limbs: [[[40, 47], [44, 54], [58, 50]], [[17, 40], [17, 54], [27, 54]]] },
  baer: { head: [14, 30], torso: [[21, 36], [41, 36]], limbs: [[[21, 36], [21, 54]], [[41, 36], [36, 47], [44, 54]]] },
  'katze-kuh': { head: [14, 43], torso: [[21, 38], [31, 27], [41, 38]], limbs: [[[21, 38], [21, 54]], [[41, 38], [41, 54], [50, 54]]], motion: 'M24 17 Q31 10 38 17' },
  buchoeffner: { head: [11, 46], torso: [[17, 48], [36, 50]], limbs: [[[36, 50], [45, 42], [53, 52]], [[18, 49], [31, 50]], [[19, 47], [20, 28]]], motion: 'M32 43 A14 14 0 0 0 9 31' },
  schulterkreisen: { head: [32, 12], torso: [[32, 19], [32, 37]], limbs: [...STAND_LEGS, [[32, 22], [25, 35]], [[32, 22], [39, 35]]], motion: 'M21 22 A11 8 0 1 1 43 22' },
  'kinn-rueckzug': { head: [30, 13], torso: [[32, 20], [32, 37]], limbs: [...STAND_LEGS, [[32, 23], [26, 35]], [[32, 23], [38, 35]]], motion: 'M48 13 H39' },
  hueftkreisen: { head: [32, 12], torso: [[32, 19], [32, 37]], limbs: [...STAND_LEGS, [[32, 22], [25, 29], [31, 35]], [[32, 22], [39, 29], [33, 35]]], motion: 'M20 38 A12 5 0 1 0 44 38' },
  faden: { head: [20, 46], torso: [[23, 40], [41, 37]], limbs: [[[23, 40], [17, 54]], [[41, 37], [41, 54], [50, 54]], [[25, 42], [43, 52]]] },
  abrollen: { head: [19, 37], torso: [[32, 36], [28, 25], [21, 29]], limbs: [[[32, 36], [32, 54]], [[22, 31], [23, 49]]], motion: 'M42 18 Q46 30 40 42' },
  armkreisen: { head: [32, 12], torso: [[32, 19], [32, 37]], limbs: [...STAND_LEGS, [[32, 22], [14, 22]], [[32, 22], [50, 22]]], motion: 'M8 22 A5 5 0 1 1 9 26 M56 22 A5 5 0 1 0 55 26' },
  kindhaltung: { head: [19, 49], torso: [[46, 46], [25, 50]], limbs: [[[46, 46], [36, 52], [52, 54]], [[25, 52], [6, 54]]] },
  brustdehnung: { head: [32, 12], torso: [[32, 19], [32, 37]], limbs: [...STAND_LEGS, [[32, 22], [23, 22], [23, 11]], [[32, 22], [38, 35]]], prop: 'door' },
  hueftbeuger: { head: [30, 13], torso: [[30, 20], [30, 38]], limbs: [[[30, 38], [41, 39], [41, 54]], [[30, 38], [22, 54], [8, 54]], [[30, 23], [38, 33]]] },
  kobra: { head: [15, 27], torso: [[34, 51], [24, 44], [18, 34]], limbs: [[[34, 51], [58, 53]], [[19, 36], [19, 54]]] },
  nacken: { head: [26, 15], torso: [[32, 22], [32, 40]], limbs: [[[32, 40], [28, 54]], [[32, 40], [36, 54]], [[32, 24], [23, 9]], [[32, 24], [40, 36]]], motion: 'M38 8 Q34 4 29 6' },
  'knie-brust': { head: [8, 49], torso: [[14, 49], [32, 49]], limbs: [[[32, 49], [24, 34], [35, 33]], [[16, 48], [25, 37]]] },
  twist: { head: [8, 47], torso: [[14, 48], [34, 48]], limbs: [[[34, 48], [45, 40], [52, 51]], [[15, 47], [21, 30]]], motion: 'M50 32 Q58 40 56 50' },
  // allgemeine Icons für eigene Übungen
  stehen: { head: [32, 12], torso: [[32, 19], [32, 37]], limbs: [...STAND_LEGS, [[32, 22], [24, 35]], [[32, 22], [40, 35]]] },
  jubeln: { head: [32, 14], torso: [[32, 21], [32, 38]], limbs: [...STAND_LEGS.map((l) => l.map(([x, y]) => [x, y + 1] as Pt)), [[32, 24], [21, 9]], [[32, 24], [43, 9]]] },
  sitzen: { head: [24, 20], torso: [[24, 52], [28, 27]], limbs: [[[24, 52], [52, 52]], [[28, 32], [46, 46]]] },
}

export const CATEGORY_BG: Record<Category, string> = {
  ruecken: '#DDEBE2',
  core: '#FDE3DC',
  mobilisation: '#E3EBF5',
  dehnen: '#FFF1CC',
}

const pts = (p: Pt[]) => p.map(([x, y]) => `${x},${y}`).join(' ')

type Props = { icon: string; category: Category; size?: number; className?: string }

export default function ExerciseIcon({ icon, category, size = 56, className = '' }: Props) {
  const pose = EXERCISE_POSES[icon] ?? EXERCISE_POSES.stehen
  const [hx, hy] = pose.head
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={`shrink-0 ${className}`} aria-hidden="true">
      <circle cx="32" cy="32" r="32" fill={CATEGORY_BG[category]} />
      {pose.prop === 'wall' && <path d="M24 4 V55" stroke="#5B4130" strokeOpacity=".3" strokeWidth="3" strokeLinecap="round" />}
      {pose.prop === 'door' && <path d="M19 55 V6 H8" stroke="#5B4130" strokeOpacity=".3" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />}
      {!pose.noGround && <path d="M7 56.5 H57" stroke="#5B4130" strokeOpacity=".22" strokeWidth="3" strokeLinecap="round" />}
      {pose.motion && (
        <path d={pose.motion} stroke="#F06A4A" strokeWidth="2.6" strokeDasharray="0.1 5" strokeLinecap="round" fill="none" />
      )}
      <g fill="none" stroke="#A47E5C" strokeLinecap="round" strokeLinejoin="round">
        {pose.limbs.map((l, i) => (
          <polyline key={i} points={pts(l)} strokeWidth="5" />
        ))}
        <polyline points={pts(pose.torso)} strokeWidth="8.5" />
      </g>
      <circle cx={hx} cy={hy} r="6" fill="#A47E5C" />
      <circle cx={hx} cy={hy + 0.8} r="3.6" fill="#F4E6D0" />
    </svg>
  )
}
