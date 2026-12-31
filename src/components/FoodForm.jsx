import { useState } from 'react'
import { FOOD_CATEGORIES } from '../data/ingredients'
import { useT } from '../useT'
import Sheet from './Sheet'

const EMPTY = { name: '', category: 'Autres', unit: 'g', calories: '', protein: '', carbs: '', fat: '' }
const FIELDS = ['calories', 'protein', 'carbs', 'fat']

const FoodForm = ({ initial, onSave, onClose }) => {
  const { t, label } = useT()
  const [food, setFood] = useState({ ...EMPTY, ...initial })
  const set = (field) => (event) => setFood({ ...food, [field]: event.target.value })

  const submit = (event) => {
    event.preventDefault()
    if (!food.name.trim()) return
    const values = Object.fromEntries(FIELDS.map((field) => [field, Number(food[field]) || 0]))
    onSave({ ...food, name: food.name.trim(), ...values })
  }

  return (
    <Sheet title={t('createFood')} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm font-semibold">
          {t('foodName')}
          <input required value={food.name} onChange={set('name')} className="input mt-1" />
        </label>
        <div className="flex gap-3">
          <label className="flex-1 text-sm font-semibold">
            {t('category')}
            <select value={food.category} onChange={set('category')} className="input mt-1">
              {FOOD_CATEGORIES.map((c) => <option key={c} value={c}>{label(c)}</option>)}
            </select>
          </label>
          <label className="w-24 text-sm font-semibold">
            {t('unit')}
            <select value={food.unit} onChange={set('unit')} className="input mt-1">
              <option value="g">g</option>
              <option value="ml">ml</option>
            </select>
          </label>
        </div>
        <fieldset>
          <legend className="mb-2 font-bold">{t('valuesFor100', { unit: food.unit })}</legend>
          <div className="grid grid-cols-2 gap-3">
            {FIELDS.map((field) => (
              <label key={field} className="text-sm font-semibold">
                {t(field)} ({field === 'calories' ? 'kcal' : 'g'})
                <input type="number" inputMode="decimal" step="any" min="0" max={field === 'calories' ? 900 : 100} required={field === 'calories'} value={food[field]} onChange={set(field)} className="input mt-1" />
              </label>
            ))}
          </div>
        </fieldset>
        <button type="submit" className="btn-main w-full">{t('saveFood')}</button>
      </form>
    </Sheet>
  )
}

export default FoodForm
