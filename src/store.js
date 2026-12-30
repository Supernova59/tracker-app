import { create } from 'zustand'
import { readAll, writeMany } from './lib/storage'
import { DEFAULT_GOALS } from './lib/nutrition'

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
  // Saisies en cours : gardées si on change d'onglet ou si l'app se ferme.
  mealDraft: [],
  workoutDraft: [],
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

const savedDark = readSetting('tracker_dark_mode')
const savedRest = Number(readSetting('tracker_rest'))
let toastTimer

export const useStore = create((set, get) => ({
  ...DEFAULTS,
  status: 'loading',
  toast: null,
  rest: null,
  restSeconds: savedRest > 0 ? savedRest : 90,
  lang: readSetting('tracker_lang') === 'en' ? 'en' : 'fr',
  dark: savedDark === null ? window.matchMedia('(prefers-color-scheme: dark)').matches : savedDark === 'true',

  load: async () => {
    try {
      const saved = await readAll()
      const known = Object.fromEntries(Object.entries(saved).filter(([key]) => key in DEFAULTS))
      set({ ...known, status: 'ready' })
    } catch {
      set({ status: 'error' })
    }
  },

  // Met à jour l'écran tout de suite, puis enregistre. Prévient si l'enregistrement échoue.
  update: async (changes) => {
    const next = typeof changes === 'function' ? changes(get()) : changes
    set(next)
    try {
      await writeMany(next)
      return true
    } catch {
      get().notify('saveError')
      return false
    }
  },

  notify: (key, params) => {
    clearTimeout(toastTimer)
    set({ toast: { key, params } })
    toastTimer = setTimeout(() => set({ toast: null }), 3000)
  },

  // Repos en cours : on garde l'heure de fin, juste même si l'écran s'est figé entre-temps.
  startRest: () => set((s) => ({ rest: { endsAt: Date.now() + s.restSeconds * 1000 } })),
  extendRest: (seconds) => set((s) => (s.rest ? { rest: { endsAt: s.rest.endsAt + seconds * 1000 } } : {})),
  stopRest: () => set({ rest: null }),
  setRestSeconds: (restSeconds) => {
    writeSetting('tracker_rest', String(restSeconds))
    set({ restSeconds })
  },

  setLang: (lang) => {
    writeSetting('tracker_lang', lang)
    set({ lang })
  },
  setDark: (dark) => {
    writeSetting('tracker_dark_mode', String(dark))
    set({ dark })
  },
}))
