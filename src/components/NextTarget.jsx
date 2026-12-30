import { describeSets, nextTarget, sameSets } from '../lib/workout'
import { useT } from '../useT'

// Rappelle la dernière séance et propose l'étape suivante.
const NextTarget = ({ exercise, sessions, onApply }) => {
  const { t } = useT()
  const target = nextTarget(sessions, exercise.name)
  if (!target || exercise.sets.some((s) => s.done)) return null
  const options = [{ sets: target.sets, text: t(`next_${target.kind}`, { n: target.step }) }]
  if (target.moreReps) options.push({ sets: target.moreReps, text: t('next_reps') })

  return (
    <div className="mb-3 rounded-xl bg-emerald-50 p-3 dark:bg-emerald-950/40">
      <p className="text-xs text-emerald-900 dark:text-emerald-200">{t('lastTime', { sets: describeSets(target.last) })}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map(({ sets, text }) => {
          const on = sameSets(exercise.sets, sets)
          return (
            <button key={text} type="button" onClick={() => onApply(sets)} aria-pressed={on} className={`rounded-full px-3 py-2 text-xs font-bold ${on ? 'bg-emerald-600 text-white' : 'bg-white text-emerald-800 dark:bg-slate-900 dark:text-emerald-300'}`}>
              {text}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default NextTarget
