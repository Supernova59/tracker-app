import { useMemo } from 'react'
import { goalAdjustment, weekSummary } from '../lib/report'
import { useStore } from '../store'
import { useT } from '../useT'
import { useToday } from '../useToday'

const Stat = ({ label, value, detail }) => (
  <div>
    <dt className="note">{label}</dt>
    <dd className="wide text-xl leading-tight">{value}</dd>
    <dd className="note">{detail}</dd>
  </div>
)

const useSigned = () => {
  const { n } = useT()
  return (value) => `${value > 0 ? '+' : ''}${n(value, 1)}`
}

const Adjustment = ({ result }) => {
  const { t, n } = useT()
  const signed = useSigned()
  const { goals, update, notify } = useStore()
  const apply = async () => {
    if (await update({ goals: result.goals })) notify('goalsSaved')
  }
  if (result.status === 'missing') {
    const { mealDays, weighIns, spanDays } = result.missing
    const parts = [mealDays > 0 && t('needMeals', { n: mealDays }), weighIns > 0 && t('needWeighIns', { n: weighIns }), spanDays > 0 && t('needSpan', { n: spanDays })]
    return <p className="note">{t('adjustMissing')} {parts.filter(Boolean).join(', ')}.</p>
  }
  if (result.status === 'profile') return <p className="note">{t('adjustProfile')}</p>
  if (result.status === 'unreliable') return <p className="note">{t('adjustUnreliable')}</p>
  return (
    <>
      <p>{t('realExpenditure', { kcal: n(result.expenditure), trend: signed(result.perWeek) })}</p>
      {result.status === 'ok' ? (
        <p className="note mt-1">{t('adjustOk')}</p>
      ) : (
        <button type="button" onClick={apply} className="btn-main mt-3 w-full">{t('adjustApply', { from: n(goals.calories), to: n(result.goals.calories) })}</button>
      )}
    </>
  )
}

const WeekReport = () => {
  const { t, n } = useT()
  const signed = useSigned()
  const today = useToday()
  const { meals, sessions, weight, profile, goals } = useStore()
  const noon = `${today}T12:00:00`
  const week = useMemo(() => weekSummary({ meals, sessions, weight }, new Date(noon)), [meals, sessions, weight, noon])
  const adjustment = useMemo(() => goalAdjustment({ meals, weight, profile, goals }, new Date(noon)), [meals, weight, profile, goals, noon])

  return (
    <>
      <section className="band">
        <h2 className="band-title mb-3">{t('week')}</h2>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-4">
          <Stat label={t('avgCalories')} value={week.calories === null ? '–' : n(week.calories)} detail={t('goalIs', { value: n(goals.calories) })} />
          <Stat label={t('avgProtein')} value={week.protein === null ? '–' : `${n(week.protein)} g`} detail={t('goalIs', { value: `${n(goals.protein)} g` })} />
          <Stat label={t('workouts')} value={week.sessions} detail={t('previousWeekCount', { n: week.previousSessions })} />
          <Stat label={t('weightTrend')} value={week.weightPerWeek === null ? '–' : `${signed(week.weightPerWeek)} kg`} detail={t(week.weightPerWeek === null ? 'needMoreWeight' : 'perWeek')} />
        </dl>
        <p className="note mt-3">{t(week.daysLogged === 0 ? 'noDaysLogged' : 'daysLogged', { n: week.daysLogged })}</p>
      </section>
      <section className="band">
        <h2 className="band-title mb-1">{t('realGoal')}</h2>
        <Adjustment result={adjustment} />
      </section>
    </>
  )
}

export default WeekReport
