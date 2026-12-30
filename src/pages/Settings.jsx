import { useState } from 'react'
import { Link } from 'react-router-dom'
import ImportButton from '../components/ImportButton'
import { buildBackup } from '../lib/backup'
import { toDateKey } from '../lib/dates'
import { saveTextFile } from '../lib/saveFile'
import { useStore } from '../store'
import { useT } from '../useT'

const GoalsForm = ({ goals }) => {
  const { t } = useT()
  const update = useStore((s) => s.update)
  const notify = useStore((s) => s.notify)
  const [form, setForm] = useState(goals)

  const submit = async (event) => {
    event.preventDefault()
    const next = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, Number(v)]))
    if (await update({ goals: next })) notify('goalsSaved')
  }

  return (
    <form onSubmit={submit} className="space-y-2">
      {['calories', 'protein', 'carbs', 'fat'].map((field) => (
        <label key={field} className="flex items-center justify-between text-sm font-semibold">
          {t(field)} ({field === 'calories' ? 'kcal' : 'g'})
          <input type="number" inputMode="numeric" min={field === 'calories' ? 1 : 0} max="10000" required value={form[field]} onChange={(e) => setForm({ ...form, [field]: e.target.value })} className="input w-24 py-2 text-center" />
        </label>
      ))}
      <button type="submit" className="btn-success w-full">{t('save')}</button>
    </form>
  )
}

const Settings = () => {
  const { t, lang } = useT()
  const { goals, dark, setDark, setLang, notify } = useStore()

  const exportData = async () => {
    try {
      const text = JSON.stringify(buildBackup(useStore.getState()), null, 2)
      if (await saveTextFile(`tracker-${toDateKey()}.json`, text)) notify('exportDone')
    } catch {
      notify('exportError')
    }
  }

  return (
    <main className="page">
      <h1 className="page-title">{t('navProfile')}</h1>

      <section className="card">
        <h2 className="card-title">{t('goals')}</h2>
        <GoalsForm key={JSON.stringify(goals)} goals={goals} />
        <Link to="/profile" className="btn-soft mt-2 block text-center">{t('recompute')}</Link>
      </section>

      <section className="card">
        <h2 className="card-title">{t('backup')}</h2>
        <p className="muted mb-3">{t('backupHelp')}</p>
        <div className="space-y-2">
          <button type="button" onClick={exportData} className="btn-accent w-full">{t('export')}</button>
          <ImportButton label={t('import')} className="btn-soft" />
        </div>
      </section>

      <section className="card space-y-4">
        <h2 className="card-title">{t('appearance')}</h2>
        <div className="flex items-center justify-between text-sm font-semibold">
          {t('darkMode')}
          <button type="button" role="switch" aria-checked={dark} aria-label={t('darkMode')} onClick={() => setDark(!dark)} className={`chip ${dark ? 'chip-on' : ''}`}>{t(dark ? 'enabled' : 'disabled')}</button>
        </div>
        <div className="flex items-center justify-between text-sm font-semibold">
          {t('language')}
          <div className="flex gap-2">
            {[['fr', 'Français'], ['en', 'English']].map(([id, name]) => (
              <button key={id} type="button" onClick={() => setLang(id)} aria-pressed={lang === id} className={`chip ${lang === id ? 'chip-on' : ''}`}>{name}</button>
            ))}
          </div>
        </div>
      </section>

      <section className="px-1">
        <h2 className="card-title mb-1">{t('sources')}</h2>
        <p className="muted">{t('sourcesText')}</p>
      </section>
    </main>
  )
}

export default Settings
