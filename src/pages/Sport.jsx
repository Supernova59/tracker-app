import { ChevronRight, Trash2 } from 'lucide-react'
import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ActiveWorkout from '../components/ActiveWorkout'
import BodyBand from '../components/BodyBand'
import CoachSheet from '../components/CoachSheet'
import { LiveFigure } from '../components/ExerciseFigure'
import WorkoutSummary from '../components/WorkoutSummary'
import { MOVES } from '../data/moves'
import { addDays, formatDay, parseDay, toDateKey } from '../lib/dates'
import { findExercise, startExercises, suggestRoutine, templates } from '../lib/workout'
import { useStore } from '../store'
import { useT } from '../useT'
import { useToday } from '../useToday'

const Figure3D = lazy(() => import('../components/Figure3D'))
const PREVIEW_MS = 5000

// Le bonhomme enchaîne les exercices de la séance proposée.
const RoutinePreview = ({ exercises }) => {
  const { t } = useT()
  const known = exercises.map((e) => findExercise(e.name)).filter(Boolean)
  const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [index, setIndex] = useState(0)
  const [flat, setFlat] = useState(false)
  const fail = useCallback(() => setFlat(true), [])
  useEffect(() => {
    if (known.length < 2 || still) return
    const timer = setInterval(() => setIndex((i) => i + 1), PREVIEW_MS)
    return () => clearInterval(timer)
  }, [known.length, still])
  if (known.length === 0) return null
  const current = known[index % known.length]
  const drawing = <div className="mx-auto aspect-[5/4] max-h-[34dvh] max-w-full"><LiveFigure key={current.id} move={MOVES[current.id]} /></div>
  return (
    <figure>
      {flat ? drawing : (
        <Suspense fallback={drawing}>
          <Figure3D move={MOVES[current.id]} id={current.id} playing={!still} label={t('turnFigure', { name: current.name })} onFail={fail} />
        </Suspense>
      )}
      <figcaption className="note mt-1 text-center">{current.name}</figcaption>
    </figure>
  )
}

const RoutineRow = ({ routine, onStart, onDelete }) => {
  const { t } = useT()
  return (
    <li className="flex items-center gap-1">
      <button type="button" onClick={() => onStart(routine)} className="flex min-h-[3.75rem] min-w-0 flex-1 items-center gap-2 py-2 text-left">
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">{routine.name}</span>
          <span className="note block truncate">{routine.exercises.map((e) => e.name).join(', ')}</span>
        </span>
        <ChevronRight size={20} aria-hidden="true" className="shrink-0 text-muted" />
      </button>
      {onDelete && <button type="button" onClick={() => onDelete(routine)} aria-label={t('deleteNamed', { name: routine.name })} className="btn-icon"><Trash2 size={18} /></button>}
    </li>
  )
}

const Sport = () => {
  const { t, lang } = useT()
  const { sessions, routines, workout, update, updateWithUndo } = useStore()
  const today = useToday()
  const [summary, setSummary] = useState(null)
  const [composing, setComposing] = useState(false)

  const start = (routine) =>
    update((s) => ({ workout: { startedAt: Date.now(), name: routine?.name ?? null, exercises: routine ? startExercises(routine, s.sessions) : [] } }))
  const deleteRoutine = (routine) =>
    updateWithUndo((s) => ({ routines: s.routines.filter((r) => r.id !== routine.id) }), 'deleted', { name: routine.name })

  const summarySheet = summary && <WorkoutSummary {...summary} onClose={() => setSummary(null)} />
  if (workout) return <ActiveWorkout onFinished={setSummary} />

  const suggested = suggestRoutine(routines, sessions)
  const monday = addDays(-((parseDay(today).getDay() + 6) % 7), parseDay(today))
  const week = Array.from({ length: 7 }, (_, i) => toDateKey(addDays(i, monday)))
  const count = sessions.filter((s) => week.includes(s.date)).length

  return (
    <main className="page">
      <div className="page-head bg-surface"><h1 className="page-title">{t('navSport')}</h1></div>

      <section className="bg-surface px-4 pb-5">
        <RoutinePreview key={suggested.name} exercises={suggested.exercises} />
        <h2 className="wide mt-3 text-xl">{suggested.name}</h2>
        <p className="note mb-3">{t('suggestedDetail', { n: suggested.exercises.length })}</p>
        <button type="button" onClick={() => start(suggested)} className="btn-main w-full">{t('startWorkout')}</button>
        <button type="button" onClick={() => start(null)} className="btn-soft mt-2 w-full">{t('startEmpty')}</button>
      </section>

      <BodyBand sessions={sessions} today={today} onCompose={() => setComposing(true)} />

      <section className="band">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="band-title">{t('thisWeek')}</h2>
          <span className="note">{t('sessionCount', { n: count })}</span>
        </div>
        <ul className="flex justify-between">
          {week.map((day) => {
            const trained = sessions.some((s) => s.date === day)
            return (
              <li key={day} className="flex flex-col items-center gap-1.5">
                <span className="note">{formatDay(day, lang, { weekday: 'narrow' })}</span>
                <span className={`flex h-8 w-8 items-center justify-center rounded-full border-[7px] ${trained ? 'border-plate-red' : day === today ? 'border-gear' : 'border-line'}`}>
                  <span className="sr-only">{trained ? t('trained') : ''}</span>
                </span>
              </li>
            )
          })}
        </ul>
      </section>

      {routines.length > 0 && (
        <section className="band">
          <h2 className="band-title">{t('myRoutines')}</h2>
          <ul className="rows">{routines.map((r) => <RoutineRow key={r.id} routine={r} onStart={start} onDelete={deleteRoutine} />)}</ul>
        </section>
      )}
      <section className="band">
        <h2 className="band-title">{t('routineTemplates')}</h2>
        <ul className="rows">{templates.map((r) => <RoutineRow key={r.id} routine={r} onStart={start} />)}</ul>
      </section>
      <Link to="/exercises" className="band flex items-center justify-between">
        <span>
          <span className="band-title block">{t('allMoves')}</span>
          <span className="note">{t('allMovesDetail', { n: Object.keys(MOVES).length })}</span>
        </span>
        <ChevronRight size={20} aria-hidden="true" className="text-muted" />
      </Link>
      {composing && <CoachSheet today={today} onStart={start} onClose={() => setComposing(false)} />}
      {summarySheet}
    </main>
  )
}

export default Sport
