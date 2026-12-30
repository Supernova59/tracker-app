import { App } from '@capacitor/app'
import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core'
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem'
import { LocalNotifications } from '@capacitor/local-notifications'

// Tout ce qui parle au téléphone. Sur le web, ces fonctions ne font rien.
export const isNative = Capacitor.isNativePlatform()

export const setBarsStyle = (dark) => {
  if (isNative) SystemBars.setStyle({ style: dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light }).catch(() => {})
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
export const AUTO_BACKUP = 'Tracker/sauvegarde-auto.json'

export const writeAutoBackup = async (text) => {
  if (!isNative) return false
  await Filesystem.writeFile({ path: AUTO_BACKUP, data: text, directory: Directory.Documents, encoding: Encoding.UTF8, recursive: true })
  return true
}

export const onLeave = (callback) => {
  if (isNative) App.addListener('pause', callback)
}
