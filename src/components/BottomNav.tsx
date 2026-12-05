import { NavLink } from 'react-router-dom'
import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { haptic, spring } from '../lib/motion'

type Tab = { to: string; label: string; icon: ReactNode }

const iconProps = {
  width: 26,
  height: 26,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
}

const tabs: Tab[] = [
  {
    to: '/',
    label: 'Slothy',
    icon: (
      <svg {...iconProps}>
        <circle cx="12" cy="12" r="8.5" />
        <circle cx="9" cy="11" r="1" fill="currentColor" />
        <circle cx="15" cy="11" r="1" fill="currentColor" />
        <path d="M9.5 15q2.5 2 5 0" />
      </svg>
    ),
  },
  {
    to: '/uebungen',
    label: 'Übungen',
    icon: (
      <svg {...iconProps}>
        <rect x="4" y="4" width="7" height="7" rx="2.5" />
        <rect x="13" y="4" width="7" height="7" rx="2.5" />
        <rect x="4" y="13" width="7" height="7" rx="2.5" />
        <rect x="13" y="13" width="7" height="7" rx="2.5" />
      </svg>
    ),
  },
  {
    to: '/trainings',
    label: 'Trainings',
    icon: (
      <svg {...iconProps}>
        <circle cx="12" cy="13" r="7.5" />
        <path d="M12 9.5V13l2.5 2" />
        <path d="M10 3h4" />
      </svg>
    ),
  },
  {
    to: '/fortschritt',
    label: 'Fortschritt',
    icon: (
      <svg {...iconProps}>
        <path d="M5 19V13" />
        <path d="M12 19V8" />
        <path d="M19 19V4" />
      </svg>
    ),
  },
]

export default function BottomNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-10 pb-[env(safe-area-inset-bottom)]">
      <div className="mb-3 flex max-w-md justify-around rounded-3xl landscape:mb-2 landscape:max-w-sm landscape:py-1 bg-white/95 px-2 py-2 shadow-soft ring-1 ring-sand backdrop-blur mx-3 sm:mx-auto">
        {tabs.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.to === '/'}
            onClick={() => haptic()}
            className={({ isActive }) =>
              `relative flex flex-1 flex-col items-center gap-0.5 rounded-2xl py-1.5 text-xs font-bold transition-colors duration-200 ${
                isActive ? 'text-white' : 'text-bark-dark/70 hover:text-forest'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-2xl bg-forest" transition={spring.bouncy} />}
                <motion.span className="relative" animate={{ scale: isActive ? 1.08 : 1, y: isActive ? -1 : 0 }} transition={spring.bouncy}>
                  {tab.icon}
                </motion.span>
                <span className="relative landscape:hidden">{tab.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
