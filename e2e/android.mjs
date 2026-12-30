// Essai de l'APK de test sur un Android branché ou émulé : node e2e/android.mjs [apk]
// Vérifie ce que le navigateur ne peut pas : bouton retour, notification, fichiers, caméra.
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { _android } from '@playwright/test'

const APP = 'fr.supernova59.tracker'
const apk = process.argv[2] ?? 'android/app/build/outputs/apk/debug/app-debug.apk'
const shots = 'test-results/android'
mkdirSync(shots, { recursive: true })

const adb = (...args) => execFileSync('adb', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
const shell = (command) => adb('shell', command)
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const until = async (check, seconds = 15) => {
  for (let i = 0; i < seconds * 2; i += 1) {
    if (await check()) return true
    await sleep(500)
  }
  return false
}

let failures = 0
const check = (name, ok, detail = '') => {
  if (!ok) failures += 1
  const level = ok ? 'notice' : 'error'
  console.log(process.env.CI ? `::${level} title=${ok ? 'OK' : 'ÉCHEC'}::${name} ${detail}` : `${ok ? 'OK   ' : 'ÉCHEC'} ${name} ${detail}`)
}
const shot = (name) => writeFileSync(`${shots}/${name}.png`, execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 64 * 1024 * 1024 }))
const focused = () => shell('dumpsys activity activities').match(/(?:topResumedActivity|mResumedActivity).*/)?.[0] ?? ''

shell('settings put global window_animation_scale 1')
try {
  adb('uninstall', APP)
} catch {
  // Pas encore installée.
}
shell('rm -rf /sdcard/Documents/Tracker')
adb('install', '-r', apk)
shell(`pm grant ${APP} android.permission.CAMERA`)
try {
  shell(`pm grant ${APP} android.permission.POST_NOTIFICATIONS`)
} catch {
  // Android 12 et moins : accordée d'office.
}

let device
const open = async () => {
  await device?.close()
  ;[device] = await _android.devices()
  shell(`am start -W -n ${APP}/.MainActivity`)
  const view = await device.webView({ pkg: APP }, { timeout: 60_000 })
  const page = await view.page()
  page.setDefaultTimeout(30_000)
  return page
}

// Une étape bloquée est signalée avec une capture, pas seulement un code d'erreur.
process.on('uncaughtException', (error) => {
  shot('0-blocage')
  check('Essai interrompu', false, String(error.stack).replace(/\s+/g, ' ').slice(0, 700))
  process.exit(1)
})
const button = (page, name, options) => page.getByRole('button', { name, ...options })

let page = await open()
await page.getByLabel('Âge').or(page.getByLabel('Age')).waitFor()
await sleep(3000)
shot('1-accueil')
// L'émulateur est en anglais ; l'app démarre en français.
await page.getByLabel('Âge').fill('30')
await page.getByLabel('Poids (kg)').fill('70')
await page.getByLabel('Taille (cm)').fill('178')
await button(page, 'Commencer').click()
await page.getByRole('heading', { name: "Aujourd'hui" }).waitFor()
check('Premier lancement', true)

await button(page, 'Ajouter au déjeuner').click()
await button(page, 'Ajouter Lasagnes bolognaise', { exact: true }).click()
await sleep(400)
shot('2-ajout')
shell('input keyevent KEYCODE_BACK')
check('Retour ferme la fenêtre ouverte', await until(async () => (await page.getByRole('dialog').count()) === 0, 5) && focused().includes(APP))
await sleep(400)
shot('3-journal')
const layout = await page.evaluate(() => {
  const nav = document.querySelector('nav').getBoundingClientRect()
  const title = document.querySelector('h1').getBoundingClientRect()
  const css = getComputedStyle(document.documentElement)
  return { height: innerHeight, navBottom: nav.bottom, titleTop: title.top, top: css.getPropertyValue('--safe-area-inset-top'), bottom: css.getPropertyValue('--safe-area-inset-bottom') }
})
check('Marges des barres système', layout.navBottom <= layout.height + 1 && layout.titleTop >= parseFloat(layout.top || 0), JSON.stringify(layout))

// Caméra
await button(page, 'Ajouter au goûter').click()
await button(page, 'Scanner un code-barres').click()
const filming = await until(() => page.evaluate(() => (document.querySelector('video')?.videoWidth ?? 0) > 0), 20)
check('Caméra du scanner', filming)
await sleep(1500)
shot('4-scan')
shell('input keyevent KEYCODE_BACK')
await sleep(800)
shell('input keyevent KEYCODE_BACK')
await sleep(800)
check('Retour ferme une fenêtre à la fois', (await page.getByRole('dialog').count()) === 0 && focused().includes(APP))

// Repos, app en arrière-plan
await page.evaluate(() => localStorage.setItem('tracker_rest', '20'))
await page.reload()
await page.getByRole('link', { name: 'Sport' }).click()
await button(page, 'Commencer cette séance').click()
await page.getByLabel('Série 1, reps').first().fill('10')
await button(page, 'Série 1 faite').first().click()
await sleep(1500)
shot('5-seance')
// Seules les notifications affichées comptent : le canal porte le même nom.
const shown = () => new RegExp(`NotificationRecord\\([^\\n]*pkg=${APP.replaceAll('.', '\\.')} `).test(shell('dumpsys notification --noredact'))
const early = shown()
shell('input keyevent KEYCODE_HOME')
const away = await until(() => !focused().includes(APP), 10)
const notified = away && !early && (await until(shown, 40))
shell('cmd statusbar expand-notifications')
await sleep(1500)
shot('6-notification')
shell('cmd statusbar collapse')
check('Notification de fin de repos, app en arrière-plan', notified, `quittée : ${away}, trop tôt : ${early}`)

// Copie automatique
const AUTO = '/sdcard/Documents/Tracker/sauvegarde-auto.json'
const readAuto = () => {
  try {
    return JSON.parse(shell(`cat ${AUTO}`))
  } catch {
    return null
  }
}
await until(() => readAuto() !== null, 10)
check('Sauvegarde automatique en quittant', readAuto()?.data?.meals?.length === 1)

// Fermeture complète, puis réouverture
shell(`am force-stop ${APP}`)
await sleep(1000)
page = await open()
await page.getByRole('heading', { name: "Aujourd'hui" }).waitFor()
check('Données gardées après fermeture', (await page.getByRole('region', { name: 'Déjeuner' }).textContent()).includes('Lasagnes'))
await page.getByRole('link', { name: /Sport/ }).click()
check('Séance en cours retrouvée', await button(page, 'Terminer', { exact: true }).isVisible().catch(() => false) || (await button(page, 'Terminer', { exact: true }).waitFor().then(() => true, () => false)))

// Export
await page.getByRole('link', { name: 'Profil' }).click()
await sleep(600)
shot('7-profil')
await button(page, 'Exporter mes données').click()
const shared = await until(() => /chooser|resolver/i.test(focused()), 15)
await sleep(1500)
shot('8-export')
check("Export ouvre le menu de partage d'Android", shared, focused().slice(0, 120))
shell('input keyevent KEYCODE_BACK')
await sleep(1000)

// Thème sombre du téléphone
shell('cmd uimode night yes')
await sleep(1500)
await page.getByRole('link', { name: 'Repas' }).click()
await sleep(600)
shot('9-sombre')
check('Suit le thème sombre du téléphone', await page.evaluate(() => document.documentElement.classList.contains('dark')))
shell('cmd uimode night no')

const crashes = adb('logcat', '-d', '-b', 'crash').split('\n').filter((l) => l.includes(APP))
check('Aucun plantage', crashes.length === 0, crashes.slice(0, 3).join(' | '))

adb('uninstall', APP)
check('La sauvegarde automatique survit à la désinstallation', readAuto() !== null)

await device.close()
process.exit(failures ? 1 : 0)
