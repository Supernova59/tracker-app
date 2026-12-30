import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { backup } from './data.js'

const file = (data) => ({ name: 'sauvegarde.json', mimeType: 'application/json', buffer: Buffer.from(typeof data === 'string' ? data : JSON.stringify(data)) })
const tab = (page, name) => page.getByRole('navigation').getByRole('link', { name }).click()
const button = (page, name, options) => page.getByRole('button', { name, ...options })
const slot = (page, name) => page.getByRole('region', { name, exact: true })
const dialog = (page) => page.getByRole('dialog').last()
const toast = (page) => page.getByRole('status').filter({ hasText: /\S/ })

// Laisse le temps à l'enregistrement de se terminer.
const reload = async (page) => {
  await page.waitForTimeout(200)
  await page.reload()
}

// Toute erreur JavaScript fait échouer le test.
test.beforeEach(async ({ page }) => {
  page.on('pageerror', (error) => { throw error })
})

const start = async (page, data = backup()) => {
  await page.goto('/')
  await page.locator('input[type=file]').setInputFiles(file(data))
  await expect(page.getByRole('heading', { name: "Aujourd'hui" })).toBeVisible()
}

test('premier lancement : calcule l’objectif', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Âge').fill('30')
  await page.getByLabel('Poids (kg)').fill('70')
  await page.getByLabel('Taille (cm)').fill('175')
  await page.getByLabel('Sport par semaine').selectOption({ label: 'Aucun' })
  await expect(page.getByText('kcal par jour')).toContainText(/1.979/)
  await button(page, 'Commencer').click()
  await expect(page.getByText(/sur 1.979 kcal/)).toBeVisible()
})

test('repas : ajoute, modifie, supprime et annule', async ({ page }) => {
  await start(page)
  await slot(page, 'Déjeuner').getByRole('button', { name: 'Ajouter au déjeuner' }).click()
  // Le plat habituel du déjeuner arrive en premier.
  await expect(page.getByRole('dialog').getByRole('listitem').first()).toContainText('Lasagnes')
  await button(page, 'Ajouter Lasagnes bolognaise', { exact: true }).click()
  await page.getByRole('searchbox').fill('oeuf')
  await button(page, /^Œuf entier/).click()
  await button(page, '2', { exact: true }).click()
  await dialog(page).getByRole('button', { name: 'Ajouter au déjeuner' }).click()
  await expect(page.getByText('2 ajoutés, 637 kcal')).toBeVisible()
  await button(page, 'Terminé').click()
  await expect(slot(page, 'Déjeuner')).toContainText('2 œufs')
  await expect(slot(page, 'Déjeuner')).toContainText('637')

  await slot(page, 'Déjeuner').getByRole('button', { name: /^Lasagnes/ }).click()
  await button(page, 'Double').click()
  await button(page, 'Enregistrer').click()
  await expect(slot(page, 'Déjeuner')).toContainText(/1.106/)

  await slot(page, 'Déjeuner').getByRole('button', { name: /^Œuf/ }).click()
  await button(page, 'Retirer du repas').click()
  await expect(slot(page, 'Déjeuner')).not.toContainText('œufs')
  await button(page, 'Annuler').click()
  await expect(slot(page, 'Déjeuner')).toContainText('2 œufs')
  await reload(page)
  await expect(slot(page, 'Déjeuner')).toContainText('2 œufs')
})

test('repas : reprend la veille, garde un favori, copie un ancien jour', async ({ page }) => {
  await start(page)
  await slot(page, 'Dîner').getByRole('button', { name: /Reprendre celui de la veille/ }).click()
  await expect(slot(page, 'Dîner')).toContainText('Soupe')
  await button(page, 'Options du Dîner').click()
  await button(page, 'Garder ce repas en favori').click()
  await page.getByLabel('Nom du favori').fill('Soupe du soir')
  await button(page, 'Enregistrer').click()
  await tab(page, 'Recettes')
  await button(page, 'Manger Soupe du soir').click()
  await expect(toast(page)).toContainText('Soupe du soir ajouté au')
})

test('plats personnels : règle sa portion et crée un plat', async ({ page }) => {
  await start(page)
  await button(page, 'Ajouter au dîner').click()
  await page.getByRole('tab', { name: 'Plats' }).click()
  await button(page, 'Plats complets').click()
  await button(page, /^Lasagnes bolognaise/).click()
  await button(page, 'Régler ma portion').click()
  await page.getByLabel('Poids de ta portion').fill('500')
  await expect(page.getByLabel('Calories (kcal)')).toHaveValue('670')
  await button(page, 'Enregistrer et ajouter').click()
  await button(page, 'Créer un plat').click()
  await page.getByLabel('Nom du plat').fill('Couscous de maman')
  await page.getByLabel('Calories (kcal)').fill('750')
  await button(page, 'Enregistrer et ajouter').click()
  await expect(page.getByText(/2 ajoutés, 1.420 kcal/)).toBeVisible()
  await button(page, 'Terminé').click()
  await expect(slot(page, 'Dîner')).toContainText('Lasagnes bolognaise (maison)')
  await button(page, 'Ajouter au dîner').click()
  await page.getByRole('searchbox').fill('maman')
  await expect(button(page, 'Ajouter Couscous de maman')).toBeVisible()
})

test('scan : produit trouvé, mémorisé, puis hors connexion', async ({ page }) => {
  await page.route('**/world.openfoodfacts.org/**', (route) =>
    route.request().url().includes('3017620422003')
      ? route.fulfill({ json: { status: 1, product: { product_name_fr: 'Pâte à tartiner', nutriments: { 'energy-kcal_100g': 539, proteins_100g: 6.3, carbohydrates_100g: 57.5, fat_100g: 30.9 } } } })
      : route.abort())
  await start(page)
  await button(page, 'Ajouter au goûter').click()
  const scan = async (code) => {
    await button(page, 'Scanner un code-barres').click()
    await page.getByLabel('Ou tape le code-barres').fill(code)
    await button(page, 'OK', { exact: true }).click()
  }
  await scan('3017620422003')
  await expect(page.getByLabel("Nom de l'aliment")).toHaveValue('Pâte à tartiner')
  await button(page, "Enregistrer l'aliment").click()
  await page.getByLabel('Quantité').fill('20')
  await dialog(page).getByRole('button', { name: 'Ajouter au goûter' }).click()
  await expect(page.getByText('1 ajouté, 108 kcal')).toBeVisible()
  await scan('3017620422003')
  await expect(page.getByLabel('Quantité')).toHaveValue('20')
  await button(page, 'Retour').click()
  await scan('12345678')
  await expect(page.getByText(/Pas de connexion/)).toBeVisible()
})

test('séance : progression, repos, records et bilan', async ({ page }) => {
  await page.addInitScript(() => {
    window.vibrations = 0
    Object.defineProperty(navigator, 'vibrate', { value: () => { window.vibrations += 1 } })
  })
  await page.clock.install()
  await start(page)
  await tab(page, 'Sport')
  await button(page, 'Commencer cette séance').click()
  const pushups = page.getByTestId('exercise').filter({ hasText: 'Pompes' })
  await expect(page.getByTestId('exercise').first()).toContainText('Dernière fois : 3 × 12 à 10 kg')
  await expect(button(page, '+1 kg, 8 reps')).toBeVisible()
  await pushups.getByRole('button', { name: '+1 répétition' }).click()
  await expect(pushups.getByLabel('Série 1, reps')).toHaveValue('16')
  await pushups.getByLabel('Série 1, kg').fill('2,5')
  await pushups.getByLabel('Série 1, kg').fill('')
  await pushups.getByRole('button', { name: 'Série 1 faite' }).click()

  const timer = page.getByRole('timer')
  await expect(timer).toContainText('1:30')
  await tab(page, 'Repas')
  await expect(timer).toBeVisible()
  await page.clock.runFor(91_000)
  await expect(timer).toHaveCount(0)
  expect(await page.evaluate(() => window.vibrations)).toBeGreaterThan(0)

  await tab(page, 'Sport')
  await button(page, 'Terminer', { exact: true }).click()
  await expect(page.getByRole('dialog')).toContainText('5 séries ne sont pas cochées')
  await button(page, 'Terminer quand même').click()
  await expect(page.getByRole('dialog')).toContainText('Nouveau record')
  await button(page, 'Terminé').click()
  await tab(page, 'Évolution')
  await button(page, /^Ma routine/).first().click()
  await expect(page.getByRole('dialog')).toContainText('Pompes')
  await button(page, 'Refaire cette séance').click()
  await expect(page.getByTestId('exercise')).toHaveCount(1)
})

test('séance libre : exercice de la liste, exercice inventé, abandon annulable', async ({ page }) => {
  await start(page)
  await tab(page, 'Sport')
  await button(page, 'Séance libre').click()
  await page.getByRole('searchbox').fill('gainage pl')
  await button(page, 'Voir le geste : Gainage (Planche)').click()
  const figure = page.getByRole('img', { name: 'Gainage (Planche)' })
  await expect(figure).toBeVisible()
  await button(page, 'Ajouter à ma séance').click()
  await expect(page.getByLabel('Série 1, s')).toBeVisible()
  await button(page, 'Ajouter un exercice').click()
  await page.getByRole('searchbox').fill('Corde lourde')
  await button(page, 'Ajouter « Corde lourde »').click()
  await expect(page.getByTestId('exercise')).toHaveCount(2)
  await button(page, 'Abandonner la séance').click()
  await expect(button(page, 'Séance libre')).toBeVisible()
  await button(page, 'Annuler').click()
  await expect(page.getByTestId('exercise')).toHaveCount(2)
})

test('gestes animés : bougent, et se mettent en pause', async ({ page }) => {
  await start(page)
  await tab(page, 'Sport')
  await page.getByRole('link', { name: /Tous les exercices/ }).click()
  await expect(page.locator('main svg[viewBox*=" "]').first()).toBeVisible()
  await button(page, /^Squat \(Barre\)/).click()
  const drawing = () => page.getByRole('dialog').getByRole('img').innerHTML()
  const first = await drawing()
  await expect.poll(drawing).not.toBe(first)
  await button(page, 'Pause').click()
  const still = await drawing()
  await page.waitForTimeout(300)
  expect(await drawing()).toBe(still)
})

test('courses : la liste se garde et s’additionne', async ({ page }) => {
  await start(page)
  await tab(page, 'Recettes')
  await page.getByRole('searchbox').fill('chili')
  await button(page, /^Chili Con Carne/).click()
  await button(page, 'Aux courses', { exact: true }).click()
  await button(page, 'Aux courses', { exact: true }).click()
  await page.getByRole('link', { name: /Courses/ }).click()
  await expect(page.getByText('× 2').first()).toBeVisible()
  await page.getByRole('checkbox').first().check()
  await reload(page)
  await expect(page.getByRole('checkbox').first()).toBeChecked()
  await button(page, 'Vider la liste').click()
  await expect(page.getByText('Ta liste est vide')).toBeVisible()
})

test('évolution : pesée, objectif ajusté', async ({ page }) => {
  await start(page)
  await tab(page, 'Évolution')
  await page.getByLabel('Poids du jour').fill('70,1')
  await button(page, 'Ajouter', { exact: true }).click()
  await expect(page.getByText('70,1 kg').first()).toBeVisible()
  await button(page, /^Passer de 2.100 à 2.3\d\d kcal/).click()
  await tab(page, 'Profil')
  await expect(page.getByLabel('Calories (kcal)')).toHaveValue(/^23\d\d$/)
})

test('sauvegarde : export complet, import contrôlé', async ({ page }) => {
  await start(page)
  await tab(page, 'Profil')
  const download = page.waitForEvent('download')
  await button(page, 'Exporter mes données').click()
  const saved = JSON.parse(await readFile(await (await download).path(), 'utf8'))
  expect(Object.keys(saved.data)).toEqual(expect.arrayContaining(['meals', 'sessions', 'routines', 'weight', 'water', 'goals', 'profile']))
  await page.locator('input[type=file]').setInputFiles(file('{"rien": 1}'))
  await expect(toast(page)).toContainText("n'est pas une sauvegarde")
  await page.locator('input[type=file]').setInputFiles(file(saved))
  await expect(page.getByRole('dialog')).toContainText('40 repas et 2 séances')
  await button(page, 'Remplacer mes données').click()
  await expect(toast(page)).toContainText('Données importées')
})

test('le jour change à minuit, app ouverte', async ({ page }) => {
  const night = new Date()
  night.setHours(23, 50, 0, 0)
  await page.clock.install({ time: night })
  await start(page)
  await button(page, 'Verre 3').click()
  await expect(page.getByText('0,75 L sur 2')).toBeVisible()
  await page.clock.runFor(15 * 60_000)
  await expect(page.getByText('0 L sur 2')).toBeVisible()
})

test('fenêtres : Échap ferme seulement celle du dessus', async ({ page }) => {
  await start(page)
  await button(page, 'Ajouter au dîner').click()
  await button(page, 'Créer un aliment').click()
  await expect(page.getByRole('dialog', { name: 'Créer un aliment' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog', { name: 'Créer un aliment' })).toHaveCount(0)
  await expect(page.getByRole('dialog', { name: 'Dîner' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

const ROUTES = ['/', '/sport', '/exercises', '/recipes', '/shopping', '/evolution', '/settings', '/profile']

for (const scheme of ['light', 'dark'])
  test(`accessibilité et contrastes, thème ${scheme}`, async ({ page }) => {
    test.slow()
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' })
    await start(page)
    const check = async (where) => {
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
      expect(violations.map((v) => `${where} ${v.id} : ${v.nodes[0].target} ${v.nodes[0].failureSummary}`)).toEqual([])
    }
    await button(page, /Reprendre celui de la veille/).first().click()
    for (const route of ROUTES) {
      await page.goto(route)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await check(route)
    }
    await page.goto('/')
    await button(page, 'Ajouter au dîner').click()
    await check('ajout')
    await page.goto('/sport')
    await button(page, 'Commencer cette séance').click()
    await button(page, 'Série 1 faite').first().click()
    await check('séance')
  })

test('rien ne déborde sur un petit écran, en français et en anglais', async ({ page }) => {
  test.slow()
  await page.setViewportSize({ width: 320, height: 600 })
  await start(page)
  for (const lang of ['Français', 'English']) {
    await page.goto('/settings')
    await button(page, lang).click()
    for (const route of ROUTES) {
      await page.goto(route)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${lang} ${route}`).toBeLessThanOrEqual(320)
    }
  }
})
