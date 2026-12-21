// Renders the card pictures in this folder to docs/public/images/projects/<slug>/cover.jpg (1600×1200 JPEG),
// and a light twin cover-light.jpg for each (base.css's :root.light colours; the monitoring laptop turns silver),
// then the two drawn diagrams again at 2400×1200 for their case studies (diagram.jpg, diagram-light.jpg).
// Needs Playwright (not a site dependency):
//   PLAYWRIGHT=<folder with playwright>/node_modules/playwright/index.mjs node design/covers/render.mjs
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const { chromium } = await import(process.env.PLAYWRIGHT ? pathToFileURL(process.env.PLAYWRIGHT).href : 'playwright')

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(HERE, '../..')

const b = await chromium.launch()
const ctx = await b.newContext({ viewport: { width: 1600, height: 1200 } })
for (const [slug, html, light] of [
  ['arcus-saas', join(HERE, 'arcus-saas.html'), false],
  ['arcus-saas', join(HERE, 'arcus-saas.html'), true],
  ['spring-session-data-arcus', join(HERE, 'spring-session-data-arcus.html'), false],
  ['spring-session-data-arcus', join(HERE, 'spring-session-data-arcus.html'), true],
  ['monitoring-system', join(HERE, 'monitoring-system.html'), false],
  ['monitoring-system', join(HERE, 'monitoring-system.html'), true], // silver laptop; the real dashboard stays dark
]) {
  const p = await ctx.newPage()
  await p.goto(pathToFileURL(html).href, { waitUntil: 'networkidle' })
  if (light) await p.evaluate(() => document.documentElement.classList.add('light'))
  await p.evaluate(async () => { await document.fonts.ready; for (const i of document.images) await i.decode().catch(() => {}) })
  const out = join(ROOT, 'docs/public/images/projects', slug, light ? 'cover-light.jpg' : 'cover.jpg')
  await p.screenshot({ path: out, type: 'jpeg', quality: 88 })
  console.log('wrote', out.replace(ROOT + '/', ''))
  await p.close()
}
// The case studies show the drawn diagrams wide (2:1, about as tall as the dashboard panel; user, 2026-12-22): the same
// page on a 2400px canvas, its content moved to the middle, so the dot grid and the glow run edge to edge.
const wide = await b.newContext({ viewport: { width: 2400, height: 1200 } })
for (const slug of ['arcus-saas', 'spring-session-data-arcus']) for (const light of [false, true]) {
  const p = await wide.newPage()
  await p.goto(pathToFileURL(join(HERE, `${slug}.html`)).href, { waitUntil: 'networkidle' })
  await p.addStyleTag({ content: 'html, body { width: 2400px } body > * { translate: 400px 0 }' })
  if (light) await p.evaluate(() => document.documentElement.classList.add('light'))
  await p.evaluate(async () => { await document.fonts.ready })
  const out = join(ROOT, 'docs/public/images/projects', slug, light ? 'diagram-light.jpg' : 'diagram.jpg')
  await p.screenshot({ path: out, type: 'jpeg', quality: 88 })
  console.log('wrote', out.replace(ROOT + '/', ''))
  await p.close()
}
await b.close()
