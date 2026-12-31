import { Copy, Ellipsis, Plus } from 'lucide-react'
import { useState } from 'react'
import { copyMeal, replaceLine } from '../lib/journal'
import { copyLines, newId } from '../lib/nutrition'
import { PLATES } from '../moments'
import { useStore } from '../store'
import { useT } from '../useT'
import QuantityPanel from './QuantityPanel'
import Sheet from './Sheet'

const FavoriteForm = ({ meal, onClose }) => {
  const { t } = useT()
  const { update, notify } = useStore()
  const [name, setName] = useState('')
  const submit = (event) => {
    event.preventDefault()
    if (!name.trim()) return
    update((s) => ({ recipes: [...s.recipes, { id: newId(), name: name.trim(), ingredients: copyLines(meal.ingredients) }] }))
    notify('favoriteSaved')
    onClose()
  }
  return (
    <Sheet title={t('saveFavorite')} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm font-semibold">
          {t('favoriteName')}
          <input autoFocus required value={name} onChange={(e) => setName(e.target.value)} className="input mt-1" />
        </label>
        <button type="submit" className="btn-main w-full">{t('save')}</button>
      </form>
    </Sheet>
  )
}

// Un moment de la journée : ses aliments, et de quoi en ajouter.
const MealSlot = ({ moment, meal, previous, date, today, onAdd }) => {
  const { t, n, quantity } = useT()
  const { update, updateWithUndo, notify } = useStore()
  const [editing, setEditing] = useState(null)
  const [menu, setMenu] = useState(null)
  const name = t(`meal_${moment}`)

  const removeLine = (line) => {
    setEditing(null)
    updateWithUndo((s) => ({ meals: replaceLine(s.meals, line.uniqueId, null) }), 'deleted', { name: line.name })
  }
  const saveLine = (line) => {
    setEditing(null)
    update((s) => ({ meals: replaceLine(s.meals, line.uniqueId, line) }))
  }
  const copyFrom = (source, target, message) => {
    setMenu(null)
    update((s) => ({ meals: copyMeal(s.meals, source, target) }))
    notify(message)
  }
  const clear = () => {
    setMenu(null)
    updateWithUndo((s) => ({ meals: s.meals.filter((m) => m.id !== meal.id) }), 'deleted', { name })
  }

  return (
    <section aria-label={name} className="px-4 py-3">
      <div className="flex min-h-[2.75rem] items-center gap-3">
        <span aria-hidden="true" className={`h-7 w-2.5 rounded-[3px] ${PLATES[moment].fill}`} />
        <h2 className="band-title flex-1">{name}</h2>
        {meal && (
          <>
            <span className="num">{n(meal.totals.calories)} <span className="text-sm font-normal text-muted">kcal</span></span>
            <button type="button" onClick={() => setMenu('open')} aria-label={t('mealOptions', { meal: name })} className="btn-icon -mx-1"><Ellipsis size={20} /></button>
          </>
        )}
        <button type="button" onClick={onAdd} aria-label={t('addTo', { meal: name.toLowerCase() })} className="btn-icon bg-action text-white active:bg-action"><Plus size={24} /></button>
      </div>
      {meal ? (
        <ul className="ml-[1.4rem]">
          {meal.ingredients.map((line) => (
            <li key={line.uniqueId}>
              <button type="button" onClick={() => setEditing(line)} className="flex min-h-[2.75rem] w-full items-center justify-between gap-3 py-1.5 text-left">
                <span className="min-w-0">
                  <span className="block leading-snug">{line.name || t('estimated')}</span>
                  <span className="note">{quantity(line)}</span>
                </span>
                <span className="num shrink-0 pr-1 text-sm">{n(line.calcCalories)}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        previous && (
          <button type="button" onClick={() => copyFrom(previous, date, 'mealCopied')} className="ml-[1.4rem] flex min-h-[2.75rem] items-center gap-2 text-left text-sm font-semibold text-link">
            <Copy size={16} aria-hidden="true" className="shrink-0" />
            {t('sameAsBefore', { kcal: n(previous.totals.calories) })}
          </button>
        )
      )}

      {editing && (
        <Sheet title={editing.name || t('estimated')} onClose={() => setEditing(null)}>
          <QuantityPanel line={editing} submitLabel={t('save')} onSubmit={saveLine}>
            <button type="button" onClick={() => removeLine(editing)} className="btn-text -ml-2">{t('removeFromMeal')}</button>
          </QuantityPanel>
        </Sheet>
      )}
      {menu === 'open' && (
        <Sheet title={name} onClose={() => setMenu(null)}>
          <div className="flex flex-col items-start">
            <button type="button" onClick={() => setMenu('favorite')} className="btn-text -ml-2">{t('saveFavorite')}</button>
            {date !== today && <button type="button" onClick={() => copyFrom(meal, today, 'copiedToday')} className="btn-text -ml-2">{t('repeatToday')}</button>}
            <button type="button" onClick={clear} className="btn-text -ml-2">{t('clearMeal')}</button>
          </div>
        </Sheet>
      )}
      {menu === 'favorite' && <FavoriteForm meal={meal} onClose={() => setMenu(null)} />}
    </section>
  )
}

export default MealSlot
