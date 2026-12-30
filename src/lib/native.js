import { App } from '@capacitor/app'
import { Capacitor, registerPlugin } from '@capacitor/core'
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem'
import { LocalNotifications } from '@capacitor/local-notifications'

// Tout ce qui parle au téléphone. Sur le web, ces fonctions ne font rien.
export const isNative = Capacitor.isNativePlatform()

// L'app est-elle en arrière-plan, ou l'écran éteint ?
let paused = false
if (isNative) {
  App.addListener('pause', () => { paused = true })
  App.addListener('resume', () => { paused = false })
}
export const isAway = () => paused || document.hidden

// --- Thème : prévient Android du choix, et l'app quand le téléphone passe en sombre ou en clair.
const NightMode = registerPlugin('NightMode')

export const followTheme = (theme, onSystem) => {
  const system = window.matchMedia('(prefers-color-scheme: dark)')
  onSystem(system.matches)
  if (!isNative) {
    const change = () => onSystem(system.matches)
    system.addEventListener('change', change)
    return () => system.removeEventListener('change', change)
  }
  let following = true
  const receive = ({ dark }) => following && onSystem(dark)
  const listener = NightMode.addListener('change', receive)
  NightMode.set({ theme }).then(receive, () => {})
  return () => {
    following = false
    listener.then((handle) => handle.remove())
  }
}

// --- Bouton retour : ferme d'abord la fenêtre du dessus, puis revient en arrière.
const closers = []
export const onBack = (close) => {
  closers.push(close)
  return () => closers.splice(closers.lastIndexOf(close), 1)
}

export const listenBackButton = () => {
  if (!isNative) return
  App.addListener('backButton', () => {
    const close = closers.at(-1)
    if (close) close()
    else if (window.location.pathname !== '/') window.history.back()
    else App.minimizeApp()
  })
}

// Garde l'écran allumé tant que l'app est affichée. Renvoie de quoi le relâcher.
export const keepAwake = () => {
  let lock = null
  let released = false
  navigator.wakeLock
    ?.request('screen')
    .then((sentinel) => {
      lock = sentinel
      if (released) lock.release()
    })
    .catch(() => {})
  return () => {
    released = true
    lock?.release().catch(() => {})
  }
}

// --- Notification de fin de repos : la seule façon de prévenir écran éteint.
const REST_ID = 1
const CHANNEL = 'rest'

export const scheduleRestAlert = async (endsAt, title, body) => {
  if (!isNative) return
  try {
    const { display } = await LocalNotifications.requestPermissions()
    if (display !== 'granted') return
    await LocalNotifications.createChannel({ id: CHANNEL, name: title, importance: 4, vibration: true })
    // Une seconde de marge : si l'app est ouverte, elle prévient elle-même et annule l'alerte.
    await LocalNotifications.schedule({
      notifications: [{ id: REST_ID, channelId: CHANNEL, title, body, schedule: { at: new Date(endsAt + 1000), allowWhileIdle: true } }],
    })
  } catch {
    // Sans notification, la vibration dans l'app reste active.
  }
}

export const cancelRestAlert = () => {
  if (isNative) LocalNotifications.cancel({ notifications: [{ id: REST_ID }] }).catch(() => {})
}

// --- Sauvegarde automatique dans Documents : ce dossier survit à la désinstallation.
// Un fichier par installation : Android interdit de réécrire celui d'une installation
// précédente, et l'écraser ferait perdre la seule copie des anciennes données.
const BACKUP_KEY = 'tracker_backup_file'
const newBackupPath = () => `Tracker/sauvegarde-auto-${new Date().toISOString().slice(0, 19).replace(/[T:]/g, '-')}.json`

export const writeAutoBackup = async (text) => {
  if (!isNative) return false
  const write = async (path) => {
    await Filesystem.writeFile({ path, data: text, directory: Directory.Documents, encoding: Encoding.UTF8, recursive: true })
    localStorage.setItem(BACKUP_KEY, path)
  }
  const known = localStorage.getItem(BACKUP_KEY)
  try {
    await write(known ?? newBackupPath())
  } catch (error) {
    // Fichier devenu inaccessible, par exemple après une restauration du téléphone.
    if (!known) throw error
    await write(newBackupPath())
  }
  return true
}

export const onLeave = (callback) => {
  if (isNative) App.addListener('pause', callback)
}

// --- Dictée du téléphone : ouvre la fenêtre de reconnaissance vocale d'Android.
const Speech = registerPlugin('Speech')
export const canListen = async () => {
  if (!isNative) return false
  try {
    return (await Speech.available()).available
  } catch {
    return false
  }
}
export const listen = async () => (await Speech.listen()).text ?? ''

// --- Écran d'accueil : widget du jour, et raccourcis qui ouvrent un écran précis.
const Home = registerPlugin('Home')
export const updateWidget = (data) => {
  if (isNative) Home.update(data).catch(() => {})
}
export const pinWidget = async () => (await Home.pin()).asked
export const onOpenTarget = (callback) => {
  if (!isNative) return () => {}
  const receive = ({ target }) => target && callback(target)
  const listener = Home.addListener('open', receive)
  Home.takeTarget().then(receive, () => {})
  return () => listener.then((handle) => handle.remove())
}
