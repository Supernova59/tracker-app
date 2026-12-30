import { useState } from 'react'
import { useT } from '../useT'

const MealCard = ({ meal, onDelete, onRepeat }) => {
  const { t } = useT()
  const [open, setOpen] = useState(false)
  const estimated = meal.ingredients.some((line) => line.estimated)

  return (
    <div className="card p-0">
      <div className="flex items-center">
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="min-w-0 flex-1 p-4 text-left">
          <span className="block truncate font-bold">{meal.name}</span>
          <span className="mt-1 flex flex-wrap gap-x-3 text-xs font-semibold">
            <span className="text-indigo-600 dark:text-indigo-400">
              {estimated && '≈ '}{Math.round(meal.totals.calories)} kcal
            </span>
            <span className="text-emerald-700 dark:text-emerald-400">{t('proteinShort')} {Math.round(meal.totals.protein)} g</span>
            <span className="text-amber-700 dark:text-amber-400">{t('carbsShort')} {Math.round(meal.totals.carbs)} g</span>
            <span className="text-rose-700 dark:text-rose-400">{t('fatShort')} {Math.round(meal.totals.fat)} g</span>
          </span>
        </button>
        <button type="button" onClick={() => onDelete(meal)} aria-label={`${t('delete')} ${meal.name}`} className="btn-icon mr-2">✕</button>
      </div>
      {open && (
        <div className="border-t border-gray-100 px-4 py-3 dark:border-slate-800">
          <ul className="space-y-1.5">
            {meal.ingredients.map((line) => (
              <li key={line.uniqueId} className="flex justify-between gap-3 text-sm">
                <span className="text-gray-600 dark:text-slate-300">{line.name} <span className="muted">{line.displayQty}</span></span>
                <span className="shrink-0 font-semibold">{Math.round(line.calcCalories)} kcal</span>
              </li>
            ))}
          </ul>
          {onRepeat && (
            <button type="button" onClick={() => onRepeat(meal)} className="btn-accent mt-3 w-full py-2">{t('repeatToday')}</button>
          )}
        </div>
      )}
    </div>
  )
}

export default MealCard
