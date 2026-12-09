import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import puppeteer from 'puppeteer'

const root = path.resolve('dist')
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.png': 'image/png' }

const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0])
  let file = path.join(root, url)
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(root, 'index.html')
  res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' })
  fs.createReadStream(file).pipe(res)
})
await new Promise((r) => server.listen(4173, r))

const browser = await puppeteer.launch({ args: ['--no-sandbox', '--font-render-hinting=none'] })
const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 })

const cart = [
  { productId: 'p-halo-one', slug: 'halo-one', name: 'Halo One', price: 349, image: 'images/halo.jpg', qty: 1 },
  { productId: 'p-ridge-stand', slug: 'ridge-stand', name: 'Ridge Stand', price: 89, image: 'images/ridge.jpg', qty: 1 },
  { productId: 'p-ember-dac', slug: 'ember-dac', name: 'Ember DAC', price: 279, image: 'images/ember.jpg', qty: 1 },
]

const settle = async (ms = 900) => {
  await new Promise((r) => setTimeout(r, ms))
  await page.evaluate(() => document.fonts.ready)
}

async function shot(name, url, { full = false, prep } = {}) {
  await page.goto(`http://localhost:4173${url}`, { waitUntil: 'networkidle2' })
  if (prep) {
    await page.evaluate(prep)
    await page.reload({ waitUntil: 'networkidle2' })
  }
  await settle()
  await page.screenshot({ path: `/downloads/shots/${name}.png`, fullPage: full })
  await page.screenshot({ path: `docs/screenshots/${name}.jpg`, fullPage: full, type: 'jpeg', quality: 88 })
  console.log('shot', name)
}

await shot('home', '/')
await shot('shop', '/shop')
await shot('product', '/product/halo-one')
await shot('checkout', '/checkout', {
  prep: `localStorage.setItem('vantage:cart:v1', ${JSON.stringify(JSON.stringify(cart))})`,
})
await shot('account', '/account', {
  prep: `localStorage.setItem('vantage:session:v1', JSON.stringify({ userId: 'u-demo', startedAt: new Date().toISOString() }))`,
})
await shot('admin', '/admin', {
  prep: `localStorage.setItem('vantage:session:v1', JSON.stringify({ userId: 'u-admin', startedAt: new Date().toISOString() }))`,
})

// mobile
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 })
await shot('home-mobile', '/')

await browser.close()
server.close()
