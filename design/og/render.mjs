// Renders the link-preview picture (og:image) of the home and projects pages to docs/public/images/og/home.jpg:
// the top of the home page (header and hero, as a first-time visitor sees it, dark) at 1200×630 (user, 2026-12-22).
// Before, messengers took the first big picture on the page, the SaaS diagram.
// Drawn from the built site, so build and serve it first, then run with Playwright (not a site dependency):
//   npm run docs:build && npx vitepress preview docs --port 4173
//   PLAYWRIGHT=<folder with playwright>/node_modules/playwright/index.mjs node design/og/render.mjs [base URL]
import { writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const { chromium } = await import(process.env.PLAYWRIGHT ? pathToFileURL(process.env.PLAYWRIGHT).href : 'playwright')

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const BASE = process.argv[2] ?? 'http://localhost:4173'
const OUT = join(ROOT, 'docs/public/images/og/home.jpg')
// The 64px header and the 615px hero, 679px together, make 1.91:1 (1200×630) at 1294px wide.
const VIEW = { width: 1294, height: 679 }
const SIZE = { width: 1200, height: 630 }

const b = await chromium.launch()
// Reduced motion: the paw trail stands still with every print drawn, and the title is already revealed.
const ctx = await b.newContext({ viewport: VIEW, deviceScaleFactor: 2, reducedMotion: 'reduce' })
const p = await ctx.newPage()
await p.goto(BASE + '/', { waitUntil: 'networkidle' })
// A picture can't be pressed or scrolled: leave out the mode toggle, the Docs pill and the scroll cue.
await p.addStyleTag({ content: '.pf-hdr__nav, .pf-hero__scroll { visibility: hidden !important }' })
await p.evaluate(async () => { await document.fonts.ready })
await p.waitForTimeout(800)
const shot = await p.screenshot({ type: 'png' })

// Shrink the 2× shot to 1200×630 in the browser, which smooths it better than a 1× shot of the page.
const q = await ctx.newPage()
const jpeg = await q.evaluate(async ({ png, size }) => {
  const img = new Image()
  img.src = 'data:image/png;base64,' + png
  await img.decode()
  const c = document.createElement('canvas')
  c.width = size.width; c.height = size.height
  const g = c.getContext('2d')
  g.imageSmoothingQuality = 'high'
  g.drawImage(img, 0, 0, size.width, size.height)
  return c.toDataURL('image/jpeg', 0.86).split(',')[1]
}, { png: shot.toString('base64'), size: SIZE })
writeFileSync(OUT, Buffer.from(jpeg, 'base64'))
console.log('wrote', OUT.replace(ROOT + '/', ''), Math.round(Buffer.from(jpeg, 'base64').length / 1024) + ' KB')
await b.close()
