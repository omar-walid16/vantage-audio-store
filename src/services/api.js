/**
 * Service layer.
 *
 * Every screen talks to this object and nothing else. Today it resolves against
 * seeded data in localStorage with a small artificial delay, which is enough for
 * the app to run as a static site with no backend. To point it at a real API,
 * replace the bodies below with `fetch` calls - the method signatures and the
 * shapes they return are the contract the UI is written against.
 */
import { seedProducts, categories as seedCategories } from '../data/products.js'
import { KEYS, read, write, resetAll } from './storage.js'

const LATENCY = 260

const delay = (value, ms = LATENCY) =>
  new Promise((resolve) => setTimeout(() => resolve(value), ms))

const clone = (value) => JSON.parse(JSON.stringify(value))

/** Mock-only password hash. Real auth belongs on a server, never in the client. */
function hashPassword(password) {
  let hash = 5381
  for (let i = 0; i < password.length; i += 1) {
    hash = ((hash << 5) + hash + password.charCodeAt(i)) >>> 0
  }
  return `mock$${hash.toString(16)}`
}

const slugify = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

const orderNumber = () => {
  const n = Math.floor(1000 + Math.random() * 9000)
  const stamp = Date.now().toString().slice(-4)
  return `VA-${stamp}${n}`
}

function seedOrdersFor(userId) {
  const products = read(KEYS.products, [])
  const byId = (id) => products.find((p) => p.id === id)
  const line = (id, qty) => {
    const product = byId(id)
    return {
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      qty,
      image: product.image,
    }
  }
  return [
    {
      id: 'VA-2417',
      userId,
      items: [line('p-halo-one', 1), line('p-ridge-stand', 1)],
      subtotal: 438,
      shipping: 0,
      tax: 35.04,
      total: 473.04,
      status: 'Delivered',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 26).toISOString(),
      customer: {
        name: 'Omar Walid',
        email: 'demo@vantage.audio',
        phone: '+20 10 2524 4641',
        address: '14 El Geish Street',
        city: 'Cairo',
        postalCode: '11511',
        country: 'Egypt',
      },
      payment: { brand: 'Visa', last4: '4242' },
    },
    {
      id: 'VA-2388',
      userId,
      items: [line('p-orbit-air', 2)],
      subtotal: 358,
      shipping: 0,
      tax: 28.64,
      total: 386.64,
      status: 'Shipped',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4).toISOString(),
      customer: {
        name: 'Omar Walid',
        email: 'demo@vantage.audio',
        phone: '+20 10 2524 4641',
        address: '14 El Geish Street',
        city: 'Cairo',
        postalCode: '11511',
        country: 'Egypt',
      },
      payment: { brand: 'Mastercard', last4: '8210' },
    },
  ]
}

/** First-run data: products, two demo accounts and two orders for the demo account. */
function ensureSeed() {
  const products = read(KEYS.products)
  if (!products) {
    write(KEYS.products, seedProducts)
  }
  const users = read(KEYS.users)
  if (!users) {
    const seededUsers = [
      {
        id: 'u-demo',
        name: 'Omar Walid',
        email: 'demo@vantage.audio',
        role: 'customer',
        passwordHash: hashPassword('demo1234'),
        createdAt: new Date().toISOString(),
      },
      {
        id: 'u-admin',
        name: 'Store Admin',
        email: 'admin@vantage.audio',
        role: 'admin',
        passwordHash: hashPassword('admin1234'),
        createdAt: new Date().toISOString(),
      },
    ]
    write(KEYS.users, seededUsers)
  }
  const orders = read(KEYS.orders)
  if (!orders) {
    write(KEYS.orders, seedOrdersFor('u-demo'))
  }
  write(KEYS.seeded, true)
}

ensureSeed()

const publicUser = (user) => (user ? { id: user.id, name: user.name, email: user.email, role: user.role } : null)

const sorters = {
  featured: (a, b) => Number(Boolean(b.badge)) - Number(Boolean(a.badge)) || b.rating - a.rating,
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  rating: (a, b) => b.rating - a.rating,
  newest: (a, b) => String(b.id).localeCompare(String(a.id)),
}

export const api = {
  products: {
    /** @param {{search?:string, category?:string, maxPrice?:number, inStock?:boolean, sort?:string}} query */
    async list(query = {}) {
      const { search = '', category = 'All', maxPrice = null, inStock = false, sort = 'featured' } = query
      const products = read(KEYS.products, [])
      const term = search.trim().toLowerCase()
      const filtered = products.filter((product) => {
        const matchesTerm =
          !term ||
          [product.name, product.tagline, product.category, product.shortDescription]
            .join(' ')
            .toLowerCase()
            .includes(term)
        const matchesCategory = !category || category === 'All' || product.category === category
        const matchesPrice = maxPrice == null || product.price <= maxPrice
        const matchesStock = !inStock || product.stock > 0
        return matchesTerm && matchesCategory && matchesPrice && matchesStock
      })
      const sorter = sorters[sort] || sorters.featured
      return delay(clone(filtered.sort(sorter)))
    },

    async get(idOrSlug) {
      const products = read(KEYS.products, [])
      const product = products.find((item) => item.id === idOrSlug || item.slug === idOrSlug)
      if (!product) throw new Error('Product not found')
      return delay(clone(product))
    },

    async related(product, limit = 4) {
      const products = read(KEYS.products, [])
      const sameCategory = products.filter(
        (item) => item.id !== product.id && item.category === product.category,
      )
      const rest = products.filter((item) => item.id !== product.id && item.category !== product.category)
      return delay(clone([...sameCategory, ...rest].slice(0, limit)))
    },

    async categories() {
      const products = read(KEYS.products, [])
      const used = new Set(products.map((product) => product.category))
      const ordered = seedCategories.filter((category) => used.has(category))
      return delay([...ordered, ...[...used].filter((category) => !ordered.includes(category))], 60)
    },

    async create(input) {
      const products = read(KEYS.products, [])
      const name = (input.name || '').trim()
      if (!name) throw new Error('Product name is required')
      const product = {
        id: `p-${Date.now().toString(36)}`,
        slug: slugify(input.slug || name),
        name,
        tagline: input.tagline || '',
        category: input.category || 'Accessories',
        price: Number(input.price) || 0,
        compareAt: input.compareAt ? Number(input.compareAt) : null,
        rating: Number(input.rating) || 0,
        reviewCount: Number(input.reviewCount) || 0,
        stock: Number(input.stock) || 0,
        badge: input.badge || null,
        colors: input.colors || [],
        shortDescription: input.shortDescription || '',
        description: input.description || '',
        features: input.features || [],
        specs: input.specs || [],
        image: input.image || 'images/halo.png',
      }
      write(KEYS.products, [product, ...products])
      return delay(clone(product), 180)
    },

    async update(id, patch) {
      const products = read(KEYS.products, [])
      const index = products.findIndex((product) => product.id === id)
      if (index === -1) throw new Error('Product not found')
      const next = {
        ...products[index],
        ...patch,
        price: Number(patch.price ?? products[index].price),
        stock: Number(patch.stock ?? products[index].stock),
      }
      if (patch.name) next.slug = products[index].slug || slugify(patch.name)
      products[index] = next
      write(KEYS.products, products)
      return delay(clone(next), 180)
    },

    async remove(id) {
      const products = read(KEYS.products, [])
      write(
        KEYS.products,
        products.filter((product) => product.id !== id),
      )
      return delay({ ok: true }, 180)
    },

    async resetCatalogue() {
      resetAll()
      ensureSeed()
      return delay({ ok: true })
    },
  },

  auth: {
    async currentUser() {
      const session = read(KEYS.session)
      if (!session) return delay(null, 40)
      const users = read(KEYS.users, [])
      return delay(publicUser(users.find((user) => user.id === session.userId)) ?? null, 40)
    },

    async login({ email, password }) {
      const users = read(KEYS.users, [])
      const user = users.find((item) => item.email.toLowerCase() === String(email).trim().toLowerCase())
      if (!user || user.passwordHash !== hashPassword(password)) {
        throw new Error('That email and password do not match an account.')
      }
      write(KEYS.session, { userId: user.id, startedAt: new Date().toISOString() })
      return delay(publicUser(user))
    },

    async signup({ name, email, password }) {
      const users = read(KEYS.users, [])
      const exists = users.some((user) => user.email.toLowerCase() === String(email).trim().toLowerCase())
      if (exists) throw new Error('An account with that email already exists.')
      const user = {
        id: `u-${Date.now().toString(36)}`,
        name: String(name).trim(),
        email: String(email).trim(),
        role: 'customer',
        passwordHash: hashPassword(password),
        createdAt: new Date().toISOString(),
      }
      write(KEYS.users, [...users, user])
      write(KEYS.session, { userId: user.id, startedAt: new Date().toISOString() })
      return delay(publicUser(user))
    },

    async logout() {
      write(KEYS.session, null)
      return delay({ ok: true }, 40)
    },
  },

  orders: {
    async create({ items, customer, payment, userId }) {
      const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0)
      const shipping = subtotal >= 150 ? 0 : 12
      const tax = Math.round(subtotal * 0.08 * 100) / 100
      const order = {
        id: orderNumber(),
        userId: userId || null,
        items,
        subtotal,
        shipping,
        tax,
        total: Math.round((subtotal + shipping + tax) * 100) / 100,
        status: 'Processing',
        createdAt: new Date().toISOString(),
        customer,
        payment,
      }
      const orders = read(KEYS.orders, [])
      write(KEYS.orders, [order, ...orders])
      return delay(clone(order), 900)
    },

    async get(id) {
      const orders = read(KEYS.orders, [])
      const order = orders.find((item) => item.id === id)
      if (!order) throw new Error('Order not found')
      return delay(clone(order), 120)
    },

    async listMine(userId) {
      const orders = read(KEYS.orders, [])
      return delay(
        clone(orders.filter((order) => order.userId === userId).sort((a, b) => b.createdAt.localeCompare(a.createdAt))),
        160,
      )
    },

    async listAll() {
      const orders = read(KEYS.orders, [])
      return delay(clone(orders.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt))), 160)
    },

    async updateStatus(id, status) {
      const orders = read(KEYS.orders, [])
      const next = orders.map((order) => (order.id === id ? { ...order, status } : order))
      write(KEYS.orders, next)
      return delay({ ok: true }, 120)
    },
  },
}

export const money = (value) => {
  const amount = Number(value) || 0
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

export const asset = (path) => {
  if (!path) return ''
  if (/^https?:\/\//.test(path)) return path
  return `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`
}
