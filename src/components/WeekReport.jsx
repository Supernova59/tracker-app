import { useMemo } from 'react'
import { goalAdjustment, weekSummary } from '../lib/report'
import { useStore } from '../store'
import { useT } from '../useT'
import { useToday } from '../useToday'

const signed = (n) => `${n > 0 ? '+' : ''}${n}`

const Tile = ({ label, value, detail }) => (
  <div className="rounded-xl bg-gray-50 p-3 dark:bg-slate-800/50">
    <p className="muted">{label}</p>
    <p className="text-lg font-black">{value}</p>
    <p className="muted">{detail}</p>
  </div>
)

const Adjustment = ({ result }) => {
  const { t } = useT()
  const { goals, update, notify } = useStore()
  const apply = async () => {
    if (await update({ goals: result.goals })) notify('goalsSaved')
  }
  if (result.status === 'missing') {
    const { mealDays, weighIns, spanDays } = result.missing
    const parts = [mealDays > 0 && t('needMeals', { n: mealDays }), weighIns > 0 && t('needWeighIns', { n: weighIns }), spanDays > 0 && t('needSpan', { n: spanDays })]
    return <p className="muted">{t('adjustMissing')} {parts.filter(Boolean).join(', ')}.</p>
  }
  if (result.status === 'profile') return <p className="muted">{t('adjustProfile')}</p>
  if (result.status === 'unreliable') return <p className="muted">{t('adjustUnreliable')}</p>
  return (
    <>
      <p className="text-sm">{t('realExpenditure', { kcal: result.expenditure, trend: signed(result.perWeek) })}</p>
      {result.status === 'ok' ? (
        <p className="muted mt-1">{t('adjustOk')}</p>
      ) : (
        <button type="button" onClick={apply} className="btn-accent mt-3 w-full">{t('adjustApply', { from: goals.calories, to: result.goals.calories })}</button>
      )}
    </>
  )
}

const WeekReport = () => {
  const { t } = useT()
  const today = useToday()
  const { meals, sessions, weight, profile, goals } = useStore()
  const week = useMemo(() => weekSummary({ meals, sessions, weight }, new Date(`${today}T12:00:00`)), [meals, sessions, weight, today])
  const adjustment = useMemo(() => goalAdjustment({ meals, weight, profile, goals }, new Date(`${today}T12:00:00`)), [meals, weight, profile, goals, today])

  return (
    <section className="card">
      <h2 className="card-title">{t('week')}</h2>
      <div className="grid grid-cols-2 gap-2">
        <Tile label={t('avgCalories')} value={week.calories === null ? '–' : `${week.calories} kcal`} detail={t('goalIs', { value: `${goals.calories} kcal` })} />
        <Tile label={t('avgProtein')} value={week.protein === null ? '–' : `${week.protein} g`} detail={t('goalIs', { value: `${goals.protein} g` })} />
        <Tile label={t('workouts')} value={week.sessions} detail={t('previousWeek', { n: week.previousSessions })} />
        <Tile label={t('weightTrend')} value={week.weightPerWeek === null ? '–' : `${signed(week.weightPerWeek)} kg`} detail={t(week.weightPerWeek === null ? 'needMoreWeight' : 'perWeek')} />
      </div>
      <p className="muted mt-2">{t('daysLogged', { n: week.daysLogged })}</p>
      <h3 className="mb-1 mt-4 text-sm font-bold">{t('realGoal')}</h3>
      <Adjustment result={adjustment} />
    </section>
  )
}

export default WeekReport
