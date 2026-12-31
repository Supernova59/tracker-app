import { ChevronLeft } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ImportButton from '../components/ImportButton'
import MovingFigure from '../components/MovingFigure'
import { MOVES } from '../data/moves'
import { toDateKey } from '../lib/dates'
import { computeGoals, isUnderweight } from '../lib/nutrition'
import { useStore } from '../store'
import { useT } from '../useT'

const ACTIVITIES = [['activity_1', 1.2], ['activity_2', 1.375], ['activity_3', 1.55], ['activity_4', 1.725]]
const GOALS = ['lose', 'maintain', 'gain']
// La formule de calcul est prévue pour les adultes.
const NUMBERS = [['age', 18, 100, 1], ['weight', 30, 300, 0.1], ['height', 120, 230, 1]]
const WALK = 18

// Sert au premier lancement, puis depuis le profil pour recalculer les objectifs.
const Onboarding = () => {
  const { t, n } = useT()
  const navigate = useNavigate()
  const { onboarded, profile, weight, update, notify } = useStore()
  const lastWeight = [...weight].sort((a, b) => a.date.localeCompare(b.date)).at(-1)?.weight
  const [form, setForm] = useState({ gender: 'male', age: '', height: '', activity: 1.375, goal: 'maintain', ...profile, weight: lastWeight ?? '' })
  const set = (field, value) => setForm({ ...form, [field]: value })

  const values = { ...form, age: Number(form.age), height: Number(form.height), weight: Number(form.weight), activity: Number(form.activity) }
  const complete = NUMBERS.every(([field, min, max]) => values[field] >= min && values[field] <= max)
  const preview = complete ? computeGoals(values) : null

  const submit = async (event) => {
    event.preventDefault()
    const { weight: kg, ...rest } = values
    const date = toDateKey()
    const saved = await update((s) => ({
      profile: rest,
      goals: computeGoals(values),
      weight: kg === lastWeight ? s.weight : [...s.weight.filter((w) => w.date !== date), { date, weight: kg }],
      onboarded: true,
    }))
    if (saved && onboarded) notify('goalsSaved')
    navigate(onboarded ? '/settings' : '/')
  }

  return (
    <main className={`page ${onboarded ? '' : 'pb-6'}`}>
      <div className="bg-surface px-4 pb-4">
        {onboarded ? (
          <div className="page-head -mx-4">
            <button type="button" onClick={() => navigate('/settings')} aria-label={t('back')} className="btn-icon -ml-3"><ChevronLeft size={24} /></button>
            <h1 className="page-title">{t('profileTitle')}</h1>
          </div>
        ) : (
          <>
            <MovingFigure move={MOVES[WALK]} id={WALK} label={t('turnFigure', { name: t('walker') })} className="h-52" />
            <h1 className="page-title mt-3">{t('welcomeTitle')}</h1>
            <p className="mt-1 text-muted">{t('welcomeText')}</p>
          </>
        )}
      </div>
      <form onSubmit={submit} className="band space-y-5">
        <div role="group" aria-label={t('sex')} className="flex gap-2">
          {['male', 'female'].map((g) => (
            <button key={g} type="button" onClick={() => set('gender', g)} aria-pressed={form.gender === g} className={`btn flex-1 ${form.gender === g ? 'bg-ink text-surface' : 'bg-sunken'}`}>{t(g)}</button>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-3">
          {NUMBERS.map(([field, min, max, step]) => (
            <label key={field} className="text-sm font-semibold">
              {t(field)}
              <input type="number" inputMode="decimal" min={min} max={max} step={step} required value={form[field]} onChange={(e) => set(field, e.target.value)} className="input num mt-1" />
            </label>
          ))}
        </div>
        <label className="block text-sm font-semibold">
          {t('activity')}
          <select value={form.activity} onChange={(e) => set('activity', e.target.value)} className="input mt-1">
            {ACTIVITIES.map(([key, value]) => <option key={key} value={value}>{t(key)}</option>)}
          </select>
        </label>
        <div role="group" aria-label={t('goal')}>
          <p className="mb-1 text-sm font-semibold">{t('goal')}</p>
          <div className="flex gap-2">
            {GOALS.map((g) => (
              <button key={g} type="button" onClick={() => set('goal', g)} aria-pressed={form.goal === g} className={`btn flex-1 px-1 text-sm ${form.goal === g ? 'bg-ink text-surface' : 'bg-sunken'}`}>{t(`goal_${g}`)}</button>
            ))}
          </div>
        </div>
        {form.goal === 'lose' && isUnderweight(values) && <p className="font-semibold">{t('underweight')}</p>}
        {preview && (
          <p>
            <span className="wide text-3xl">{n(preview.calories)}</span> {t('kcalPerDay')}
            <span className="note block">{t('goalDetail', { p: preview.protein, c: preview.carbs, f: preview.fat })}</span>
          </p>
        )}
        <button type="submit" className="btn-main w-full">{t(onboarded ? 'save' : 'begin')}</button>
      </form>
      {!onboarded && <div className="px-4 pt-1"><ImportButton label={t('haveBackup')} className="btn-text w-full" confirm={false} /></div>}
    </main>
  )
}

export default Onboarding
