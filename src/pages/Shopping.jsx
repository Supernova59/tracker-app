import { useState } from 'react'
import { Link } from 'react-router-dom'
import { buildShoppingList } from '../lib/nutrition'
import { useStore } from '../store'
import { useT } from '../useT'

const Shopping = () => {
  const { t } = useT()
  const recipes = useStore((s) => s.recipes)
  const [portions, setPortions] = useState({})
  const [checked, setChecked] = useState([])
  const planned = Object.values(portions).some((n) => n > 0)
  const list = buildShoppingList(recipes, portions)

  const change = (id, n) => setPortions((p) => ({ ...p, [id]: Math.max(0, (p[id] || 0) + n) }))
  const toggle = (key) => setChecked((c) => (c.includes(key) ? c.filter((k) => k !== key) : [...c, key]))

  return (
    <main className="page">
      <div className="flex items-center gap-2">
        <Link to="/recipes" aria-label={t('back')} className="btn-icon -ml-2 text-xl">←</Link>
        <h1 className="page-title">{t('shoppingList')}</h1>
      </div>

      <section className="card">
        <h2 className="card-title">{t('planned')}</h2>
        {recipes.length === 0 && <p className="muted">{t('noShopping')}</p>}
        <ul className="space-y-2">
          {recipes.map((recipe) => (
            <li key={recipe.id} className="flex items-center justify-between gap-2">
              <span className="min-w-0 truncate text-sm font-semibold">{recipe.name}</span>
              <span className="flex shrink-0 items-center gap-1">
                <button type="button" onClick={() => change(recipe.id, -1)} disabled={!portions[recipe.id]} aria-label={`${t('less')} ${recipe.name}`} className="btn-soft px-4 py-2">−</button>
                <span className="w-7 text-center font-bold">{portions[recipe.id] || 0}</span>
                <button type="button" onClick={() => change(recipe.id, 1)} aria-label={`${t('more')} ${recipe.name}`} className="btn-soft px-4 py-2">+</button>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {planned && (
        <section className="card">
          <h2 className="card-title">{t('atStore')}</h2>
          {list.length === 0 && <p className="muted">{t('emptyShopping')}</p>}
          <ul data-testid="shopping">
            {list.map((item) => {
              const done = checked.includes(item.key)
              return (
                <li key={item.key}>
                  <label className={`flex cursor-pointer items-center gap-3 py-2.5 text-sm ${done ? 'line-through opacity-50' : ''}`}>
                    <input type="checkbox" checked={done} onChange={() => toggle(item.key)} className="h-5 w-5 accent-emerald-600" />
                    <span className="flex-1 font-semibold">{item.name}</span>
                    <span className="font-bold text-indigo-600 dark:text-indigo-400">{item.label}</span>
                  </label>
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </main>
  )
}

export default Shopping
