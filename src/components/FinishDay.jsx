import { Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { finishIdeas } from '../lib/ideas'
import { addLines } from '../lib/journal'
import { mealMoment, newId } from '../lib/nutrition'
import { useStore } from '../store'
import { useT } from '../useT'

// En fin de journée, de quoi atteindre ses protéines sans cuisiner.
const FinishDay = ({ totals, today }) => {
  const { t, n, quantity } = useT()
  const { goals, meals, customDishes, customIngredients, updateWithUndo } = useStore()
  const [hour] = useState(() => new Date().getHours())
  const ideas = useMemo(() => finishIdeas({ goals, totals, meals, customDishes, customIngredients, today }), [goals, totals, meals, customDishes, customIngredients, today])
  // Trop tôt ou journée non notée : le conseil n'aurait pas de sens.
  if (hour < 15 || totals.calories === 0 || ideas.length === 0) return null

  const add = (line) => {
    const moment = mealMoment(new Date().getHours())
    updateWithUndo((s) => ({ meals: addLines(s.meals, today, moment, [{ ...line, uniqueId: newId() }]) }), 'addedToMeal', { name: line.name, meal: t(`meal_${moment}`).toLowerCase() })
  }

  return (
    <section className="band">
      <h2 className="band-title">{t('finishDay')}</h2>
      <p className="note">{t('finishDayText', { protein: n(goals.protein - totals.protein), kcal: n(goals.calories - totals.calories) })}</p>
      <ul className="rows mt-1">
        {ideas.map(({ key, line }) => (
          <li key={key} className="flex items-center gap-3 py-2">
            <span className="min-w-0 flex-1">
              <span className="block font-semibold leading-snug">{line.name}</span>
              <span className="note">{quantity(line)}, {n(line.calcCalories)} kcal</span>
            </span>
            <b className="num shrink-0 text-sm">+{n(line.calcProtein)} g</b>
            <button type="button" onClick={() => add(line)} aria-label={t('addNamed', { name: line.name })} className="btn-icon bg-sunken active:bg-line"><Plus size={22} /></button>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default FinishDay
