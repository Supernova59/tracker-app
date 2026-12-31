import { ChevronLeft } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ExerciseGuide from '../components/ExerciseGuide'
import ExerciseList from '../components/ExerciseList'
import { newExercise } from '../lib/workout'
import { useStore } from '../store'
import { useT } from '../useT'

const Exercises = () => {
  const { t } = useT()
  const navigate = useNavigate()
  const { sessions, update, notify } = useStore()
  const [open, setOpen] = useState(null)

  const addToSession = () => {
    const exercise = newExercise(open.name, sessions)
    setOpen(null)
    update((s) => ({ workout: s.workout ? { ...s.workout, exercises: [...s.workout.exercises, exercise] } : { startedAt: Date.now(), name: null, exercises: [exercise] } }))
    notify('exerciseAdded')
    navigate('/sport')
  }

  return (
    <main className="page">
      <div className="min-h-screen bg-surface">
        <div className="page-head">
          <Link to="/sport" aria-label={t('back')} className="btn-icon -ml-3"><ChevronLeft size={24} /></Link>
          <h1 className="page-title">{t('moves')}</h1>
        </div>
        <div className="px-4 pt-2"><ExerciseList onPick={setOpen} /></div>
      </div>
      {open && <ExerciseGuide exercise={open} onClose={() => setOpen(null)} onAdd={addToSession} />}
    </main>
  )
}

export default Exercises
