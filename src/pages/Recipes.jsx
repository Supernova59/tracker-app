import { useState } from 'react'
import { Link } from 'react-router-dom'
import { recipesDB } from '../data/recipes'
import { toDateKey } from '../lib/dates'
import { makeMeal, makeTotalLine, newId, sumLines } from '../lib/nutrition'
import { useStore } from '../store'
import { useT } from '../useT'

const ALL = 'all'
const CATEGORIES = [ALL, ...new Set(recipesDB.map((r) => r.category))]

const Recipes = () => {
  const { t, label } = useT()
  const { recipes: favorites, update, notify } = useStore()
  const [category, setCategory] = useState(ALL)
  const [openId, setOpenId] = useState(null)
  const visible = recipesDB.filter((r) => category === ALL || r.category === category)

  const addToDay = async (name, lines) => {
    if (await update((s) => ({ meals: [...s.meals, makeMeal(name, toDateKey(), lines)] }))) notify('mealSaved')
  }
  const deleteFavorite = (recipe) => {
    if (window.confirm(t('confirmDelete', { name: recipe.name })))
      update((s) => ({ recipes: s.recipes.filter((r) => r.id !== recipe.id) }))
  }

  return (
    <main className="page">
      <h1 className="page-title">{t('navRecipes')}</h1>

      <section className="card">
        <h2 className="card-title">{t('myFavorites')}</h2>
        {favorites.length === 0 && <p className="muted mb-3">{t('noFavorites')}</p>}
        <ul className="mb-3 space-y-2">
          {favorites.map((recipe) => (
            <li key={recipe.id} className="flex items-center gap-2">
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{recipe.name}</span>
                <span className="muted">{Math.round(sumLines(recipe.ingredients).calories)} kcal</span>
              </span>
              <button type="button" onClick={() => addToDay(recipe.name, recipe.ingredients.map((l) => ({ ...l, uniqueId: newId() })))} aria-label={`${t('addToDay')} : ${recipe.name}`} className="btn-accent px-4 py-2">+</button>
              <button type="button" onClick={() => deleteFavorite(recipe)} aria-label={`${t('delete')} ${recipe.name}`} className="btn-icon">✕</button>
            </li>
          ))}
        </ul>
        <Link to="/shopping" className="btn-soft block text-center">🛒 {t('shoppingList')}</Link>
      </section>

      <h2 className="card-title px-1">{t('ideas')}</h2>
      <div className="row-scroll">
        {CATEGORIES.map((c) => (
          <button key={c} type="button" onClick={() => { setCategory(c); setOpenId(null) }} aria-pressed={c === category} className={`chip ${c === category ? 'chip-on' : 'bg-white dark:bg-slate-900'}`}>
            {c === ALL ? t('all') : label(c)}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {visible.map((recipe) => {
          const open = recipe.id === openId
          const m = recipe.perServing
          return (
            <article key={recipe.id} className="card p-0">
              <button type="button" onClick={() => setOpenId(open ? null : recipe.id)} aria-expanded={open} className="flex w-full items-center justify-between gap-3 p-4 text-left">
                <span>
                  <span className="block text-sm font-bold">{recipe.name}</span>
                  <span className="muted">⏱ {recipe.prep} · ≈ {m.calories} kcal · {t('proteinShort')} {m.protein} g</span>
                </span>
                <span aria-hidden="true" className={`text-xs text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`}>▼</span>
              </button>
              {open && (
                <div className="border-t border-gray-100 p-4 text-sm dark:border-slate-800">
                  <p className="muted">{t('perServing', { n: recipe.servings })}</p>
                  <p className="mb-3 font-bold">{m.calories} kcal · {t('proteinShort')} {m.protein} · {t('carbsShort')} {m.carbs} · {t('fatShort')} {m.fat}</p>
                  <button type="button" onClick={() => addToDay(recipe.name, [makeTotalLine(recipe.name, m)])} className="btn-primary mb-4 w-full">{t('addToDay')}</button>
                  <h3 className="mb-1.5 font-bold">{t('ingredients')}</h3>
                  <ul className="mb-4 list-disc space-y-1 pl-5 text-gray-600 dark:text-slate-300">
                    {recipe.ingredients.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                  <h3 className="mb-1.5 font-bold">{t('preparation')}</h3>
                  <ol className="list-decimal space-y-1.5 pl-5 text-gray-600 dark:text-slate-300">
                    {recipe.instructions.map((step) => <li key={step}>{step}</li>)}
                  </ol>
                </div>
              )}
            </article>
          )
        })}
      </div>
    </main>
  )
}

export default Recipes
