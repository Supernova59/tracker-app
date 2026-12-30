import { create } from 'zustand'
import { buildBackup } from './lib/backup'
import { upgradeMeals } from './lib/journal'
import { cancelRestAlert, writeAutoBackup } from './lib/native'
import { DEFAULT_GOALS, upgradeLine } from './lib/nutrition'
import { readAll, writeMany } from './lib/storage'

const DEFAULTS = {
  meals: [],
  sessions: [],
  recipes: [],
  routines: [],
  customIngredients: [],
  customDishes: [],
  weight: [],
  water: {},
  goals: DEFAULT_GOALS,
  profile: null,
  onboarded: false,
  // Séance en cours : gardée si on change d'onglet ou si l'app se ferme.
  workout: null,
  shopping: { portions: {}, checked: [] },
  autoBackupAt: null,
  // Mots appris pour la saisie par phrase : { mot: plat ou aliment, null = à ignorer }.
  words: {},
  // Derniers choix pour une séance sur mesure.
  coach: { minutes: 30, gear: 'none' },
}

const readSetting = (key) => {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
const writeSetting = (key, value) => {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Réglage non mémorisé : sans gravité.
  }
}

// Met à niveau des données venues d'une ancienne version.
const upgrade = (data) => ({
  ...data,
  ...(data.meals && { meals: upgradeMeals(data.meals) }),
  ...(data.recipes && { recipes: data.recipes.map((r) => ({ ...r, id: String(r.id), ingredients: r.ingredients.map(upgradeLine) })) }),
})

const savedTheme = { true: 'dark', false: 'light' }[readSetting('tracker_dark_mode')] ?? readSetting('tracker_theme')
const savedRest = Number(readSetting('tracker_rest'))
let toastTimer
let changed = false

export const useStore = create((set, get) => ({
  ...DEFAULTS,
  status: 'loading',
  toast: null,
  rest: null,
  // Saisie d'un repas par une phrase, ouverte aussi depuis le widget.
  telling: false,
  restSeconds: savedRest > 0 ? savedRest : 90,
  lang: readSetting('tracker_lang') === 'en' ? 'en' : 'fr',
  theme: ['light', 'dark'].includes(savedTheme) ? savedTheme : 'auto',

  load: async () => {
    try {
      const saved = await readAll()
      const known = Object.fromEntries(Object.entries(saved).filter(([key]) => key in DEFAULTS))
      set({ ...upgrade(known), status: 'ready' })
    } catch {
      set({ status: 'error' })
    }
  },

  // Met à jour l'écran tout de suite, puis enregistre. Prévient si l'enregistrement échoue.
  update: async (changes) => {
    const next = typeof changes === 'function' ? changes(get()) : changes
    set(next)
    changed = true
    try {
      await writeMany(next)
      return true
    } catch {
      get().notify('saveError')
      return false
    }
  },

  importData: (data) => get().update({ ...upgrade(data), onboarded: true }),

  // Supprime sans demander, mais laisse le temps d'annuler.
  updateWithUndo: (changes, message, params) => {
    const before = get()
    const next = changes(before)
    const previous = Object.fromEntries(Object.keys(next).map((key) => [key, before[key]]))
    get().update(next)
    get().notify(message, params, () => get().update(previous))
  },

  // Copie de secours hors de l'app, à chaque fois qu'on la quitte après un changement.
  autoBackup: async () => {
    if (!changed || !get().onboarded) return
    try {
      if (!(await writeAutoBackup(JSON.stringify(buildBackup(get()))))) return
      await get().update({ autoBackupAt: Date.now() })
      changed = false
    } catch {
      // Nouvel essai à la prochaine sortie de l'app.
    }
  },

  notify: (key, params, undo = null) => {
    clearTimeout(toastTimer)
    set({ toast: { key, params, undo, id: Date.now() } })
    toastTimer = setTimeout(() => set({ toast: null }), undo ? 6000 : 3000)
  },
  closeToast: () => {
    clearTimeout(toastTimer)
    set({ toast: null })
  },

  // Repos en cours : on garde l'heure de fin, juste même si l'écran s'est figé entre-temps.
  startRest: () => set((s) => ({ rest: { endsAt: Date.now() + s.restSeconds * 1000, total: s.restSeconds } })),
  extendRest: (seconds) => set((s) => (s.rest ? { rest: { endsAt: s.rest.endsAt + seconds * 1000, total: s.rest.total + seconds } } : {})),
  stopRest: () => {
    if (get().rest) cancelRestAlert()
    set({ rest: null })
  },
  setRestSeconds: (restSeconds) => {
    writeSetting('tracker_rest', String(restSeconds))
    set({ restSeconds })
  },

  setTelling: (telling) => set({ telling }),

  setLang: (lang) => {
    writeSetting('tracker_lang', lang)
    set({ lang })
  },
  setTheme: (theme) => {
    writeSetting('tracker_theme', theme)
    try {
      localStorage.removeItem('tracker_dark_mode')
    } catch {
      // Réglage non mémorisé : sans gravité.
    }
    set({ theme })
  },
}))
