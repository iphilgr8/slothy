import type { SVGProps } from 'react'

/** Einheitliche UI-Icons: runde Linien, 2.4 Strichstärke, passend zum Slothy-Stil. */
type P = SVGProps<SVGSVGElement> & { size?: number }

const base = (size = 24): SVGProps<SVGSVGElement> => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.4,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
})

export const PlayIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M7 4.5v15l12-7.5z" fill="currentColor" /></svg>
)
export const PauseIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M8 5v14M16 5v14" /></svg>
)
export const SkipIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M5 5l9 7-9 7z" fill="currentColor" /><path d="M18 5v14" /></svg>
)
export const PlusIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M12 5v14M5 12h14" /></svg>
)
export const CheckIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
)
export const EditIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="M13.5 6.5l4 4" /></svg>
)
export const TrashIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13" /></svg>
)
export const SearchIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4 4" /></svg>
)
export const FlameIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4.5 2-7 1.5 1 2.5 2.5 2.5 4 1-2 1.5-5 1.5-8z" /></svg>
)
export const ClockIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>
)
export const CameraIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M4 8.5A2 2 0 0 1 6 6.5h2l1.5-2h5l1.5 2h2a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" /><circle cx="12" cy="12.5" r="3.5" /></svg>
)
export const NoneIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><circle cx="12" cy="12" r="8" /><path d="M6.5 17.5l11-11" /></svg>
)
export const RepeatIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M19.5 12a7.5 7.5 0 0 1-12.8 5.3" /><path d="M4.5 12a7.5 7.5 0 0 1 12.8-5.3" /><path d="M17.8 3.2v3.6h-3.6" /><path d="M6.2 20.8v-3.6h3.6" /></svg>
)
export const ArrowUpIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M12 19V5" /><path d="M6 11l6-6 6 6" /></svg>
)
export const ArrowDownIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M12 5v14" /><path d="M6 13l6 6 6-6" /></svg>
)
export const DownloadIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14" /></svg>
)
export const UploadIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M12 15.5V4.5M7 9l5-5 5 5M5 19.5h14" /></svg>
)
export const BackIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M15 5l-7 7 7 7" /></svg>
)
export const CloseIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M6 6l12 12" /><path d="M18 6L6 18" /></svg>
)
export const GripIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M5 8h14" /><path d="M5 12h14" /><path d="M5 16h14" /></svg>
)
export const TrophyIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M8 4h8v5a4 4 0 0 1-8 0z" /><path d="M8 6H5.5a2.5 2.5 0 0 0 2.6 3.9" /><path d="M16 6h2.5a2.5 2.5 0 0 1-2.6 3.9" /><path d="M12 13v4" /><path d="M8.5 20h7" /></svg>
)
export const PasteIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M9 4.5h6v3H9z" /><path d="M15 6h2.5v14h-11V6H9" /><path d="M9.5 12h5M9.5 15.5h3.5" /></svg>
)
export const ListIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M9 6.5h11M9 12h11M9 17.5h11" /><circle cx="4.5" cy="6.5" r="1" fill="currentColor" /><circle cx="4.5" cy="12" r="1" fill="currentColor" /><circle cx="4.5" cy="17.5" r="1" fill="currentColor" /></svg>
)
export const VideoIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><rect x="3" y="5.5" width="18" height="13" rx="4" /><path d="M10.5 9.5v5l4-2.5z" fill="currentColor" /></svg>
)
export const InfoIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><circle cx="12" cy="12" r="8.5" /><path d="M12 11v5" /><circle cx="12" cy="7.8" r="0.6" fill="currentColor" /></svg>
)
export const SparkleIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M12 3.5l2 5.5 5.5 2-5.5 2-2 5.5-2-5.5-5.5-2 5.5-2z" /><path d="M19 3.5v3M17.5 5h3" /></svg>
)
export const TargetIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="1" fill="currentColor" /></svg>
)
export const BellIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z" /><path d="M10 21h4" /></svg>
)
export const CalendarIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><rect x="4" y="5.5" width="16" height="14.5" rx="3" /><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" /></svg>
)
/** Übung von vorn beginnen: Pfeil gegen den Uhrzeigersinn */
export const RestartIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3" /><path d="M4 4.5v4h4" /></svg>
)
export const SpeakerIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" /><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" /></svg>
)
export const SpeakerOffIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" /><path d="M16 9.5l5 5M21 9.5l-5 5" /></svg>
)
/** Links/Rechts: zwei Pfeile auseinander */
export const SidesIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M12 5v14" /><path d="M8.5 8.5L5 12l3.5 3.5M15.5 8.5L19 12l-3.5 3.5" /></svg>
)
export const SunIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" /></svg>
)
export const MoonIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z" /></svg>
)
export const AutoIcon = ({ size, ...p }: P) => (
  <svg {...base(size)} {...p}><circle cx="12" cy="12" r="8" /><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" /></svg>
)
