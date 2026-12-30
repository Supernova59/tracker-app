import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ImportButton from '../components/ImportButton'
import { toDateKey } from '../lib/dates'
import { computeGoals, isUnderweight } from '../lib/nutrition'
import { useStore } from '../store'
import { useT } from '../useT'

const ACTIVITIES = [['activity_1', 1.2], ['activity_2', 1.375], ['activity_3', 1.55], ['activity_4', 1.725]]
const GOALS = ['lose', 'maintain', 'gain']
// La formule de calcul est prévue pour les adultes.
const NUMBERS = [['age', 18, 100, 1], ['weight', 30, 300, 0.1], ['height', 120, 230, 1]]

// Sert au premier lancement, puis depuis le profil pour recalculer les objectifs.
const Onboarding = () => {
  const { t } = useT()
  const navigate = useNavigate()
  const { onboarded, profile, weight, update, notify } = useStore()
  const lastWeight = [...weight].sort((a, b) => a.date.localeCompare(b.date)).at(-1)?.weight
  const [form, setForm] = useState({
    gender: 'male', age: '', height: '', activity: 1.2, goal: 'maintain', ...profile, weight: lastWeight ?? '',
  })
  const set = (field, value) => setForm({ ...form, [field]: value })

  const submit = async (event) => {
    event.preventDefault()
    const { weight: kg, ...rest } = {
      ...form, age: Number(form.age), height: Number(form.height), weight: Number(form.weight), activity: Number(form.activity),
    }
    const date = toDateKey()
    const saved = await update((s) => ({
      profile: rest,
      goals: computeGoals({ ...rest, weight: kg }),
      weight: kg === lastWeight ? s.weight : [...s.weight.filter((w) => w.date !== date), { date, weight: kg }],
      onboarded: true,
    }))
    if (saved && onboarded) notify('goalsSaved')
    navigate(onboarded ? '/settings' : '/')
  }

  return (
    <main className="page">
      <div className="pt-6 text-center">
        <p aria-hidden="true" className="text-4xl">🎯</p>
        <h1 className="page-title mt-2">{t('profileTitle')}</h1>
        <p className="muted">{t('profileHelp')}</p>
      </div>
      <form onSubmit={submit} className="card space-y-4">
        <div className="flex gap-2">
          {['male', 'female'].map((g) => (
            <button key={g} type="button" onClick={() => set('gender', g)} aria-pressed={form.gender === g} className={`flex-1 ${form.gender === g ? 'btn-primary' : 'btn-soft'}`}>{t(g)}</button>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-2">
          {NUMBERS.map(([field, min, max, step]) => (
            <label key={field} className="muted font-semibold">
              {t(field)}
              <input type="number" inputMode="decimal" min={min} max={max} step={step} required value={form[field]} onChange={(e) => set(field, e.target.value)} className="input mt-1 text-center" />
            </label>
          ))}
        </div>
        <label className="muted block font-semibold">
          {t('activity')}
          <select value={form.activity} onChange={(e) => set('activity', e.target.value)} className="input mt-1">
            {ACTIVITIES.map(([key, value]) => <option key={key} value={value}>{t(key)}</option>)}
          </select>
        </label>
        <label className="muted block font-semibold">
          {t('goal')}
          <select value={form.goal} onChange={(e) => set('goal', e.target.value)} className="input mt-1">
            {GOALS.map((g) => <option key={g} value={g}>{t(`goal_${g}`)}</option>)}
          </select>
        </label>
        {form.goal === 'lose' && isUnderweight({ weight: Number(form.weight), height: Number(form.height) }) && (
          <p className="text-sm text-amber-700 dark:text-amber-400">{t('underweight')}</p>
        )}
        <button type="submit" className="btn-success w-full">{t('computeGoals')}</button>
      </form>
      {!onboarded && <ImportButton label={t('haveBackup')} className="btn-soft" confirm={false} />}
    </main>
  )
}

export default Onboarding
