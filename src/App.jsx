import { ChefHat, Dumbbell, TrendingUp, UserRound, Utensils } from 'lucide-react'
import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Navigate, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import RestTimer from './components/RestTimer'
import Toast from './components/Toast'
import { findMeal } from './lib/journal'
import { followTheme, onOpenTarget, updateWidget } from './lib/native'
import { MOMENTS } from './lib/nutrition'
import Meals from './pages/Meals'
import Onboarding from './pages/Onboarding'
import { useSheets } from './sheets'
import { useStore } from './store'
import { useT } from './useT'
import { useToday } from './useToday'

// Pages chargées seulement à leur ouverture.
const Sport = lazy(() => import('./pages/Sport'))
const Exercises = lazy(() => import('./pages/Exercises'))
const Recipes = lazy(() => import('./pages/Recipes'))
const Shopping = lazy(() => import('./pages/Shopping'))
const Evolution = lazy(() => import('./pages/Evolution'))
const Settings = lazy(() => import('./pages/Settings'))

const TABS = [
  { to: '/', Icon: Utensils, key: 'navMeals', also: [] },
  { to: '/sport', Icon: Dumbbell, key: 'navSport', also: ['/exercises'] },
  { to: '/recipes', Icon: ChefHat, key: 'navRecipes', also: ['/shopping'] },
  { to: '/evolution', Icon: TrendingUp, key: 'navEvolution', also: [] },
  { to: '/settings', Icon: UserRound, key: 'navProfile', also: ['/profile'] },
]

const BottomNav = () => {
  const { t } = useT()
  const { pathname } = useLocation()
  const training = useStore((s) => Boolean(s.workout))
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface" style={{ paddingBottom: 'var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px))' }}>
      <div className="mx-auto flex h-[4.1rem] max-w-[520px]">
        {TABS.map(({ to, Icon, key, also }) => {
          const on = pathname === to || also.includes(pathname)
          return (
            <NavLink key={to} to={to} end aria-current={on ? 'page' : undefined} className={`relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 text-xs ${on ? 'font-bold text-ink' : 'text-muted'}`}>
              <Icon size={23} strokeWidth={on ? 2.6 : 1.9} aria-hidden="true" />
              {t(key)}
              {key === 'navSport' && training && <span className="absolute right-[28%] top-2 h-2.5 w-2.5 rounded-full bg-plate-red"><span className="sr-only">{t('inProgress')}</span></span>}
            </NavLink>
          )
        })}
      </div>
    </nav>
  )
}

const ScrollToTop = () => {
  const { pathname } = useLocation()
  // Accolades nécessaires : scrollTo peut renvoyer une promesse, que React prendrait pour un nettoyage.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

// Tient le widget à jour, et ouvre l'écran demandé par le widget ou un raccourci.
const HomeLink = () => {
  const { t, lang } = useT()
  const { meals, goals, setTelling } = useStore()
  const today = useToday()
  const navigate = useNavigate()

  useEffect(() => {
    const calories = Object.fromEntries(MOMENTS.map((moment) => [moment, findMeal(meals, today, moment)?.totals.calories ?? 0]))
    updateWidget({ date: today, goal: goals.calories, meals: calories, lang, leftLabel: t('widgetLeft'), overLabel: t('widgetOver'), tellLabel: t('tellMeal') })
  }, [meals, goals, today, lang, t])

  useEffect(
    () => onOpenTarget((target) => {
      navigate(target === 'train' ? '/sport' : '/')
      setTelling(target === 'tell')
    }),
    [navigate, setTelling],
  )
  return null
}

const Message = ({ children }) => <p className="flex min-h-screen items-center justify-center p-8 text-center text-muted">{children}</p>

// Applique le thème, en suivant le téléphone en mode automatique.
const useTheme = () => {
  const theme = useStore((s) => s.theme)
  useEffect(
    () => followTheme(theme, (systemDark) => {
      document.documentElement.classList.toggle('dark', theme === 'dark' || (theme === 'auto' && systemDark))
    }),
    [theme],
  )
}

const App = () => {
  const { t, lang } = useT()
  const status = useStore((s) => s.status)
  const onboarded = useStore((s) => s.onboarded)
  const covered = useSheets((s) => s.open.length > 0)
  useTheme()

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])
  useEffect(() => {
    document.body.style.overflow = covered ? 'hidden' : ''
  }, [covered])

  if (status === 'loading') return null
  if (status === 'error') return <Message>{t('loadError')}</Message>

  return (
    <BrowserRouter>
      <ScrollToTop />
      {/* inert : rien ne réagit derrière une fenêtre ouverte. */}
      <div inert={covered}>
        {onboarded ? (
          <>
            <Suspense fallback={null}>
              <Routes>
                <Route path="/" element={<Meals />} />
                <Route path="/sport" element={<Sport />} />
                <Route path="/exercises" element={<Exercises />} />
                <Route path="/recipes" element={<Recipes />} />
                <Route path="/shopping" element={<Shopping />} />
                <Route path="/evolution" element={<Evolution />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/profile" element={<Onboarding />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
            <RestTimer />
            <HomeLink />
            <BottomNav />
          </>
        ) : (
          <Onboarding />
        )}
      </div>
      <Toast />
    </BrowserRouter>
  )
}

export default App
