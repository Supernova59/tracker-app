import { ChevronDown, Clock, Plus, Search, ShoppingCart, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { recipesDB } from '../data/recipes'
import { toDateKey } from '../lib/dates'
import { addLines } from '../lib/journal'
import { copyLines, makeTotalLine, mealMoment, sumLines } from '../lib/nutrition'
import { matches } from '../lib/text'
import { useStore } from '../store'
import { useT } from '../useT'

const ALL = 'all'
const CATEGORIES = [ALL, ...new Set(recipesDB.map((r) => r.category))]

const Recipes = () => {
  const { t, n, label } = useT()
  const { recipes: favorites, shopping, update, updateWithUndo, notify } = useStore()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState(ALL)
  const [openId, setOpenId] = useState(null)
  const visible = recipesDB.filter((r) => (category === ALL || r.category === category) && matches(`${r.name} ${r.ingredients.join(' ')}`, query))
  const planned = Object.values(shopping.portions).filter((count) => count > 0).length

  const addToDay = (name, lines) => {
    const moment = mealMoment(new Date().getHours())
    updateWithUndo((s) => ({ meals: addLines(s.meals, toDateKey(), moment, lines) }), 'addedToMeal', { name, meal: t(`meal_${moment}`).toLowerCase() })
  }
  const plan = (id, name) => {
    update((s) => ({ shopping: { ...s.shopping, portions: { ...s.shopping.portions, [id]: (s.shopping.portions[id] || 0) + 1 } } }))
    notify('addedToShopping', { name })
  }
  const deleteFavorite = (recipe) =>
    updateWithUndo((s) => ({ recipes: s.recipes.filter((r) => r.id !== recipe.id) }), 'deleted', { name: recipe.name })

  return (
    <main className="page">
      <div className="page-head">
        <h1 className="page-title flex-1">{t('navRecipes')}</h1>
        <Link to="/shopping" className="btn bg-surface text-sm"><ShoppingCart size={18} aria-hidden="true" />{t('shopping')}{planned > 0 && <span className="num">{planned}</span>}</Link>
      </div>

      <section className="band">
        <h2 className="band-title">{t('tab_favorites')}</h2>
        {favorites.length === 0 ? (
          <p className="note mt-1">{t('noFavorites')}</p>
        ) : (
          <ul className="rows">
            {favorites.map((recipe) => (
              <li key={recipe.id} className="flex items-center py-1">
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{recipe.name}</span>
                  <span className="note">{n(sumLines(recipe.ingredients).calories)} kcal</span>
                </span>
                <button type="button" onClick={() => deleteFavorite(recipe)} aria-label={t('deleteNamed', { name: recipe.name })} className="btn-icon"><Trash2 size={18} /></button>
                <button type="button" onClick={() => plan(recipe.id, recipe.name)} aria-label={t('planNamed', { name: recipe.name })} className="btn-icon"><ShoppingCart size={18} /></button>
                <button type="button" onClick={() => addToDay(recipe.name, copyLines(recipe.ingredients))} aria-label={t('eatNamed', { name: recipe.name })} className="btn-icon ml-1 bg-action text-white active:bg-action"><Plus size={22} /></button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="band">
        <h2 className="band-title mb-3">{t('ideas')}</h2>
        <label className="relative mb-3 block">
          <Search size={18} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('searchRecipe')} aria-label={t('searchRecipe')} className="input pl-10" />
        </label>
        <div className="scroll-x mb-1">
          {CATEGORIES.map((c) => (
            <button key={c} type="button" onClick={() => { setCategory(c); setOpenId(null) }} aria-pressed={c === category} className={`chip ${c === category ? 'chip-on' : ''}`}>{c === ALL ? t('all') : label(c)}</button>
          ))}
        </div>
        {visible.length === 0 && <p className="note py-4">{t('noResult')}</p>}
        <div className="rows">
          {visible.map((recipe) => {
            const open = recipe.id === openId
            const m = recipe.perServing
            return (
              <article key={recipe.id}>
                <button type="button" onClick={() => setOpenId(open ? null : recipe.id)} aria-expanded={open} className="flex min-h-[3.75rem] w-full items-center gap-3 py-2 text-left">
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold leading-snug">{recipe.name}</span>
                    <span className="note flex items-center gap-1"><Clock size={13} aria-hidden="true" />{recipe.prep}</span>
                  </span>
                  <span className="text-right">
                    <span className="num block text-sm">{n(m.calories)} <span className="font-normal text-muted">kcal</span></span>
                    <span className="note">{t('proteinShort', { n: m.protein })}</span>
                  </span>
                  <ChevronDown size={20} aria-hidden="true" className={`shrink-0 text-muted transition-transform ${open ? 'rotate-180' : ''}`} />
                </button>
                {open && (
                  <div className="pb-5">
                    <p className="note">{t(recipe.servings > 1 ? 'perServings' : 'perServing', { n: recipe.servings })}</p>
                    <p className="mb-3 text-sm">{t('protein')} <b>{m.protein} g</b>, {t('carbs').toLowerCase()} <b>{m.carbs} g</b>, {t('fat').toLowerCase()} <b>{m.fat} g</b></p>
                    <div className="mb-4 flex gap-2">
                      <button type="button" onClick={() => addToDay(recipe.name, [makeTotalLine(recipe.name, m, 1, { recipeId: recipe.id })])} className="btn-main flex-1">{t('eatNow')}</button>
                      <button type="button" onClick={() => plan(`idea-${recipe.id}`, recipe.name)} className="btn-soft flex-1">{t('planShopping')}</button>
                    </div>
                    <h3 className="mb-1 font-bold">{t('ingredients')}</h3>
                    <ul className="mb-4 list-disc space-y-1 pl-5">
                      {recipe.ingredients.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                    <h3 className="mb-1 font-bold">{t('preparation')}</h3>
                    <ol className="list-decimal space-y-1.5 pl-5">
                      {recipe.instructions.map((step) => <li key={step}>{step}</li>)}
                    </ol>
                  </div>
                )}
              </article>
            )
          })}
        </div>
      </section>
    </main>
  )
}

export default Recipes
