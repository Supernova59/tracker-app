import { useEffect, useState } from 'react'
import { toDateKey } from './lib/dates'

// Jour courant. Se met à jour quand on rouvre l'app : laissée ouverte la nuit,
// elle noterait sinon le petit-déjeuner sur la veille.
export const useToday = () => {
  const [today, setToday] = useState(() => toDateKey())
  useEffect(() => {
    const refresh = () => setToday(toDateKey())
    document.addEventListener('visibilitychange', refresh)
    const timer = setInterval(refresh, 60_000)
    return () => {
      document.removeEventListener('visibilitychange', refresh)
      clearInterval(timer)
    }
  }, [])
  return today
}
