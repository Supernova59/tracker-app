import { lazy, Suspense, useCallback, useState } from 'react'
import { LiveFigure } from './ExerciseFigure'

const Figure3D = lazy(() => import('./Figure3D'))

// Bonhomme en 3D sans boutons, ou le dessin de profil si la 3D n'est pas là.
const MovingFigure = ({ move, id, label, className = 'aspect-[5/4] max-h-[34dvh]' }) => {
  const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [flat, setFlat] = useState(false)
  const fail = useCallback(() => setFlat(true), [])
  const drawing = <div className={`mx-auto flex max-w-full justify-center ${className}`}><LiveFigure key={id} move={move} /></div>
  if (flat) return drawing
  return (
    <Suspense fallback={<div className={className} />}>
      <Figure3D move={move} id={id} playing={!still} label={label} onFail={fail} className={className} />
    </Suspense>
  )
}

export default MovingFigure
