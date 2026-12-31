// Refait les petites images des exercices : npm run vignettes
// À relancer quand un geste, le mannequin ou un exercice change.
import { writeFileSync } from 'node:fs'
import { chromium } from '@playwright/test'
import { createServer } from 'vite'

const server = await createServer({ server: { port: 5188 }, logLevel: 'error' })
await server.listen()
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
const page = await browser.newPage({ deviceScaleFactor: 1 })
page.on('pageerror', (error) => console.error(error))
await page.goto('http://localhost:5188/scripts/vignettes/index.html')
await page.waitForFunction(() => window.ids)
let total = 0
for (const id of await page.evaluate(() => window.ids)) {
  const data = Buffer.from((await page.evaluate((i) => window.draw(i), id)).split(',')[1], 'base64')
  writeFileSync(`src/assets/gestes/${id}.webp`, data)
  total += data.length
}
console.log(`Images refaites, ${Math.round(total / 1024)} Ko en tout`)
await browser.close()
await server.close()
