// Renders the card pictures in this folder to docs/public/images/projects/<slug>/cover.jpg (1600×1200 JPEG).
// Needs Playwright (not a site dependency) and, for Footprint, the site preview on port 4173:
//   npm run docs:build && npx vitepress preview docs --port 4173
//   PLAYWRIGHT=<folder with playwright>/node_modules/playwright/index.mjs node design/covers/render.mjs <scratch folder>
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const { chromium } = await import(process.env.PLAYWRIGHT ? pathToFileURL(process.env.PLAYWRIGHT).href : 'playwright')

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(HERE, '../..')
const SCRATCH = process.argv[2]
if (!SCRATCH) throw new Error('usage: node design/covers/render.mjs <scratch folder for the Footprint capture>')

const b = await chromium.launch()
// Footprint: capture the real docs home in dark mode.
const shot = join(SCRATCH, 'footprint-docs.png')
{
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  await ctx.addInitScript(() => localStorage.setItem('vitepress-theme-appearance', 'dark'))
  const p = await ctx.newPage()
  await p.goto('http://localhost:4173/docs/', { waitUntil: 'networkidle' })
  await p.evaluate(() => document.fonts.ready)
  await p.screenshot({ path: shot })
  await ctx.close()
}
const footprintHtml = join(SCRATCH, 'footprint-cover.html')
writeFileSync(footprintHtml, readFileSync(join(HERE, 'footprint.html'), 'utf8')
  .replace('href="base.css"', `href="${pathToFileURL(join(HERE, 'base.css'))}"`)
  .replace('FOOTPRINT_SHOT', pathToFileURL(shot).href))

const ctx = await b.newContext({ viewport: { width: 1600, height: 1200 } })
for (const [slug, html] of [
  ['arcus-saas', join(HERE, 'arcus-saas.html')],
  ['spring-session-data-arcus', join(HERE, 'spring-session-data-arcus.html')],
  ['monitoring-system', join(HERE, 'monitoring-system.html')],
  ['footprint', footprintHtml],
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
