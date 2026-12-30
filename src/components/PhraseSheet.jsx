import { ChevronLeft, Mic, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { buildCatalog } from '../lib/catalog'
import { addDays, formatDay, parseDay, toDateKey } from '../lib/dates'
import { addLines, frequentSources } from '../lib/journal'
import { canListen, listen } from '../lib/native'
import { mealMoment, MOMENTS, sumLines } from '../lib/nutrition'
import { buildIndex, parsePhrase } from '../lib/phrase'
import { PLATES } from '../moments'
import { useStore } from '../store'
import { useT } from '../useT'
import QuantityPanel from './QuantityPanel'
import Sheet from './Sheet'
import TeachSheet from './TeachSheet'

// Écris ou dicte ce que tu as mangé : la phrase devient des lignes, à vérifier avant d'ajouter.
const PhraseSheet = ({ date, today, onClose }) => {
  const { t, n, lang, quantity } = useT()
  const { meals, customDishes, customIngredients, words, updateWithUndo, notify } = useStore()
  const [text, setText] = useState('')
  const [voice, setVoice] = useState(false)
  // Corrections faites à la main, par position dans la phrase : ligne changée, ou null si retirée.
  const [fixes, setFixes] = useState({})
  const [editing, setEditing] = useState(null)
  const [teaching, setTeaching] = useState(null)

  useEffect(() => {
    canListen().then(setVoice)
  }, [])

  const index = useMemo(() => buildIndex(buildCatalog({ customDishes, customIngredients }), words), [customDishes, customIngredients, words])
  const usual = useMemo(() => new Map(frequentSources(meals, null, 60).map(({ key, amount }) => [key, amount])), [meals])
  const { items, unknown } = useMemo(() => parsePhrase(text, index, usual), [text, index, usual])

  const [now] = useState(() => mealMoment(new Date().getHours()))
  const lines = items.flatMap((item, i) => {
    const id = `${i}:${item.entry.key}:${item.amount}`
    if (fixes[id] === null) return []
    return [{ ...item, id, line: fixes[id] ?? item.entry.make(item.amount), day: item.daysAgo > 0 ? toDateKey(addDays(-item.daysAgo, parseDay(today))) : date, moment: item.moment ?? now }]
  })
  const groups = [...new Set(lines.map((l) => `${l.day}|${l.moment}`))]
    .sort((a, b) => a.slice(0, 10).localeCompare(b.slice(0, 10)) || MOMENTS.indexOf(a.slice(11)) - MOMENTS.indexOf(b.slice(11)))
    .map((key) => ({ key, day: key.slice(0, 10), moment: key.slice(11), lines: lines.filter((l) => `${l.day}|${l.moment}` === key) }))
  const total = sumLines(lines.map((l) => l.line)).calories
  const fix = (id, line) => setFixes({ ...fixes, [id]: line })

  const speak = async () => {
    try {
      const said = await listen()
      if (said) setText((before) => (before.trim() ? `${before.trim()}, ${said}` : said))
    } catch {
      notify('voiceError')
      setVoice(false)
    }
  }
  const save = () => {
    updateWithUndo((s) => ({ meals: groups.reduce((all, g) => addLines(all, g.day, g.moment, g.lines.map((l) => l.line)), s.meals) }), 'phraseAdded', { n: lines.length, kcal: n(total) })
    navigator.vibrate?.(12)
    onClose()
  }

  const edited = lines.find((l) => l.id === editing)
  if (edited)
    return (
      <Sheet key="quantity" title={edited.line.name} onClose={onClose} lead={<button type="button" onClick={() => setEditing(null)} aria-label={t('back')} className="btn-icon -ml-3"><ChevronLeft size={24} /></button>}>
        <QuantityPanel key={edited.line.name} line={edited.line} submitLabel={t('save')} onSubmit={(line) => { fix(edited.id, line); setEditing(null) }}>
          {edited.others.length > 0 && (
            <div>
              <p className="mb-1.5 text-sm font-semibold">{t('ratherThis')}</p>
              <div className="flex flex-wrap gap-2">
                {[{ entry: edited.entry, amount: edited.amount }, ...edited.others].filter(({ entry }) => entry.name !== edited.line.name).map(({ entry, amount }) => (
                  <button key={entry.key} type="button" onClick={() => fix(edited.id, entry.make(amount))} className="chip whitespace-normal py-1.5 text-left leading-tight">{entry.name}</button>
                ))}
              </div>
            </div>
          )}
        </QuantityPanel>
      </Sheet>
    )

  const dayName = (day) => (day === today ? '' : day === toDateKey(addDays(-1, parseDay(today))) ? `, ${t('yesterday').toLowerCase()}` : `, ${formatDay(day, lang, { weekday: 'long', day: 'numeric', month: 'long' })}`)

  return (
    <Sheet
      key="phrase"
      title={t('tellMeal')}
      onClose={onClose}
      tall
      footer={
        <div className="flex items-center justify-between gap-3">
          <span><span className="wide text-xl">{n(total)}</span> <span className="text-sm">kcal</span></span>
          <button type="button" onClick={save} disabled={lines.length === 0} className="btn-main">{t('addAll', { n: lines.length })}</button>
        </div>
      }
    >
      <div className="relative pt-1">
        <textarea
          data-autofocus
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t('tellPlaceholder')}
          aria-label={t('tellMeal')}
          className={`input resize-none ${voice ? 'pr-16' : ''}`}
        />
        {voice && <button type="button" onClick={speak} aria-label={t('dictate')} className="absolute bottom-3.5 right-2 flex h-12 w-12 items-center justify-center rounded-full bg-action text-white"><Mic size={22} /></button>}
      </div>
      {lines.length === 0 && <p className="note mt-2">{t(voice ? 'tellHelpVoice' : 'tellHelp')}</p>}

      <div aria-live="polite">
        {groups.map((group) => (
          <section key={group.key} className="mt-4">
            <h3 className="flex items-center gap-2.5 font-bold">
              <span aria-hidden="true" className={`h-5 w-2 rounded-sm ${PLATES[group.moment].fill}`} />
              {t(`meal_${group.moment}`)}{dayName(group.day)}
            </h3>
            <ul className="rows">
              {group.lines.map(({ id, line, guess }) => (
                <li key={id} className="flex items-center gap-1">
                  <button type="button" onClick={() => setEditing(id)} className="flex min-w-0 flex-1 items-center justify-between gap-3 py-2.5 text-left">
                    <span className="min-w-0">
                      <span className="block font-semibold leading-snug">{line.name}</span>
                      <span className="note">{quantity(line)}{guess && !fixes[id] ? `, ${t('toCheck')}` : ''}</span>
                    </span>
                    <span className="num shrink-0 text-sm">{n(line.calcCalories)}</span>
                  </button>
                  <button type="button" onClick={() => fix(id, null)} aria-label={t('deleteNamed', { name: line.name })} className="btn-icon"><X size={18} /></button>
                </li>
              ))}
            </ul>
          </section>
        ))}
        {unknown.length > 0 && (
          <div className="mt-4 rounded-lg bg-sunken p-3">
            <p className="text-sm font-semibold">{t('notUnderstood')}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {unknown.map((word) => <button key={word} type="button" onClick={() => setTeaching(word)} className="btn bg-surface text-sm">{word}</button>)}
            </div>
          </div>
        )}
      </div>
      {lines.length > 0 && <p className="note mt-4">{t('tellCheck')}</p>}
      {teaching && <TeachSheet word={teaching} onClose={() => setTeaching(null)} />}
    </Sheet>
  )
}

export default PhraseSheet
