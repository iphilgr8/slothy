import { Navigate, Route, Routes } from 'react-router-dom'
import BottomNav from './components/BottomNav'
import HomePage from './pages/HomePage'
import ExercisesPage from './pages/ExercisesPage'
import WorkoutsPage from './pages/WorkoutsPage'
import WorkoutEditPage from './pages/WorkoutEditPage'
import ProgressPage from './pages/ProgressPage'
import DesignPage from './pages/DesignPage'

export default function App() {
  return (
    <div className="mx-auto flex min-h-full max-w-md flex-col landscape:max-w-3xl">
      <main className="flex-1 px-5 pt-6 pb-44 landscape:pt-4 landscape:pb-32">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/uebungen" element={<ExercisesPage />} />
          <Route path="/trainings" element={<WorkoutsPage />} />
          <Route path="/trainings/:id" element={<WorkoutEditPage />} />
          <Route path="/fortschritt" element={<ProgressPage />} />
          <Route path="/design" element={<DesignPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <BottomNav />
    </div>
  )
}
