import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import Meals from './pages/Meals'
import Sport from './pages/Sport'
import Recipes from './pages/Recipes'
import Shopping from './pages/Shopping'
import Settings from './pages/Settings'
import Onboarding from './pages/Onboarding'
import RestTimer from './components/RestTimer'
import Toast from './components/Toast'
import { useStore } from './store'
import { useT } from './useT'

// Pages chargées seulement à leur ouverture.
const Evolution = lazy(() => import('./pages/Evolution'))
const Exercises = lazy(() => import('./pages/Exercises'))

const TABS = [
  { to: '/', icon: '🍽️', key: 'navMeals' },
  { to: '/sport', icon: '💪', key: 'navSport' },
  { to: '/recipes', icon: '🧑‍🍳', key: 'navRecipes' },
  { to: '/evolution', icon: '📈', key: 'navEvolution' },
  { to: '/settings', icon: '⚙️', key: 'navProfile' },
]

const BottomNav = () => {
  const { t } = useT()
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 flex rounded-t-3xl border-t border-gray-100 bg-white/90 px-1 pt-2 shadow-2xl backdrop-blur-lg dark:border-slate-800 dark:bg-slate-900/90"
      style={{ paddingBottom: 'calc(0.75rem + var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px)))' }}
    >
      {TABS.map(({ to, icon, key }) => (
        <NavLink
          key={to}
          to={to}
          end
          className={({ isActive }) =>
            `flex min-w-0 flex-1 flex-col items-center gap-0.5 py-1 text-[11px] font-bold ${
              isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-500 dark:text-slate-400'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <span aria-hidden="true" className={`text-xl ${isActive ? '' : 'opacity-60 grayscale'}`}>{icon}</span>
              {t(key)}
            </>
          )}
        </NavLink>
      ))}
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

const Message = ({ children }) => (
  <p className="flex min-h-screen items-center justify-center p-8 text-center text-sm text-gray-500">{children}</p>
)

const App = () => {
  const { t, lang } = useT()
  const status = useStore((s) => s.status)
  const onboarded = useStore((s) => s.onboarded)
  const dark = useStore((s) => s.dark)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  if (status === 'loading') return <Message>{t('loading')}</Message>
  if (status === 'error') return <Message>{t('loadError')}</Message>

  return (
    <BrowserRouter>
      <ScrollToTop />
      {onboarded ? (
        <>
          <Suspense fallback={<Message>{t('loading')}</Message>}>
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
          <BottomNav />
        </>
      ) : (
        <Onboarding />
      )}
      <Toast />
    </BrowserRouter>
  )
}

export default App
