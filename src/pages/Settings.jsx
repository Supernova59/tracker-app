import { LayoutGrid } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import ImportButton from '../components/ImportButton'
import UpdateRow from '../components/UpdateRow'
import WordsRow from '../components/WordsRow'
import { buildBackup } from '../lib/backup'
import { formatDay, toDateKey } from '../lib/dates'
import { isNative, pinWidget } from '../lib/native'
import { saveTextFile } from '../lib/saveFile'
import { useStore } from '../store'
import { useT } from '../useT'

const FIELDS = ['calories', 'protein', 'carbs', 'fat']

const GoalsForm = ({ goals }) => {
  const { t } = useT()
  const { update, notify } = useStore()
  const [form, setForm] = useState(goals)
  const dirty = FIELDS.some((f) => Number(form[f]) !== goals[f])

  const submit = async (event) => {
    event.preventDefault()
    if (await update({ goals: Object.fromEntries(FIELDS.map((f) => [f, Number(form[f])])) })) notify('goalsSaved')
  }

  return (
    <form onSubmit={submit}>
      <div className="grid grid-cols-2 gap-3">
        {FIELDS.map((field) => (
          <label key={field} className="text-sm font-semibold">
            {t(field)} ({field === 'calories' ? 'kcal' : 'g'})
            <input type="number" inputMode="numeric" min={field === 'calories' ? 1 : 0} max="10000" required value={form[field]} onChange={(e) => setForm({ ...form, [field]: e.target.value })} className="input num mt-1" />
          </label>
        ))}
      </div>
      {dirty && <button type="submit" className="btn-main mt-3 w-full">{t('save')}</button>}
    </form>
  )
}

const Choice = ({ label, options, value, onChange }) => (
  <div role="group" aria-label={label} className="flex min-h-[3.25rem] flex-wrap items-center justify-between gap-2 py-1.5">
    <span>{label}</span>
    <div className="flex gap-1.5">
      {options.map(([id, name]) => (
        <button key={id} type="button" onClick={() => onChange(id)} aria-pressed={value === id} className={`chip ${value === id ? 'chip-on' : ''}`}>{name}</button>
      ))}
    </div>
  </div>
)

const Settings = () => {
  const { t, n, lang } = useT()
  const { goals, profile, weight, theme, setTheme, setLang, notify, autoBackupAt } = useStore()
  const lastWeight = [...weight].sort((a, b) => a.date.localeCompare(b.date)).at(-1)?.weight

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
      <div className="page-head"><h1 className="page-title">{t('navProfile')}</h1></div>

      <section className="band">
        <h2 className="band-title mb-3">{t('goals')}</h2>
        <GoalsForm key={JSON.stringify(goals)} goals={goals} />
        <Link to="/profile" className="btn-soft mt-4 w-full">{t('recompute')}</Link>
        {profile?.height && lastWeight && <p className="note mt-2">{t('profileSummary', { height: n(profile.height), weight: n(lastWeight, 1) })}</p>}
      </section>

      <section className="band">
        <h2 className="band-title mb-1">{t('backup')}</h2>
        <p className="note mb-3">{t(isNative ? 'backupHelpNative' : 'backupHelp')}</p>
        {isNative && autoBackupAt && <p className="note mb-3">{t('lastAutoBackup', { date: formatDay(toDateKey(new Date(autoBackupAt)), lang, { day: 'numeric', month: 'long' }) })}</p>}
        <div className="grid gap-2">
          <button type="button" onClick={exportData} className="btn-soft">{t('export')}</button>
          <ImportButton label={t('import')} className="btn-soft" />
        </div>
      </section>

      <section className="band rows py-2">
        <Choice label={t('appearance')} value={theme} onChange={setTheme} options={[['auto', t('themeAuto')], ['light', t('themeLight')], ['dark', t('themeDark')]]} />
        <Choice label={t('language')} value={lang} onChange={setLang} options={[['fr', 'Français'], ['en', 'English']]} />
        <WordsRow />
        {isNative && (
          <div className="py-1.5">
            <button type="button" onClick={async () => { if (!(await pinWidget().catch(() => false))) notify('widgetHelp') }} className="btn-text -ml-2 text-left"><LayoutGrid size={18} aria-hidden="true" />{t('addWidget')}</button>
          </div>
        )}
        {isNative && <UpdateRow />}
      </section>

      <section className="px-4 pt-2">
        <p className="note">{t('sourcesText')}</p>
        <p className="note mt-2">{t('version', { v: __APP_VERSION__, date: new Date(__BUILT_AT__).toLocaleString(lang === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) })}</p>
      </section>
    </main>
  )
}

export default Settings
