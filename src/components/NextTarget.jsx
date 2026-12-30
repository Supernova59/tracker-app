import { describeSets, nextTarget, sameSets } from '../lib/workout'
import { useT } from '../useT'

// Rappelle la dernière séance et propose l'étape suivante.
const NextTarget = ({ exercise, sessions, onApply }) => {
  const { t, n } = useT()
  const target = nextTarget(sessions, exercise.name)
  if (!target) return null
  const last = <p className="note">{t('lastTime', { sets: describeSets(target.last, (v) => n(v, 2), t('at')) })}</p>
  if (exercise.sets.some((s) => s.done)) return last
  const options = [{ sets: target.sets, text: t(`next_${target.kind}`, { n: n(target.step ?? 0, 1) }) }]
  if (target.moreReps) options.push({ sets: target.moreReps, text: t('next_reps') })

  return (
    <>
      {last}
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map(({ sets, text }) => {
          const on = sameSets(exercise.sets, sets)
          return <button key={text} type="button" onClick={() => onApply(on ? target.last : sets)} aria-pressed={on} className={`chip ${on ? 'chip-on' : ''}`}>{text}</button>
        })}
      </div>
    </>
  )
}

export default NextTarget
