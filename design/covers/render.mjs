// Renders the card pictures in this folder to docs/public/images/projects/<slug>/cover.jpg (1600×1200 JPEG).
// Needs Playwright (not a site dependency):
//   PLAYWRIGHT=<folder with playwright>/node_modules/playwright/index.mjs node design/covers/render.mjs
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const { chromium } = await import(process.env.PLAYWRIGHT ? pathToFileURL(process.env.PLAYWRIGHT).href : 'playwright')

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(HERE, '../..')

const b = await chromium.launch()
const ctx = await b.newContext({ viewport: { width: 1600, height: 1200 } })
for (const [slug, html] of [
  ['arcus-saas', join(HERE, 'arcus-saas.html')],
  ['spring-session-data-arcus', join(HERE, 'spring-session-data-arcus.html')],
  ['monitoring-system', join(HERE, 'monitoring-system.html')],
]) {
  const p = await ctx.newPage()
  await p.goto(pathToFileURL(html).href, { waitUntil: 'networkidle' })
  await p.evaluate(async () => { await document.fonts.ready; for (const i of document.images) await i.decode().catch(() => {}) })
  const out = join(ROOT, 'docs/public/images/projects', slug, 'cover.jpg')
  await p.screenshot({ path: out, type: 'jpeg', quality: 88 })
  console.log('wrote', out.replace(ROOT + '/', ''))
  await p.close()
}
await b.close()
