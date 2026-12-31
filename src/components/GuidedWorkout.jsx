import { Check, ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { MOVES } from '../data/moves'
import { formatClock } from '../lib/dates'
import { keepAwake } from '../lib/native'
import { currentStep, describeSets, fieldOf, fieldsFor, findExercise, lastSetsFor, suggestedSet, weightStep } from '../lib/workout'
import { useStore } from '../store'
import { useT } from '../useT'
import ExerciseFigure from './ExerciseFigure'
import Sheet from './Sheet'

const useNow = (running) => {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!running) return
    const timer = setInterval(() => setNow(Date.now()), 100)
    return () => clearInterval(timer)
  }, [running])
  return now
}

const Stepper = ({ value, step, label, onChange }) => {
  const { t, n } = useT()
  const change = (by) => {
    onChange(Math.max(0, Math.min(9999, Math.round((value + by) * 100) / 100)))
    navigator.vibrate?.(6)
  }
  const round = 'flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-sunken active:bg-line'
  return (
    <div role="group" aria-label={label} className="flex items-center justify-between gap-2">
      <button type="button" onClick={() => change(-step)} disabled={value <= 0} aria-label={t('lessOf', { name: label })} className={round}><Minus size={24} /></button>
      <p aria-live="polite" className="min-w-0 text-center"><span className="wide text-4xl tabular-nums">{n(value, 2)}</span> <span className="text-muted">{label}</span></p>
      <button type="button" onClick={() => change(step)} aria-label={t('moreOf', { name: label })} className={round}><Plus size={24} /></button>
    </div>
  )
}

const READY_MS = 3000

// Chrono de gainage : trois secondes pour se placer, puis on tient. Vibre à l'objectif.
const HoldTimer = ({ target, onDone }) => {
  const { t } = useT()
  const [startedAt, setStartedAt] = useState(null)
  const now = useNow(startedAt !== null)
  const elapsed = startedAt === null ? 0 : (Math.max(now, startedAt) - startedAt - READY_MS) / 1000
  const reached = elapsed >= target

  useEffect(() => {
    if (reached) navigator.vibrate?.([300, 150, 300])
  }, [reached])

  if (startedAt === null) return <button type="button" onClick={() => setStartedAt(Date.now())} className="btn-main min-h-[3.75rem] w-full text-lg">{t('startHold')}</button>
  const ready = elapsed < 0
  return (
    <div className="text-center">
      <p role="timer" className="wide text-6xl tabular-nums">{ready ? Math.ceil(-elapsed) : formatClock(elapsed)}</p>
      <p className="note mt-1">{ready ? t('getReady') : reached ? t('goalReached') : t('holdGoal', { n: target })}</p>
      <div aria-hidden="true" className="mt-3 h-2 overflow-hidden rounded-full bg-line"><div className="h-full bg-plate-green" style={{ width: `${Math.max(0, Math.min(1, elapsed / target)) * 100}%` }} /></div>
      <button type="button" onClick={() => (ready ? setStartedAt(null) : onDone(Math.max(1, Math.floor(elapsed))))} className="btn-main mt-4 min-h-[3.75rem] w-full text-lg">{t(ready ? 'cancel' : 'stopHold')}</button>
    </div>
  )
}

const RestPanel = ({ rest, next }) => {
  const { t } = useT()
  const { extendRest, stopRest } = useStore()
  const now = useNow(true)
  const left = Math.max(0, (rest.endsAt - now) / 1000)
  return (
    <div className="text-center">
      <p className="text-sm text-muted">{t('rest')}</p>
      <p role="timer" aria-label={t('rest')} className="wide text-7xl tabular-nums">{formatClock(Math.ceil(left))}</p>
      <div aria-hidden="true" className="mt-3 h-2 overflow-hidden rounded-full bg-line"><div className="h-full bg-plate-green" style={{ width: `${Math.min(1, left / rest.total) * 100}%` }} /></div>
      <p className="mt-3 text-sm">{t('upNext', { name: next })}</p>
      <div className="mt-4 flex gap-2">
        <button type="button" onClick={() => extendRest(15)} className="btn-soft min-h-[3.75rem] flex-1">+15 s</button>
        <button type="button" onClick={stopRest} className="btn-main min-h-[3.75rem] flex-[2] text-lg">{t('goAgain')}</button>
      </div>
    </div>
  )
}

const UNIT = { minutes: 'min', seconds: 's', weight: 'kg', reps: 'reps' }

// Une chose à la fois : le geste en grand, la série à faire, puis le repos.
const GuidedWorkout = ({ exercises, sessions, onChange, onFinish, onClose }) => {
  const { t, n } = useT()
  const { rest, startRest } = useStore()
  const [chosen, setChosen] = useState(null)
  useEffect(() => keepAwake(), [])

  const step = currentStep(exercises, chosen)
  const title = step ? t('exerciseOf', { n: step.index + 1, total: exercises.length }) : t('allDone')
  if (!step)
    return (
      <Sheet full title={title} onClose={onClose}>
        <div className="flex h-full flex-col items-center justify-center text-center">
          <p className="wide text-2xl">{t('allDoneTitle')}</p>
          <p className="mt-2 text-muted">{t('allDoneText')}</p>
          <button type="button" onClick={onFinish} className="btn-main mt-6 min-h-[3.75rem] w-full text-lg">{t('finishTitleShort')}</button>
        </div>
      </Sheet>
    )

  const { exercise, index, setIndex } = step
  const known = findExercise(exercise.name)
  const last = lastSetsFor(sessions, exercise.name)
  const set = setIndex === null ? null : suggestedSet(exercise, setIndex)
  const holding = fieldOf(exercise.name) === 'seconds'
  const write = (change) => onChange({ ...exercise, sets: exercise.sets.map((s, i) => (i === setIndex ? { ...set, ...change } : s)) })
  const complete = (change = {}) => {
    write({ ...change, done: true })
    navigator.vibrate?.(15)
    // Dernière série de l'exercice : la suite s'enchaîne toute seule.
    if (setIndex === exercise.sets.length - 1) setChosen(null)
    const remaining = exercises.some((e) => e.sets.some((s, i) => !s.done && !(e.id === exercise.id && i === setIndex)))
    if (remaining) startRest()
  }
  const go = (by) => setChosen(exercises[index + by].id)
  const arrow = 'btn-icon disabled:opacity-25'

  return (
    <Sheet
      full
      title={title}
      onClose={onClose}
      footer={
        rest ? <RestPanel rest={rest} next={setIndex === null ? exercise.name : t('nextSet', { name: exercise.name, n: setIndex + 1 })} /> : set === null ? (
          <button type="button" onClick={() => setChosen(null)} className="btn-main min-h-[3.75rem] w-full text-lg">{t('continueNext')}</button>
        ) : holding ? (
          <HoldTimer key={`${exercise.id}:${setIndex}`} target={set.seconds || 30} onDone={(seconds) => complete({ seconds })} />
        ) : (
          <button type="button" onClick={() => complete()} disabled={!fieldsFor(exercise.name).some((f) => set[f])} className="btn-main min-h-[3.75rem] w-full text-lg"><Check size={24} strokeWidth={3} aria-hidden="true" />{t('setFinished')}</button>
        )
      }
    >
      {known && <ExerciseFigure key={known.id} move={MOVES[known.id]} id={known.id} label={exercise.name} />}
      <div className="mt-3 flex items-center gap-1">
        <button type="button" onClick={() => go(-1)} disabled={index === 0} aria-label={t('previousExercise')} className={`${arrow} -ml-3`}><ChevronLeft size={26} /></button>
        <div className="min-w-0 flex-1 text-center">
          <h3 className="text-xl font-bold leading-tight">{exercise.name}</h3>
          <p className="text-muted">{setIndex === null ? t('exerciseDone') : t('setOf', { n: setIndex + 1, total: exercise.sets.length })}</p>
        </div>
        <button type="button" onClick={() => go(1)} disabled={index === exercises.length - 1} aria-label={t('nextExercise')} className={`${arrow} -mr-3`}><ChevronRight size={26} /></button>
      </div>
      <ol aria-hidden="true" className="mt-3 flex justify-center gap-2">
        {exercise.sets.map((s, i) => <li key={i} className={`h-2.5 w-8 rounded-full ${s.done ? 'bg-plate-green' : i === setIndex ? 'bg-ink' : 'bg-line'}`} />)}
      </ol>
      {set && !rest && (
        <div className="mt-5 space-y-3">
          {fieldsFor(exercise.name).map((field) => (
            <Stepper key={field} value={set[field] || 0} step={field === 'weight' ? weightStep(exercise.name) : field === 'seconds' ? 5 : 1} label={t(UNIT[field])} onChange={(value) => write({ [field]: value })} />
          ))}
        </div>
      )}
      {last && <p className="note mt-4 text-center">{t('lastTime', { sets: describeSets(last, (v) => n(v, 2), t('at')) })}</p>}
    </Sheet>
  )
}

export default GuidedWorkout
