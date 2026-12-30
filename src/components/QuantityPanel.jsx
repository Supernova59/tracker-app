import { useState } from 'react'
import { PORTIONS, setAmount } from '../lib/nutrition'
import { useT } from '../useT'

const QUICK = { grams: [50, 100, 150, 200, 250], count: [1, 2, 3, 4] }

// Règle la quantité d'une ligne : taille de portion pour un plat, nombre sinon.
const QuantityPanel = ({ line, submitLabel, onSubmit, children }) => {
  const { t, n, quantity } = useT()
  const [text, setText] = useState(String(Math.round(line.amount * 100) / 100))
  const amount = Number(text.replace(',', '.'))
  const valid = amount > 0 && amount <= 5000
  const preview = setAmount(line, valid ? amount : 0)
  const isPortion = line.kind === 'portion'
  const unit = line.kind === 'count' ? line.countInfo.plural : isPortion ? t('portionUnit', { n: valid ? amount : 1 }) : line.unit

  const submit = (event) => {
    event.preventDefault()
    if (valid) onSubmit(setAmount(line, amount))
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <p className="flex items-baseline justify-between gap-3">
        <span className="wide text-3xl">{n(preview.calcCalories)} <span className="text-base">kcal</span></span>
        <span className="note text-right">{isPortion && valid ? quantity(preview) : ''}</span>
      </p>
      <p className="flex gap-5 text-sm">
        {[['protein', preview.calcProtein], ['carbs', preview.calcCarbs], ['fat', preview.calcFat]].map(([key, value]) => (
          <span key={key}><span className="text-muted">{t(key)}</span> <b>{n(value)} g</b></span>
        ))}
      </p>
      {isPortion ? (
        <div className="grid grid-cols-4 gap-2">
          {PORTIONS.map(({ id, factor }) => (
            <button key={id} type="button" onClick={() => setText(String(factor))} aria-pressed={amount === factor} className={`chip px-1 ${amount === factor ? 'chip-on' : ''}`}>{t(`portion_${id}`)}</button>
          ))}
        </div>
      ) : (
        <div className="flex gap-2">
          {QUICK[line.kind].map((value) => (
            <button key={value} type="button" onClick={() => setText(String(value))} aria-pressed={amount === value} className={`chip flex-1 px-1 ${amount === value ? 'chip-on' : ''}`}>{value}</button>
          ))}
        </div>
      )}
      <label className="flex items-center gap-3">
        <input type="text" inputMode="decimal" value={text} onChange={(e) => setText(e.target.value)} onFocus={(e) => e.target.select()} aria-label={t('quantity')} className="input num w-28 text-center text-lg" />
        <span className="text-muted">{unit}</span>
      </label>
      {children}
      <button type="submit" disabled={!valid} className="btn-main w-full">{submitLabel}</button>
    </form>
  )
}

export default QuantityPanel
