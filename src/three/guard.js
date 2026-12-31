// Si l'ouverture de la 3D fait planter l'affichage deux fois de suite, on s'en passe
// jusqu'à la prochaine version : le dessin de profil prend le relais.
const KEY = 'tracker_3d'
const SETTLED_MS = 2000

const read = () => {
  try {
    const { build, fails } = JSON.parse(localStorage.getItem(KEY)) ?? {}
    return build === __BUILT_AT__ ? fails : 0
  } catch {
    return 0
  }
}
const write = (fails) => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ build: __BUILT_AT__, fails }))
  } catch {
    // Non mémorisé : on retentera la 3D, sans gravité.
  }
}

// Un seul comptage à la fois, même si deux scènes s'ouvrent ensemble.
let opening = null

const settle = () => {
  if (!opening) return
  clearTimeout(opening)
  opening = null
  write(0)
}
// Quitter la page n'est pas un plantage : dans ce cas, le navigateur prévient avant.
window.addEventListener('pagehide', settle)
document.addEventListener('visibilitychange', () => document.hidden && settle())

// À appeler juste avant d'ouvrir la 3D. Renvoie de quoi signaler une fermeture normale.
export const guard3d = () => {
  if (opening) return settle
  const fails = read()
  if (fails >= 2) throw new Error('3D désactivée après des plantages')
  write(fails + 1)
  opening = setTimeout(settle, SETTLED_MS)
  return settle
}
