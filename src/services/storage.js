/**
 * Tiny localStorage wrapper.
 *
 * Everything the store persists goes through here, so moving to a real backend
 * means deleting this file and the mock branch of `api.js` - nothing else in the
 * app touches storage directly.
 */
const PREFIX = 'vantage'

export const KEYS = {
  products: `${PREFIX}:products:v1`,
  orders: `${PREFIX}:orders:v1`,
  users: `${PREFIX}:users:v1`,
  session: `${PREFIX}:session:v1`,
  cart: `${PREFIX}:cart:v1`,
  seeded: `${PREFIX}:seeded:v1`,
}

export function read(key, fallback = null) {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch (error) {
    console.warn(`[storage] could not read ${key}`, error)
    return fallback
  }
}

export function write(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch (error) {
    console.warn(`[storage] could not write ${key}`, error)
    return false
  }
}

export function remove(key) {
  try {
    window.localStorage.removeItem(key)
  } catch (error) {
    console.warn(`[storage] could not remove ${key}`, error)
  }
}

export function resetAll() {
  Object.values(KEYS).forEach(remove)
}
