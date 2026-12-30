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

// À appeler juste avant d'ouvrir la 3D. Renvoie de quoi signaler une fermeture normale.
export const guard3d = () => {
  const fails = read()
  if (fails >= 2) throw new Error('3D désactivée après des plantages')
  write(fails + 1)
  const timer = setTimeout(() => write(0), SETTLED_MS)
  return () => {
    clearTimeout(timer)
    write(0)
  }
}
