// Rasterises docs/public/favicon.svg to favicon.ico (16 and 32 px PNG entries) and apple-touch-icon.png (180 px).
// Needs Playwright (not a site dependency):
//   PLAYWRIGHT=<folder with playwright>/node_modules/playwright/index.mjs node design/favicon/render.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const { chromium } = await import(process.env.PLAYWRIGHT ? pathToFileURL(process.env.PLAYWRIGHT).href : 'playwright')

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const PUBLIC = join(ROOT, 'docs/public')
const svg = readFileSync(join(PUBLIC, 'favicon.svg'), 'utf8')
// iOS rounds the touch icon itself and shows transparent corners as black, so that one is a full square.
const square = svg.replace(/<rect([^>]*) rx="\d+"/, '<rect$1')

const b = await chromium.launch()
const page = await b.newPage()
async function png(source, size) {
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(`<style>html,body{margin:0;background:transparent}img{display:block}</style>
    <img width="${size}" height="${size}" src="data:image/svg+xml;base64,${Buffer.from(source).toString('base64')}">`)
  await page.evaluate(() => document.images[0].decode())
  return page.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: size, height: size } })
}

/** An ICO container (ICONDIR + one ICONDIRENTRY per image) holding PNG payloads. */
function ico(images) {
  const head = Buffer.alloc(6 + 16 * images.length)
  head.writeUInt16LE(0, 0) // reserved
  head.writeUInt16LE(1, 2) // type: icon
  head.writeUInt16LE(images.length, 4)
  let offset = head.length
  images.forEach(({ size, data }, i) => {
    const e = 6 + 16 * i
    head[e] = size % 256 // width (0 means 256)
    head[e + 1] = size % 256 // height
    head[e + 2] = 0 // palette colours
    head[e + 3] = 0 // reserved
    head.writeUInt16LE(1, e + 4) // colour planes
    head.writeUInt16LE(32, e + 6) // bits per pixel
    head.writeUInt32LE(data.length, e + 8)
    head.writeUInt32LE(offset, e + 12)
    offset += data.length
  })
  return Buffer.concat([head, ...images.map((i) => i.data)])
}

const sizes = [16, 32]
const images = []
for (const size of sizes) images.push({ size, data: await png(svg, size) })
writeFileSync(join(PUBLIC, 'favicon.ico'), ico(images))
writeFileSync(join(PUBLIC, 'apple-touch-icon.png'), await png(square, 180))
await b.close()
console.log('wrote docs/public/favicon.ico (16, 32) and docs/public/apple-touch-icon.png (180)')
