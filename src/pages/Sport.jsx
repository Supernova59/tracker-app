import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import ExerciseGuide from '../components/ExerciseGuide'
import ExerciseInput from '../components/ExerciseInput'
import NextTarget from '../components/NextTarget'
import { exercisesDB, ROUTINES } from '../data/exercises'
import { toDateKey } from '../lib/dates'
import { newId } from '../lib/nutrition'
import { canonicalName, cleanExercises, cloneExercises, emptySet, findExercise, GROUPS, isPristine, isTimed, knownNames, lastSetsFor, newExercise, uncheckedCount } from '../lib/workout'
import { useStore } from '../store'
import { useT } from '../useT'

const REST_CHOICES = [60, 90, 120, 180]

const templates = Object.entries(ROUTINES).map(([name, ids]) => ({
  name,
  exercises: ids.map((id) => exercisesDB.find((e) => e.id === id).name),
}))

const Sport = () => {
  const { t, label } = useT()
  const { sessions, routines, workoutDraft: draft, update, notify, rest, restSeconds, setRestSeconds, startRest, stopRest } = useStore()
  const [group, setGroup] = useState(null)
  const [routineName, setRoutineName] = useState(null)
  const [guide, setGuide] = useState(null)

  // Les exercices du groupe choisi sont proposés en premier.
  const names = useMemo(() => {
    const inGroup = (name) => GROUPS[group]?.includes(findExercise(name)?.muscle)
    return [...knownNames(sessions).values()].sort((a, b) => inGroup(b) - inGroup(a))
  }, [sessions, group])

  const editDraft = (fn) => update((s) => ({ workoutDraft: fn(s.workoutDraft) }))
  const editExercise = (id, fn) => editDraft((list) => list.map((e) => (e.id === id ? fn(e) : e)))
  const editSet = (id, index, field, value) =>
    editExercise(id, (e) => ({
      ...e,
      sets: e.sets.map((set, i) => (i === index ? { ...set, [field]: Math.max(0, Number(value) || 0) } : set)),
    }))

  const toggleDone = (id, index, done) => {
    editExercise(id, (e) => ({ ...e, sets: e.sets.map((set, i) => (i === index ? { ...set, done } : set)) }))
    if (done) startRest()
  }

  const commitName = (id, raw) =>
    editExercise(id, (exercise) => {
      const name = raw.trim() ? canonicalName(sessions, raw) : ''
      const previous = isPristine(exercise) ? lastSetsFor(sessions, name) : null
      return { ...exercise, name, sets: previous ?? exercise.sets }
    })

  const loadTemplate = (template) =>
    editDraft((list) => [
      ...list,
      ...template.exercises.map((name) => {
        const exercise = newExercise(name)
        return { ...exercise, sets: lastSetsFor(sessions, name) ?? exercise.sets }
      }),
    ])

  const loadRoutine = (routine) => {
    editDraft((list) => [...list, ...cloneExercises(routine.exercises)])
    setGroup(group ?? routine.muscleGroup)
  }

  const deleteRoutine = (routine) => {
    if (window.confirm(t('confirmDelete', { name: routine.name })))
      update((s) => ({ routines: s.routines.filter((r) => r.id !== routine.id) }))
  }

  const saveRoutine = async (event) => {
    event.preventDefault()
    const exercises = cloneExercises(draft.filter((e) => e.name.trim()))
    if (!routineName.trim() || exercises.length === 0) return
    const routine = { id: newId(), name: routineName.trim(), muscleGroup: group ?? 'Mixte', exercises }
    setRoutineName(null)
    if (await update((s) => ({ routines: [...s.routines, routine] }))) notify('routineSaved')
  }

  const finish = async () => {
    const exercises = cleanExercises(draft)
    if (exercises.length === 0) return notify('sessionEmpty')
    const unchecked = uncheckedCount(draft)
    if (unchecked > 0 && !window.confirm(t('confirmUnchecked', { n: unchecked }))) return
    stopRest()
    const session = { id: newId(), date: toDateKey(), muscleGroup: group ?? 'Mixte', exercises }
    if (await update((s) => ({ sessions: [session, ...s.sessions], workoutDraft: [] }))) notify('sessionSaved')
    setGroup(null)
  }

  return (
    <main className="page">
      <h1 className="page-title">{t('navSport')}</h1>
      <Link to="/exercises" className="card flex items-center justify-between text-sm font-bold">
        {t('allMoves')} <span aria-hidden="true" className="text-gray-400">→</span>
      </Link>

      <section className="card">
        <h2 className="card-title">{t('savedRoutines')}</h2>
        {routines.length === 0 ? (
          <p className="muted">{t('noRoutines')}</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {routines.map((routine) => (
              <span key={routine.id} className="flex items-center rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                <button type="button" onClick={() => loadRoutine(routine)} className="py-2 pl-3.5 text-xs font-bold">+ {routine.name}</button>
                <button type="button" onClick={() => deleteRoutine(routine)} aria-label={`${t('delete')} ${routine.name}`} className="px-3 py-2 text-xs opacity-60">✕</button>
              </span>
            ))}
          </div>
        )}
        <h3 className="muted mb-2 mt-4 font-bold">{t('routineTemplates')}</h3>
        <div className="row-scroll">
          {templates.map((template) => (
            <button key={template.name} type="button" onClick={() => loadTemplate(template)} className="chip">+ {template.name}</button>
          ))}
        </div>
      </section>

      <section className="card">
        <h2 className="card-title">{t('muscleGroup')}</h2>
        <div className="flex flex-wrap gap-2">
          {Object.keys(GROUPS).map((g) => (
            <button key={g} type="button" onClick={() => setGroup(g === group ? null : g)} aria-pressed={g === group} className={`chip ${g === group ? 'chip-on' : ''}`}>{label(g)}</button>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="card-title mb-0">{t('currentSession')}</h2>
          {draft.length > 0 && routineName === null && (
            <button type="button" onClick={() => setRoutineName('')} className="btn-accent px-3 py-2 text-xs">{t('saveRoutine')}</button>
          )}
        </div>
        {routineName !== null && draft.length > 0 && (
          <form onSubmit={saveRoutine} className="mb-4 flex gap-2">
            <input autoFocus required value={routineName} onChange={(e) => setRoutineName(e.target.value)} placeholder={t('routineName')} aria-label={t('routineName')} className="input" />
            <button type="submit" className="btn-primary">{t('ok')}</button>
          </form>
        )}

        <div className="mb-3 flex items-center gap-1.5">
          <span className="muted mr-auto">{t('rest')}</span>
          {REST_CHOICES.map((seconds) => (
            <button key={seconds} type="button" onClick={() => setRestSeconds(seconds)} aria-pressed={seconds === restSeconds} className={`chip px-2.5 ${seconds === restSeconds ? 'chip-on' : ''}`}>{seconds < 120 ? `${seconds} s` : `${seconds / 60} min`}</button>
          ))}
        </div>

        {draft.length === 0 && <p className="muted py-6 text-center">{t('noExercises')}</p>}
        <div className="space-y-3">
          {draft.map((exercise) => {
            const fields = isTimed(exercise.name) ? ['minutes'] : ['weight', 'reps']
            const unit = { minutes: 'min', weight: 'kg', reps: 'reps' }
            return (
              <div key={exercise.id} data-testid="exercise" className="rounded-xl border-2 border-gray-100 p-3 dark:border-slate-800">
                <div className="mb-3 flex items-start gap-1">
                  <div className="min-w-0 flex-1">
                    <ExerciseInput value={exercise.name} names={names} onChange={(name) => editExercise(exercise.id, (e) => ({ ...e, name }))} onCommit={(name) => commitName(exercise.id, name)} />
                  </div>
                  <button type="button" onClick={() => editDraft((list) => list.filter((e) => e.id !== exercise.id))} aria-label={`${t('delete')} ${exercise.name}`} className="btn-icon">✕</button>
                </div>
                {findExercise(exercise.name) && (
                  <button type="button" onClick={() => setGuide(findExercise(exercise.name))} className="btn-accent mb-3 w-full py-2 text-xs">{t('showMove')}</button>
                )}
                <NextTarget exercise={exercise} sessions={sessions} onApply={(sets) => editExercise(exercise.id, (e) => ({ ...e, sets: sets.map((s) => ({ ...s })) }))} />
                <div className="space-y-2">
                  <div aria-hidden="true" className="muted -mb-1 flex gap-2 pr-[4.75rem] text-center font-semibold">
                    <span className="w-4" />
                    {fields.map((field) => <span key={field} className="flex-1">{t(unit[field])}</span>)}
                  </div>
                  {exercise.sets.map((set, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <span className="muted w-4 font-bold">{index + 1}</span>
                      {fields.map((field) => (
                        <input key={field} aria-label={`${t(unit[field])} ${index + 1}`} type="number" inputMode="decimal" step="any" min="0" placeholder="0" value={set[field] || ''} onChange={(e) => editSet(exercise.id, index, field, e.target.value)} className="input flex-1 px-1 py-2 text-center" />
                      ))}
                      <button type="button" onClick={() => toggleDone(exercise.id, index, !set.done)} disabled={!fields.some((field) => set[field])} aria-pressed={Boolean(set.done)} aria-label={`${t('setDone')} ${index + 1}`} className={`h-10 w-10 shrink-0 rounded-xl font-bold ${set.done ? 'bg-emerald-600 text-white' : 'bg-gray-100 text-gray-400 dark:bg-slate-800'}`}>✓</button>
                      <button type="button" disabled={exercise.sets.length === 1} onClick={() => editExercise(exercise.id, (e) => ({ ...e, sets: e.sets.filter((_, i) => i !== index) }))} aria-label={`${t('removeSet')} ${index + 1}`} className="w-5 shrink-0 py-2 text-gray-400">−</button>
                    </div>
                  ))}
                </div>
                {/* Une nouvelle série reprend la précédente : souvent la même charge. */}
                <button type="button" onClick={() => editExercise(exercise.id, (e) => ({ ...e, sets: [...e.sets, { ...(e.sets.at(-1) ?? emptySet()), done: false }] }))} className="btn-soft mt-3 w-full py-2 text-xs">{t('addSet')}</button>
              </div>
            )
          })}
        </div>
        <div className="mt-4 flex flex-col gap-2">
          <button type="button" onClick={() => editDraft((list) => [...list, newExercise()])} className="btn-accent">{t('newExercise')}</button>
          {draft.length > 0 && <button type="button" onClick={finish} className="btn-success">{t('finishSession')}</button>}
        </div>
      </section>
      {/* Place pour le minuteur, qui cacherait le bouton de fin. */}
      {rest && <div className="h-14" />}
      {guide && <ExerciseGuide exercise={guide} onClose={() => setGuide(null)} />}
    </main>
  )
}

export default Sport
