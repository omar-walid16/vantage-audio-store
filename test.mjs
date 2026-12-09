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
await new Promise((r) => server.listen(4174, r))

const browser = await puppeteer.launch({ args: ['--no-sandbox'] })
const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 900 })
const errors = []
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message))
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()) })
const base = 'http://localhost:4174'
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const check = (label, ok, extra = '') => console.log(`${ok ? 'PASS' : 'FAIL'} ${label}${extra ? ' — ' + extra : ''}`)

// 1 catalogue
await page.goto(base + '/shop', { waitUntil: 'networkidle2' })
await page.waitForSelector('.product-card')
let cards = await page.$$eval('.product-card', (els) => els.length)
check('catalogue shows 8 products', cards === 8, `${cards} cards`)

const pills = await page.$$('.filter-pill')
await pills[1].click()
await wait(700)
cards = await page.$$eval('.product-card', (els) => els.length)
check('category filter narrows to 2 headphones', cards === 2, `${cards} cards`)

// 2 search
await page.goto(base + '/shop?q=stand', { waitUntil: 'networkidle2' })
await wait(800)
cards = await page.$$eval('.product-card', (els) => els.length)
check('search "stand" returns 1', cards === 1, `${cards} cards`)

// 3 add to cart
await page.goto(base + '/product/halo-one', { waitUntil: 'networkidle2' })
await page.waitForSelector('.pdp__buy .button')
const addBtns = await page.$$('.pdp__buy button')
await addBtns[addBtns.length - 1].click()
await wait(600)
const drawerOpen = await page.$eval('.cart-drawer', (el) => el.classList.contains('is-open'))
check('cart drawer opens after add', drawerOpen)
await page.reload({ waitUntil: 'networkidle2' })
const cartCount = await page.$eval('.cart-button__count', (el) => el.textContent)
check('cart persists across reload', cartCount === '1', `count=${cartCount}`)

// 4 checkout validation then order
await page.goto(base + '/checkout', { waitUntil: 'networkidle2' })
await page.click('button[type="submit"]')
await wait(500)
let errs = await page.$$eval('.field-error', (els) => els.length)
check('empty checkout shows validation errors', errs > 0, `${errs} errors`)

const fill = async (id, value) => {
  await page.click('#' + id, { clickCount: 3 })
  await page.type('#' + id, value)
}
await fill('name', 'Omar Walid')
await fill('email', 'omar@example.com')
await fill('address', '14 El Geish Street')
await fill('city', 'Cairo')
await fill('postalCode', '11511')
await fill('country', 'Egypt')
await fill('cardName', 'OMAR WALID')
await fill('cardNumber', '4242424242424242')
await fill('expiry', '1229')
await fill('cvc', '123')
await page.click('button[type="submit"]')
await page.waitForSelector('.order-hero', { timeout: 20000 })
const orderTitle = await page.$eval('.order-hero h1', (el) => el.textContent)
check('order placed, confirmation shown', orderTitle.includes('Thank you'), orderTitle.trim())
const cartAfter = await page.$eval('.cart-button__count', (el) => el.textContent)
check('cart cleared after order', cartAfter === '0', `count=${cartAfter}`)

// 5 admin login via seeded admin + product create
await page.goto(base + '/login', { waitUntil: 'networkidle2' })
await page.click('.demo-accounts button:nth-of-type(2)')
await page.click('.auth-form button[type="submit"]')
await page.waitForSelector('.stat-grid', { timeout: 15000 })
check('admin login lands on dashboard', true)
const revenue = await page.$eval('.stat-card strong', (el) => el.textContent)
check('dashboard shows revenue', revenue.startsWith('$'), revenue)
await page.click('.account-head__actions .button')
await page.waitForSelector('.modal__panel')
await page.type('.modal__panel input', 'Test Product')
const priceInput = await page.$$('.modal__panel input[type="number"]')
await priceInput[0].type('199')
await page.click('.modal__footer button[type="submit"]')
await wait(1500)
const rowText = await page.evaluate(() => document.body.innerText)
check('product created appears in admin table', rowText.includes('Test Product'))
await page.goto(base + '/shop?q=Test', { waitUntil: 'networkidle2' })
await wait(800)
const found = await page.evaluate(() => document.body.innerText.includes('Test Product'))
check('new product is live in the storefront', found)

// 6 customer order history
await page.goto(base + '/login', { waitUntil: 'networkidle2' })
await page.click('.demo-accounts button:nth-of-type(1)')
await page.click('.auth-form button[type="submit"]')
await page.waitForSelector('.order-row', { timeout: 15000 })
const rows = await page.$$eval('.order-row', (els) => els.length)
check('demo customer sees 2 seeded orders', rows === 2, `${rows} rows`)

// 7 mobile layout sanity
await page.setViewport({ width: 390, height: 844 })
await page.goto(base + '/shop', { waitUntil: 'networkidle2' })
await wait(700)
const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
check('no horizontal overflow on mobile shop', overflow <= 1, `${overflow}px overflow`)
await page.goto(base + '/', { waitUntil: 'networkidle2' })
await wait(700)
const overflowHome = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
check('no horizontal overflow on mobile home', overflowHome <= 1, `${overflowHome}px overflow`)

console.log('--- runtime errors ---')
console.log(errors.length ? errors.slice(0, 10).join('\n') : 'none')
await browser.close()
server.close()
