import { useState } from 'react'
import { makeCustomDish, portionOf } from '../lib/nutrition'
import { useT } from '../useT'
import Modal from './Modal'

const FIELDS = ['calories', 'protein', 'carbs', 'fat']

// Crée un plat personnel. Avec « base » (un plat de la liste), changer le poids recalcule les apports.
const DishForm = ({ base, onSave, onClose }) => {
  const { t } = useT()
  const [form, setForm] = useState(
    base
      ? { name: t('homeVersion', { name: base.name }), weight: base.portion, ...portionOf(base) }
      : { name: '', weight: '', calories: '', protein: '', carbs: '', fat: '' },
  )
  const set = (field, value) => setForm({ ...form, [field]: value })
  const setWeight = (value) => setForm({ ...form, weight: value, ...(base && Number(value) > 0 ? portionOf(base, Number(value)) : {}) })

  const submit = (event) => {
    event.preventDefault()
    if (form.name.trim()) onSave(makeCustomDish({ ...form, weight: Number(form.weight) || 0 }))
  }

  return (
    <Modal title={t('createDish')} onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <p className="muted">{t(base ? 'dishFormFromBase' : 'dishFormHelp')}</p>
        <input required value={form.name} onChange={(e) => set('name', e.target.value)} placeholder={t('freeName')} aria-label={t('freeName')} className="input" />
        <label className="muted block">
          {t('portionWeight')}
          <input type="number" inputMode="numeric" min="1" max="3000" step="any" value={form.weight} onChange={(e) => setWeight(e.target.value)} className="input mt-1" />
        </label>
        <div className="grid grid-cols-2 gap-2">
          {FIELDS.map((field) => (
            <label key={field} className="muted">
              {t(field)} ({field === 'calories' ? 'kcal' : 'g'})
              <input type="number" inputMode="decimal" step="any" min="0" max="5000" required={field === 'calories'} value={form[field]} onChange={(e) => set(field, e.target.value)} className="input mt-1" />
            </label>
          ))}
        </div>
        <button type="submit" className="btn-primary w-full">{t('saveDish')}</button>
      </form>
    </Modal>
  )
}

export default DishForm
