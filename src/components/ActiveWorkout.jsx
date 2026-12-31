import { Info, Maximize2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { formatClock, toDateKey } from '../lib/dates'
import { newId } from '../lib/nutrition'
import { canonicalName, cleanExercises, newExercise, newRecords, sessionGroup, uncheckedCount } from '../lib/workout'
import { useStore } from '../store'
import { useT } from '../useT'
import ExerciseGuide from './ExerciseGuide'
import ExerciseList from './ExerciseList'
import GuidedWorkout from './GuidedWorkout'
import Sheet from './Sheet'
import WorkoutExercise from './WorkoutExercise'

const REST_CHOICES = [60, 90, 120, 180]

const Elapsed = ({ since }) => {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])
  const seconds = Math.max(0, (now - since) / 1000)
  return <span className="num">{seconds >= 3600 ? `${Math.floor(seconds / 3600)}:${formatClock(seconds % 3600).padStart(5, '0')}` : formatClock(seconds)}</span>
}

const ActiveWorkout = ({ onFinished }) => {
  const { t } = useT()
  const { workout, sessions, update, updateWithUndo, notify, rest, restSeconds, setRestSeconds, startRest, stopRest } = useStore()
  const [picking, setPicking] = useState(workout.exercises.length === 0)
  const [guide, setGuide] = useState(null)
  const [confirming, setConfirming] = useState(false)
  const [guided, setGuided] = useState(false)
  const { exercises } = workout
  const allSets = exercises.flatMap((e) => e.sets)
  const done = allSets.filter((s) => s.done).length
  const unchecked = uncheckedCount(exercises)

  const edit = (fn) => update((s) => ({ workout: { ...s.workout, exercises: fn(s.workout.exercises) } }))
  const add = (name) => {
    edit((list) => [...list, newExercise(canonicalName(sessions, name), sessions)])
    setPicking(false)
    setGuide(null)
  }
  const move = (index, by) =>
    edit((list) => {
      const next = [...list]
      const [item] = next.splice(index, 1)
      next.splice(index + by, 0, item)
      return next
    })
  const remove = (exercise) =>
    updateWithUndo((s) => ({ workout: { ...s.workout, exercises: s.workout.exercises.filter((e) => e.id !== exercise.id) } }), 'deleted', { name: exercise.name })

  const abandon = () => {
    stopRest()
    if (exercises.length === 0) update({ workout: null })
    else updateWithUndo(() => ({ workout: null }), 'workoutAbandoned')
  }

  const finish = async () => {
    const cleaned = cleanExercises(exercises)
    if (cleaned.length === 0) return notify('sessionEmpty')
    if (unchecked > 0 && !confirming) return setConfirming(true)
    stopRest()
    const session = {
      id: newId(),
      date: toDateKey(new Date(workout.startedAt)),
      routine: workout.name,
      muscleGroup: sessionGroup(cleaned),
      // Une séance oubliée ouverte toute la nuit n'a pas duré huit heures.
      minutes: Math.min(240, Math.max(1, Math.round((Date.now() - workout.startedAt) / 60000))),
      exercises: cleaned,
    }
    const records = newRecords(sessions, cleaned)
    if (await update((s) => ({ sessions: [session, ...s.sessions], workout: null }))) onFinished({ session, records })
  }

  return (
    <main className="page">
      <div className="sticky top-0 z-30 bg-surface" style={{ paddingTop: 'var(--safe-area-inset-top, env(safe-area-inset-top, 0px))', marginTop: 'calc(-1 * var(--safe-area-inset-top, env(safe-area-inset-top, 0px)))' }}>
        <div className="flex min-h-[3.75rem] items-center gap-3 px-4">
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-lg font-bold leading-tight">{workout.name ?? t('freeWorkout')}</h1>
            <p className="note"><Elapsed since={workout.startedAt} />{allSets.length > 0 && <span className="ml-3">{t('setsDone', { done, total: allSets.length })}</span>}</p>
          </div>
          <button type="button" onClick={finish} className="btn-main">{t('finish')}</button>
        </div>
        <div aria-hidden="true" className="h-1 bg-line"><div className="h-full bg-plate-green transition-[width] duration-300" style={{ width: `${allSets.length ? (done / allSets.length) * 100 : 0}%` }} /></div>
      </div>

      {exercises.length > 0 && (
        <div className="bg-surface px-4 py-3">
          <button type="button" onClick={() => setGuided(true)} className="btn-soft w-full"><Maximize2 size={18} aria-hidden="true" />{t('guidedMode')}</button>
        </div>
      )}

      {exercises.map((exercise, index) => (
        <WorkoutExercise
          key={exercise.id}
          exercise={exercise}
          sessions={sessions}
          first={index === 0}
          last={index === exercises.length - 1}
          onChange={(next) => edit((list) => list.map((e) => (e.id === exercise.id ? next : e)))}
          onDone={startRest}
          onMove={(by) => move(index, by)}
          onRemove={() => remove(exercise)}
          onGuide={setGuide}
        />
      ))}

      <section className="band">
        <button type="button" onClick={() => setPicking(true)} className="btn-soft w-full">{t('addExercise')}</button>
        <div className="mt-4 flex items-center gap-2">
          <span className="mr-auto text-sm">{t('rest')}</span>
          {REST_CHOICES.map((seconds) => (
            <button key={seconds} type="button" onClick={() => setRestSeconds(seconds)} aria-pressed={seconds === restSeconds} className={`chip px-2.5 ${seconds === restSeconds ? 'chip-on' : ''}`}>{seconds < 120 ? `${seconds} s` : `${seconds / 60} min`}</button>
          ))}
        </div>
        <button type="button" onClick={abandon} className="btn-text -ml-2 mt-3 text-sm">{t('abandon')}</button>
      </section>
      {/* Place pour le minuteur, qui cacherait le bas de la page. */}
      {rest && <div className="h-14" />}

      {guided && (
        <GuidedWorkout
          exercises={exercises}
          sessions={sessions}
          onChange={(next) => edit((list) => list.map((e) => (e.id === next.id ? next : e)))}
          onFinish={finish}
          onClose={() => setGuided(false)}
        />
      )}
      {picking && (
        <Sheet title={t('addExercise')} onClose={() => setPicking(false)} tall>
          <ExerciseList
            onPick={(exercise) => add(exercise.name)}
            onCustom={add}
            action={(exercise) => <button type="button" onClick={() => setGuide(exercise)} aria-label={t('showMoveOf', { name: exercise.name })} className="btn-icon"><Info size={20} /></button>}
          />
        </Sheet>
      )}
      {guide && <ExerciseGuide exercise={guide} onClose={() => setGuide(null)} onAdd={picking ? () => add(guide.name) : undefined} />}
      {confirming && (
        <Sheet title={t('finishTitle')} onClose={() => setConfirming(false)}>
          <p className="mb-4">{t('confirmUnchecked', { n: unchecked })}</p>
          <button type="button" onClick={finish} className="btn-main w-full">{t('finishAnyway')}</button>
          <button type="button" onClick={() => setConfirming(false)} className="btn-soft mt-2 w-full">{t('keepGoing')}</button>
        </Sheet>
      )}
    </main>
  )
}

export default ActiveWorkout
