import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import puppeteer from 'puppeteer'
const root = path.resolve('dist')
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' }
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0])
  let file = path.join(root, url)
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(root, 'index.html')
  res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' })
  fs.createReadStream(file).pipe(res)
})
await new Promise((r) => server.listen(4175, r))
const cart = [
  { productId: 'p-halo-one', slug: 'halo-one', name: 'Halo One', price: 349, image: 'images/halo.jpg', qty: 1 },
  { productId: 'p-monolith-m2', slug: 'monolith-m2', name: 'Monolith M2', price: 749, image: 'images/monolith.jpg', qty: 1 },
]
const browser = await puppeteer.launch({ args: ['--no-sandbox'] })
const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 })
await page.goto('http://localhost:4175/shop', { waitUntil: 'networkidle2' })
await page.evaluate((c) => localStorage.setItem('vantage:cart:v1', JSON.stringify(c)), cart)
await page.reload({ waitUntil: 'networkidle2' })
await new Promise((r) => setTimeout(r, 900))
await page.click('.cart-button')
await new Promise((r) => setTimeout(r, 900))
await page.evaluate(() => document.fonts.ready)
await page.screenshot({ path: '/downloads/shots/cart.png' })
await page.screenshot({ path: 'docs/screenshots/cart.jpg', type: 'jpeg', quality: 88 })
console.log('cart shot done')
await browser.close()
server.close()
