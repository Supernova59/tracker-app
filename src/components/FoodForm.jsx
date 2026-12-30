import { useState } from 'react'
import { FOOD_CATEGORIES } from '../data/ingredients'
import { useT } from '../useT'
import Modal from './Modal'

const EMPTY = { name: '', category: 'Autres', unit: 'g', calories: '', protein: '', carbs: '', fat: '' }

const FoodForm = ({ initial, onSave, onClose }) => {
  const { t, label } = useT()
  const [food, setFood] = useState({ ...EMPTY, ...initial })
  const set = (field) => (event) => setFood({ ...food, [field]: event.target.value })

  const submit = (event) => {
    event.preventDefault()
    if (!food.name.trim()) return
    const number = (value) => Number(value) || 0
    onSave({
      ...food,
      name: food.name.trim(),
      calories: number(food.calories),
      protein: number(food.protein),
      carbs: number(food.carbs),
      fat: number(food.fat),
    })
  }

  return (
    <Modal title={t('createFood')} onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <input required value={food.name} onChange={set('name')} placeholder={t('foodName')} aria-label={t('foodName')} className="input" />
        <div className="flex gap-2">
          <select value={food.category} onChange={set('category')} aria-label={t('category')} className="input flex-1">
            {FOOD_CATEGORIES.map((c) => <option key={c} value={c}>{label(c)}</option>)}
          </select>
          <select value={food.unit} onChange={set('unit')} aria-label={t('unit')} className="input w-20">
            <option value="g">g</option>
            <option value="ml">ml</option>
          </select>
        </div>
        <fieldset className="rounded-xl bg-indigo-50 p-3 dark:bg-indigo-950/50">
          <legend className="sr-only">{t('valuesFor100', { unit: food.unit })}</legend>
          <p className="mb-2 text-xs font-bold text-indigo-700 dark:text-indigo-300">{t('valuesFor100', { unit: food.unit })}</p>
          <div className="grid grid-cols-2 gap-2">
            {['calories', 'protein', 'carbs', 'fat'].map((field) => (
              <label key={field} className="muted">
                {t(field)} ({field === 'calories' ? 'kcal' : 'g'})
                <input type="number" inputMode="decimal" step="any" min="0" max={field === 'calories' ? 900 : 100} required={field === 'calories'} value={food[field]} onChange={set(field)} className="input mt-1" />
              </label>
            ))}
          </div>
        </fieldset>
        <button type="submit" className="btn-primary w-full">{t('saveFood')}</button>
      </form>
    </Modal>
  )
}

export default FoodForm
