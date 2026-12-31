import { ChevronLeft, Minus, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { recipesDB } from '../data/recipes'
import { buildShoppingList } from '../lib/nutrition'
import { useStore } from '../store'
import { useT } from '../useT'

const Shopping = () => {
  const { t } = useT()
  const { recipes, shopping, update, updateWithUndo } = useStore()
  const { portions, checked } = shopping
  const planned = [
    ...recipes.map((r) => ({ id: r.id, name: r.name })),
    ...recipesDB.map((r) => ({ id: `idea-${r.id}`, name: r.name, ingredients: r.ingredients })),
  ].filter((r) => portions[r.id] > 0)
  // Les favoris ont des poids : on les additionne. Les idées gardent leurs ingrédients écrits.
  const merged = buildShoppingList(recipes, portions).map((item) => ({ key: item.key, name: item.name, label: item.label }))
  const written = planned.flatMap((r) => (r.ingredients ?? []).map((text) => ({ key: `${r.id}|${text}`, name: text, label: portions[r.id] > 1 ? `× ${portions[r.id]}` : '', from: r.name })))
  const items = [...merged, ...written]
  const left = items.filter((i) => !checked.includes(i.key)).length

  const change = (id, by) =>
    update((s) => ({ shopping: { ...s.shopping, portions: { ...s.shopping.portions, [id]: Math.max(0, (s.shopping.portions[id] || 0) + by) } } }))
  const toggle = (key) =>
    update((s) => ({ shopping: { ...s.shopping, checked: s.shopping.checked.includes(key) ? s.shopping.checked.filter((k) => k !== key) : [...s.shopping.checked, key] } }))

  return (
    <main className="page">
      <div className="page-head">
        <Link to="/recipes" aria-label={t('back')} className="btn-icon -ml-3"><ChevronLeft size={24} /></Link>
        <h1 className="page-title">{t('shoppingList')}</h1>
      </div>

      {planned.length === 0 ? (
        <section className="band">
          <p>{t('noShopping')}</p>
          <Link to="/recipes" className="btn-main mt-4">{t('seeRecipes')}</Link>
        </section>
      ) : (
        <>
          <section className="band">
            <h2 className="band-title">{t(left === 0 ? 'allBought' : 'toBuy', { n: left })}</h2>
            {items.length === 0 && <p className="note mt-1">{t('emptyShopping')}</p>}
            <ul data-testid="shopping" className="rows">
              {items.map((item) => {
                const done = checked.includes(item.key)
                return (
                  <li key={item.key}>
                    <label className={`flex min-h-[3rem] cursor-pointer items-center gap-3 py-1.5 ${done ? 'text-muted line-through' : ''}`}>
                      <input type="checkbox" checked={done} onChange={() => toggle(item.key)} className="h-6 w-6 shrink-0 accent-[rgb(var(--green))]" />
                      <span className="min-w-0 flex-1">
                        {item.name}
                        {item.from && <span className="note block">{item.from}</span>}
                      </span>
                      <b className="num shrink-0">{item.label}</b>
                    </label>
                  </li>
                )
              })}
            </ul>
          </section>
          <section className="band">
            <h2 className="band-title">{t('planned')}</h2>
            <ul className="rows">
              {planned.map((recipe) => (
                <li key={recipe.id} className="flex items-center py-1">
                  <span className="min-w-0 flex-1">{recipe.name}</span>
                  <button type="button" onClick={() => change(recipe.id, -1)} aria-label={t('less', { name: recipe.name })} className="btn-icon"><Minus size={20} /></button>
                  <span className="num w-6 text-center">{portions[recipe.id]}</span>
                  <button type="button" onClick={() => change(recipe.id, 1)} aria-label={t('more', { name: recipe.name })} className="btn-icon"><Plus size={20} /></button>
                </li>
              ))}
            </ul>
            <button type="button" onClick={() => updateWithUndo(() => ({ shopping: { portions: {}, checked: [] } }), 'shoppingCleared')} className="btn-text -ml-2 mt-1">{t('clearShopping')}</button>
          </section>
        </>
      )}
    </main>
  )
}

export default Shopping
