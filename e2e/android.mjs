// Essai de l'APK de test sur un Android branché ou émulé : node e2e/android.mjs [apk]
// Vérifie ce que le navigateur ne peut pas : bouton retour, notification, fichiers, caméra.
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { _android } from '@playwright/test'

const APP = 'fr.supernova59.tracker'
const apk = process.argv[2] ?? 'android/app/build/outputs/apk/debug/app-debug.apk'
const shots = 'test-results/android'
mkdirSync(shots, { recursive: true })

const adb = (...args) => execFileSync('adb', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout: 90_000 })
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
const results = []
const check = (name, ok, detail = '') => {
  if (!ok) failures += 1
  results.push(`${ok ? 'OK   ' : 'ÉCHEC'} ${name} ${detail}`)
  console.log(results.at(-1))
}
// GitHub limite le nombre d'annotations : un seul résumé.
const finish = () => {
  if (process.env.CI) console.log(`::${failures ? 'error' : 'notice'} title=Essai sur Android::${results.join('%0A')}`)
  process.exit(failures ? 1 : 0)
}
const shot = (name) => writeFileSync(`${shots}/${name}.png`, execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 64 * 1024 * 1024 }))
const focused = () => shell('dumpsys activity activities').match(/(?:topResumedActivity|mResumedActivity).*/)?.[0] ?? ''

// L'accueil d'un émulateur lent peut se bloquer et cacher l'app sous une alerte.
shell('settings put global hide_error_dialogs 1')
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
  // Peut ne jamais répondre si l'affichage vient de mourir.
  await Promise.race([device?.close(), sleep(5000)])
  ;[device] = await _android.devices()
  shell(`am start -W -n ${APP}/.MainActivity`)
  const view = await device.webView({ pkg: APP }, { timeout: 60_000 })
  const page = await view.page()
  page.setDefaultTimeout(30_000)
  return page
}

// Une étape bloquée est signalée avec une capture, pas seulement un code d'erreur.
const giveUp = (error) => {
  try {
    shot('0-blocage')
  } catch {
    // Écran illisible : le journal suffira.
  }
  check('Essai interrompu', false, String(error.stack).replace(/\s+/g, ' ').slice(0, 500))
  try {
    const lines = adb('logcat', '-d', '-b', 'crash,main,system').split('\n').filter((l) => /FATAL|RenderProcess|Process fr\.supernova59|has died|Fatal signal|#0\d pc|Killing .*(supernova59|webview)|Abort message|OutOfMemory|onRenderProcessGone|chromium.*(ERROR|FATAL)/i.test(l))
    results.push(`JOURNAL ${lines.slice(-40).map((l) => l.slice(6, 240)).join('%0A')}`)
  } catch {
    results.push('JOURNAL illisible')
  }
  finish()
}
process.on('uncaughtException', giveUp)
setTimeout(() => giveUp(new Error(`Trop long, bloqué après : ${results.at(-1)}`)), 7 * 60_000)
const button = (page, name, options) => page.getByRole('button', { name, ...options })

let page = await open()
// Au premier démarrage, Android peut recréer l'écran : on attend que ça se calme, puis on se rebranche.
await sleep(8000)
page = await open()
await page.getByLabel('Âge').or(page.getByLabel('Age')).waitFor()
await sleep(3000)
shot('1-accueil')
// L'émulateur est en anglais ; l'app démarre en français.
await page.getByLabel('Âge').fill('30')
await page.getByLabel('Poids (kg)').fill('70')
await page.getByLabel('Taille (cm)').fill('178')
// Range le clavier, qui peut cacher le bouton sur un émulateur lent.
await page.evaluate(() => document.activeElement.blur())
await sleep(700)
await button(page, 'Commencer').click()
await page.getByRole('heading', { name: "Aujourd'hui" }).waitFor()
check('Premier lancement', true)

await button(page, 'Ajouter au déjeuner').click()
await button(page, 'Ajouter Lasagnes bolognaise', { exact: true }).click()
await sleep(400)
shot('2-ajout')
const closed = () => until(async () => (await page.getByRole('dialog').count()) === 0, 4)
shell('input keyevent KEYCODE_BACK')
// Le clavier du premier écran peut avaler le premier appui.
let clues = ''
if (!(await closed())) {
  const look = (command, pattern) => shell(command).split('\n').filter((l) => pattern.test(l)).map((l) => l.trim().slice(0, 110)).join(' ; ')
  clues = `${look('dumpsys window', /mCurrentFocus|mFocusedApp|mFocusedWindow/)} | ${look('dumpsys input_method', /mInputShown|mServedView/)} | ${look('dumpsys input', /FocusedWindows|FocusedApplications|name=.*(tracker|Launcher|Not Responding|InputMethod).*focus/i)}`
  shell('input keyevent KEYCODE_BACK')
}
check('Retour ferme la fenêtre ouverte', (await closed()) && focused().includes(APP), clues)
await sleep(400)
shot('3-journal')
const layout = await page.evaluate(() => {
  const nav = document.querySelector('nav').getBoundingClientRect()
  const title = document.querySelector('h1').getBoundingClientRect()
  const css = getComputedStyle(document.documentElement)
  // Place perdue sous les onglets : la marge d'Android ne doit pas être comptée deux fois.
  const gap = nav.bottom - document.querySelector('nav a').getBoundingClientRect().bottom
  return { gap, height: innerHeight, navBottom: nav.bottom, titleTop: title.top + scrollY, top: css.getPropertyValue('--safe-area-inset-top'), bottom: css.getPropertyValue('--safe-area-inset-bottom') }
})
check('Marges des barres système', layout.gap < 4 && layout.navBottom <= layout.height + 1 && layout.titleTop >= parseFloat(layout.top || 0) && layout.titleTop < 40, `${JSON.stringify(layout)} WebView ${/versionName=(\S+)/.exec(shell('dumpsys package com.google.android.webview'))?.[1]}`)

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
await button(page, 'Mode guidé').click()
await page.getByRole('dialog').locator('canvas').waitFor()
await sleep(2500)
shot('5-guide')
const full = await page.evaluate(() => {
  const box = document.querySelector('[role=dialog]').getBoundingClientRect()
  return { top: box.top, bottom: box.bottom, height: innerHeight }
})
check('Mode guidé en plein écran', full.top < 1 && Math.abs(full.bottom - full.height) < 1.5, JSON.stringify(full))
shell('input keyevent KEYCODE_BACK')
await until(async () => (await page.getByRole('dialog').count()) === 0, 5)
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
check('Notification de fin de repos, app en arrière-plan', notified, notified ? '' : `quittée : ${away}, trop tôt : ${early}, ${adb('logcat', '-d').split('\n').filter((l) => /LocalNotif|Capacitor.*LN|TimedNotif/.test(l)).slice(-6).join(' | ').slice(0, 900)}`)

// Copie automatique
const FOLDER = '/sdcard/Documents/Tracker'
const copies = () => {
  try {
    return shell(`ls ${FOLDER}`).split('\n').filter(Boolean).sort().map((name) => JSON.parse(shell(`cat ${FOLDER}/${name.trim()}`)).data.meals.length)
  } catch {
    return []
  }
}
await until(() => copies().length > 0, 10)
check('Sauvegarde automatique en quittant', String(copies()) === '1', `repas par copie : ${copies()}`)

// Fermeture complète, puis réouverture
shell(`am force-stop ${APP}`)
await sleep(1000)
page = await open()
await page.getByRole('heading', { name: "Aujourd'hui" }).waitFor()
check('Données gardées après fermeture', (await page.getByRole('region', { name: 'Déjeuner', exact: true }).textContent()).includes('Lasagnes'))
await page.getByRole('link', { name: /Sport/ }).click()
check('Séance en cours retrouvée', await button(page, 'Terminer', { exact: true }).isVisible().catch(() => false) || (await button(page, 'Terminer', { exact: true }).waitFor().then(() => true, () => false)))

// Corps en 3D
await page.getByRole('link', { name: /Sport/ }).click()
await button(page, 'Terminer', { exact: true }).click()
await sleep(500)
if (await button(page, 'Terminer quand même').count()) await button(page, 'Terminer quand même').click()
await sleep(1500)
shot('7-bilan')
await button(page, 'Fermer').last().click()
const body = page.locator('canvas').last()
await body.waitFor()
await body.scrollIntoViewIfNeeded()
await sleep(4000)
shot('7-corps')
check('Corps en 3D, muscle travaillé signalé', await body.isVisible() && /En récupération/.test(await button(page, /^Pectoraux/).textContent()), await page.evaluate(() => {
  const gl = document.createElement('canvas').getContext('webgl2')
  return gl ? gl.getParameter(gl.VERSION) : 'sans WebGL'
}))

// La 3D ouverte et fermée en boucle ne doit ni planter ni s'accumuler.
await page.getByRole('link', { name: /Tous les exercices/ }).click()
for (let i = 0; i < 14; i += 1) {
  await page.getByRole('main').getByRole('listitem').nth(i).getByRole('button').first().click()
  await page.getByRole('dialog').locator('canvas').waitFor()
  await sleep(500)
  shell('input keyevent KEYCODE_BACK')
  await page.getByRole('dialog').waitFor({ state: 'detached' })
}
check('3D ouverte 14 fois de suite', focused().includes(APP))

const nodes = () => {
  shell('uiautomator dump /sdcard/vue.xml')
  return [...shell('cat /sdcard/vue.xml').matchAll(/<node [^>]*>/g)].map(([node]) => {
    const read = (name) => new RegExp(` ${name}="([^"]*)"`).exec(node)?.[1] ?? ''
    const [x1, y1, x2, y2] = read('bounds').match(/\d+/g).map(Number)
    return { text: read('text'), label: read('content-desc'), app: read('package'), x: (x1 + x2) / 2, y: (y1 + y2) / 2 }
  })
}
// Android tue l'affichage : l'app doit revenir toute seule, sans rien perdre.
const renderers = () => shell('ps -A -o PID,NAME').split('\n').filter((l) => /webview.*sandboxed_process/.test(l)).map((l) => l.trim().split(/\s+/)[0])
const killed = renderers()
shell(`su 0 kill -9 ${killed.join(' ')}`)
await sleep(6000)
shot('7-relance')
const back = await until(() => {
  try {
    return nodes().some((n) => /Lasagnes/.test(n.text + n.label))
  } catch {
    return false
  }
}, 20)
check("Affichage tué par Android : l'app revient avec ses données", killed.length > 0 && back && focused().includes(APP), `processus ${killed}`)
// L'outil d'essai ne sait pas se rebrancher sur un affichage relancé : on rouvre l'app.
shell(`am force-stop ${APP}`)
await sleep(1500)
page = await open()
await page.getByRole('heading', { name: "Aujourd'hui" }).waitFor()

// Services Google relancés, comme lors d'une mise à jour : l'app ne doit pas se fermer.
const pid = () => shell(`pidof ${APP} || true`).trim()
const pidBefore = pid()
shell('su 0 sh -c "kill -9 $(pidof com.google.android.gms.persistent) $(pidof com.google.android.gms)" || true')
await sleep(4000)
// Selon la version d'Android, le moteur web dépend de ces services : l'app peut être fermée avec eux.
const stayed = pid() === pidBefore && focused().includes(APP)
if (!stayed) page = await open()
check('Services Google relancés : rien de perdu', (await page.getByRole('region', { name: 'Déjeuner', exact: true }).textContent({ timeout: 30_000 })).includes('Lasagnes'), stayed ? 'app restée ouverte' : 'app fermée puis rouverte')

// Raccourcis et widget
const tapOn = async (match, seconds = 15) => {
  let found
  await until(() => {
    try {
      found = nodes().find(match)
    } catch {
      // Écran en mouvement : on réessaie.
    }
    return Boolean(found)
  }, seconds)
  if (found) shell(`input tap ${Math.round(found.x)} ${Math.round(found.y)}`)
  return found
}
shell('input keyevent KEYCODE_HOME')
await sleep(1000)
shell(`am start -a ${APP}.TELL -n ${APP}/.MainActivity`)
await sleep(1500)
check('Raccourci « Noter un repas »', await page.getByRole('dialog', { name: 'Dis ce que tu as mangé' }).isVisible())
await page.getByRole('textbox', { name: 'Dis ce que tu as mangé' }).fill('Ce matin deux tartines, ce midi un kebab, ce soir une soupe et du pain')
await sleep(800)
shot('7-phrase')
await button(page, /^Ajouter \(4\)/).click()
await sleep(500)

await page.getByRole('link', { name: 'Profil' }).click()
await button(page, 'Chercher une mise à jour').click()
const updateAnswer = page.getByRole('status').filter({ hasText: /dernière version|impossible|Ouvre ensuite/ })
await updateAnswer.waitFor()
check('Recherche de mise à jour', !/impossible/.test(await updateAnswer.textContent()), await updateAnswer.textContent())
await button(page, "Mettre le widget sur l'écran d'accueil").click()
await sleep(2500)
shot('7-widget-demande')
const accepted = await tapOn((n) => /^(add to home screen|add automatically|ajouter)/i.test(n.text || n.label))
await sleep(2500)
shell('input keyevent KEYCODE_HOME')
await sleep(2500)
shot('7-widget')
const seen = nodes().map((n) => n.text)
check('Widget posé, avec les calories du jour', Boolean(accepted) && seen.includes('kcal restantes') && seen.some((t) => /^\d[\d\s\u202f\u00a0]*$/.test(t)), `textes : ${seen.filter(Boolean).join(' | ').slice(0, 200)}`)
const plus = await tapOn((n) => n.label === 'Dis ce que tu as mangé', 5)
await sleep(2000)
check('Bouton + du widget', Boolean(plus) && focused().includes(APP) && (await page.getByRole('dialog', { name: 'Dis ce que tu as mangé' }).isVisible()))
if (!focused().includes(APP)) shell(`am start -n ${APP}/.MainActivity`)
await sleep(800)
// Le premier appui peut seulement fermer le clavier.
for (let i = 0; i < 3 && (await page.getByRole('dialog').count()); i += 1) {
  shell('input keyevent KEYCODE_BACK')
  await sleep(1000)
}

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

// Couleur d'un point de l'écran, de 0 (noir) à 255 (blanc).
const lightness = (x, y) => {
  const raw = execFileSync('adb', ['exec-out', 'screencap'], { maxBuffer: 64 * 1024 * 1024 })
  const [width, height] = [raw.readUInt32LE(0), raw.readUInt32LE(4)]
  const at = raw.length - width * height * 4 + (Math.round(y * height) * width + Math.round(x * width)) * 4
  return Math.round((raw[at] + raw[at + 1] + raw[at + 2]) / 3)
}

// Thème choisi dans l'app, différent de celui du téléphone
await button(page, 'Sombre', { exact: true }).click()
await sleep(2000)
shot('8-sombre-choisi')
check("Barres système assorties au thème choisi dans l'app", lightness(0.35, 0.01) < 60 && lightness(0.1, 0.995) < 60, `haut ${lightness(0.35, 0.01)}, bas ${lightness(0.1, 0.995)}`)
await button(page, 'Auto', { exact: true }).click()
await sleep(1500)
check('Retour au thème du téléphone', lightness(0.35, 0.01) > 180 && !(await page.evaluate(() => document.documentElement.classList.contains('dark'))), `haut ${lightness(0.35, 0.01)}`)

// Thème sombre du téléphone
shell('cmd uimode night yes')
await sleep(1500)
await page.getByRole('link', { name: 'Repas' }).click()
await sleep(600)
shot('9-sombre')
check('Suit le thème sombre du téléphone', await page.evaluate(() => document.documentElement.classList.contains('dark')) && lightness(0.35, 0.01) < 60, `haut ${lightness(0.35, 0.01)}`)
shell('cmd uimode night no')

// Réinstallation : l'ancienne copie reste, la nouvelle s'écrit à côté.
adb('uninstall', APP)
adb('install', '-r', apk)
page = await open()
await page.getByLabel('Âge').fill('30')
await page.getByLabel('Poids (kg)').fill('70')
await page.getByLabel('Taille (cm)').fill('178')
// Range le clavier, qui peut cacher le bouton sur un émulateur lent.
await page.evaluate(() => document.activeElement.blur())
await sleep(700)
await button(page, 'Commencer').click()
await page.getByRole('heading', { name: "Aujourd'hui" }).waitFor()
await sleep(500)
shell('input keyevent KEYCODE_HOME')
await until(() => copies().length > 1, 10)
check('Copies gardées et nouvelles copies possibles après réinstallation', /^[1-9]\d*,0$/.test(String(copies())), `repas par copie : ${copies()}`)

const crashes = adb('logcat', '-d', '-b', 'crash,system').split('\n').filter((l) => l.includes(`ANR in ${APP}`) || l.includes(`Process: ${APP}`))
check('Aucun plantage ni blocage', crashes.length === 0, crashes.slice(0, 3).join(' | '))

adb('uninstall', APP)

finish()
