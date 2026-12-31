// Trois niveaux de détail. On part du plus beau, et on descend si le téléphone peine.
const LEVELS = [
  { ratio: 2, shadow: 1024 },
  { ratio: 1.5, shadow: 512 },
  { ratio: 1, shadow: 0 },
]
const KEY = 'tracker_3d_level'
// En dessous d'environ 33 images par seconde, le mouvement paraît saccadé.
const SLOW_MS = 30
const SKIP = 20 // la mise en route est toujours lente
const SAMPLE = 45

const read = () => {
  try {
    return Math.min(LEVELS.length - 1, Math.max(0, Math.trunc(Number(localStorage.getItem(KEY))) || 0))
  } catch {
    return 0
  }
}
let level = read()

export const currentQuality = () => LEVELS[level]

// Reçoit la durée de chaque image. Renvoie true quand il faut appliquer un niveau plus léger.
export const createMeter = () => {
  let frames = 0
  let total = 0
  return (ms) => {
    // Une longue pause vient d'ailleurs (app en arrière-plan), pas du dessin.
    if (ms > 250) return false
    frames += 1
    if (frames <= SKIP) return false
    total += ms
    if (frames < SKIP + SAMPLE) return false
    const slow = total / SAMPLE > SLOW_MS
    frames = SKIP
    total = 0
    if (!slow || level === LEVELS.length - 1) return false
    level += 1
    try {
      localStorage.setItem(KEY, String(level))
    } catch {
      // Non mémorisé : on remesurera la prochaine fois.
    }
    return true
  }
}
