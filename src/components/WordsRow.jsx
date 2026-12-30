import { X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { buildCatalog } from '../lib/catalog'
import { useStore } from '../store'
import { useT } from '../useT'
import Sheet from './Sheet'

// Mots appris, pour pouvoir revenir sur une erreur.
const WordsRow = () => {
  const { t } = useT()
  const { words, customDishes, customIngredients, updateWithUndo } = useStore()
  const [open, setOpen] = useState(false)
  const names = useMemo(() => new Map(buildCatalog({ customDishes, customIngredients }).map((e) => [e.key, e.name])), [customDishes, customIngredients])
  const list = Object.entries(words).sort(([a], [b]) => a.localeCompare(b, 'fr'))
  if (list.length === 0 && !open) return null

  const forget = (word) => updateWithUndo((s) => ({ words: Object.fromEntries(Object.entries(s.words).filter(([w]) => w !== word)) }), 'deleted', { name: word })
  return (
    <div className="py-1.5">
      <button type="button" onClick={() => setOpen(true)} className="btn-text -ml-2">{t('learnedWords', { n: list.length })}</button>
      {open && (
        <Sheet title={t('learnedTitle')} onClose={() => setOpen(false)}>
          <ul className="rows">
            {list.map(([word, key]) => (
              <li key={word} className="flex items-center gap-2 py-1">
                <span className="min-w-0 flex-1"><b>{word}</b> <span className="note">{key === null ? t('wordSkipped') : names.get(key) ?? t('wordGone')}</span></span>
                <button type="button" onClick={() => forget(word)} aria-label={t('deleteNamed', { name: word })} className="btn-icon"><X size={18} /></button>
              </li>
            ))}
          </ul>
        </Sheet>
      )}
    </div>
  )
}

export default WordsRow
