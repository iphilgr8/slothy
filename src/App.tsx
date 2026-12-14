import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import BottomNav from './components/BottomNav'
import HomePage from './pages/HomePage'
import ExercisesPage from './pages/ExercisesPage'
import WorkoutsPage from './pages/WorkoutsPage'
import WorkoutEditPage from './pages/WorkoutEditPage'
import TrainingPage from './pages/TrainingPage'
import ProgressPage from './pages/ProgressPage'
import DesignPage from './pages/DesignPage'
import { spring } from './lib/motion'
import { useGoalReminders } from './hooks/useGoalReminders'
import { useTheme } from './lib/theme'

/** Unterseiten (z. B. /trainings/abc) schieben sich wie am iPhone von rechts herein */
const depth = (path: string) => path.split('/').filter(Boolean).length

export default function App() {
  const location = useLocation()
  useGoalReminders()
  useTheme()
  const sub = depth(location.pathname) > 1
  // im Trainingsmodus: ganzer Bildschirm, keine Navigation
  const focus = location.pathname.startsWith('/training/')

  return (
    <div className="mx-auto flex min-h-full max-w-md flex-col landscape:max-w-3xl">
      <main className={`flex-1 px-5 ${focus ? 'pt-5 pb-6' : 'pt-6 pb-44 landscape:pt-4 landscape:pb-32'}`}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={location.pathname}
            initial={sub ? { opacity: 0, x: 48 } : { opacity: 0, y: 14, scale: 0.985 }}
            animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={spring.soft}
            onAnimationStart={() => window.scrollTo(0, 0)}
          >
            <Routes location={location}>
              <Route path="/" element={<HomePage />} />
              <Route path="/uebungen" element={<ExercisesPage />} />
              <Route path="/trainings" element={<WorkoutsPage />} />
              <Route path="/trainings/:id" element={<WorkoutEditPage />} />
              <Route path="/training/:id" element={<TrainingPage />} />
              <Route path="/fortschritt" element={<ProgressPage />} />
              <Route path="/design" element={<DesignPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </main>
      {!focus && <BottomNav />}
    </div>
  )
}
