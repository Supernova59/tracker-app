import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FigureFrame } from '../components/ExerciseFigure'
import ExerciseGuide from '../components/ExerciseGuide'
import { exercisesDB } from '../data/exercises'
import { MOVES } from '../data/moves'
import { matches } from '../lib/text'
import { GROUPS, lastSetsFor, newExercise } from '../lib/workout'
import { useStore } from '../store'
import { useT } from '../useT'

const FILTERS = Object.keys(GROUPS).filter((group) => GROUPS[group].length > 0)

const Exercises = () => {
  const { t, label } = useT()
  const { sessions, update, notify } = useStore()
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState(null)
  const [open, setOpen] = useState(null)
  const visible = exercisesDB.filter((e) => (!group || GROUPS[group].includes(e.muscle)) && matches(e.name, query))

  const addToSession = async () => {
    const exercise = newExercise(open.name)
    const sets = lastSetsFor(sessions, open.name) ?? exercise.sets
    setOpen(null)
    if (await update((s) => ({ workoutDraft: [...s.workoutDraft, { ...exercise, sets }] }))) notify('exerciseAdded')
  }

  return (
    <main className="page">
      <div className="flex items-center gap-2">
        <Link to="/sport" aria-label={t('back')} className="btn-icon -ml-2 text-xl">←</Link>
        <h1 className="page-title">{t('moves')}</h1>
      </div>
      <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('search')} aria-label={t('search')} className="input" />
      <div className="row-scroll">
        {[null, ...FILTERS].map((g) => (
          <button key={g ?? 'all'} type="button" onClick={() => setGroup(g)} aria-pressed={g === group} className={`chip ${g === group ? 'chip-on' : 'bg-white dark:bg-slate-900'}`}>{g ? label(g) : t('allGroups')}</button>
        ))}
      </div>
      {visible.length === 0 && <p className="card muted py-6 text-center">{t('noResult')}</p>}
      <div className="grid grid-cols-2 gap-2">
        {visible.map((exercise) => (
          <button key={exercise.id} type="button" onClick={() => setOpen(exercise)} className="card p-3 text-left">
            <FigureFrame move={MOVES[exercise.id]} t={0.4} label="" />
            <span className="mt-1 block text-xs font-bold">{exercise.name}</span>
            <span className="muted">{label(exercise.muscle)}</span>
          </button>
        ))}
      </div>
      {open && <ExerciseGuide exercise={open} onClose={() => setOpen(null)} onAdd={addToSession} />}
    </main>
  )
}

export default Exercises
