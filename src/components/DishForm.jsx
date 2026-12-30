import { useState } from 'react'
import { makeCustomDish, portionOf } from '../lib/nutrition'
import { useT } from '../useT'
import Sheet from './Sheet'

const FIELDS = ['calories', 'protein', 'carbs', 'fat']

// Crée un plat personnel. Avec « base » (un plat de la liste), changer le poids recalcule les apports.
const DishForm = ({ base, name = '', onSave, onClose }) => {
  const { t } = useT()
  const [form, setForm] = useState(
    base
      ? { name: t('homeVersion', { name: base.name }), weight: base.portion, ...portionOf(base) }
      : { name, weight: '', calories: '', protein: '', carbs: '', fat: '' },
  )
  const set = (field, value) => setForm({ ...form, [field]: value })
  const setWeight = (value) => setForm({ ...form, weight: value, ...(base && Number(value) > 0 ? portionOf(base, Number(value)) : {}) })

  const submit = (event) => {
    event.preventDefault()
    if (form.name.trim()) onSave(makeCustomDish({ ...form, weight: Number(form.weight) || 0 }))
  }

  return (
    <Sheet title={t('createDish')} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <p className="note">{t(base ? 'dishFormFromBase' : 'dishFormHelp')}</p>
        <label className="block text-sm font-semibold">
          {t('dishName')}
          <input required value={form.name} onChange={(e) => set('name', e.target.value)} className="input mt-1" />
        </label>
        <div className="grid grid-cols-2 gap-3">
          {FIELDS.map((field) => (
            <label key={field} className="text-sm font-semibold">
              {t(field)} ({field === 'calories' ? 'kcal' : 'g'})
              <input type="number" inputMode="decimal" step="any" min={field === 'calories' ? 1 : 0} max="5000" required={field === 'calories'} value={form[field]} onChange={(e) => set(field, e.target.value)} className="input mt-1" />
            </label>
          ))}
        </div>
        <label className="block text-sm font-semibold">
          {t('portionWeight')}
          <input type="number" inputMode="decimal" min="1" max="3000" step="any" value={form.weight} onChange={(e) => setWeight(e.target.value)} className="input mt-1" />
        </label>
        <button type="submit" className="btn-main w-full">{t('saveAndAdd')}</button>
      </form>
    </Sheet>
  )
}

export default DishForm
