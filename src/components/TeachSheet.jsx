import { Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { buildCatalog } from '../lib/catalog'
import { matches } from '../lib/text'
import { useStore } from '../store'
import { useT } from '../useT'
import DishForm from './DishForm'
import Sheet from './Sheet'

// Montre une fois à l'app ce que veut dire un mot : elle s'en souviendra.
const TeachSheet = ({ word, onClose }) => {
  const { t } = useT()
  const { customDishes, customIngredients, update, updateWithUndo } = useStore()
  const [query, setQuery] = useState('')
  const [creating, setCreating] = useState(false)
  const catalog = useMemo(() => buildCatalog({ customDishes, customIngredients }), [customDishes, customIngredients])
  const text = query.trim()
  const found = text ? catalog.filter((e) => matches(e.name, text)).slice(0, 30) : []

  const learn = (key) => {
    updateWithUndo((s) => ({ words: { ...s.words, [word]: key } }), key === null ? 'wordIgnored' : 'wordLearned', { word })
    onClose()
  }

  return (
    <Sheet title={t('teachTitle', { word })} onClose={onClose} tall>
      <label className="relative block pt-1">
        <Search size={18} aria-hidden="true" className="absolute left-3 top-[1.65rem] -translate-y-1/2 text-muted" />
        <input data-autofocus type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('searchAll')} aria-label={t('searchAll')} className="input pl-10" />
      </label>
      {!text && <p className="note mt-2">{t('teachHelp')}</p>}
      <ul className="rows mt-1">
        {found.map((entry) => (
          <li key={entry.key}><button type="button" onClick={() => learn(entry.key)} className="min-h-[3rem] w-full py-2 text-left font-semibold">{entry.name}</button></li>
        ))}
      </ul>
      {text && found.length === 0 && <p className="note py-4">{t('noResult')}</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={() => setCreating(true)} className="btn-soft">{t('createDish')}</button>
        <button type="button" onClick={() => learn(null)} className="btn-soft">{t('ignoreWord')}</button>
      </div>
      {creating && (
        <DishForm
          name={word}
          onClose={() => setCreating(false)}
          onSave={(dish) => {
            update((s) => ({ customDishes: [...s.customDishes, dish], words: { ...s.words, [word]: `dish:${dish.id}` } }))
            onClose()
          }}
        />
      )}
    </Sheet>
  )
}

export default TeachSheet
