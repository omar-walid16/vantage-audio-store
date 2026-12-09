import { useCallback, useEffect, useMemo, useState } from 'react'
import { api, asset, money } from '../services/api.js'
import { useToast } from '../context/ToastContext.jsx'

const imageOptions = [
  'images/halo.jpg',
  'images/orbit.jpg',
  'images/monolith.jpg',
  'images/slate.jpg',
  'images/pebble.jpg',
  'images/ember.jpg',
  'images/drift.jpg',
  'images/ridge.jpg',
]

const categoryOptions = ['Headphones', 'Speakers', 'Turntables', 'Accessories']
const statusOptions = ['Processing', 'Shipped', 'Delivered', 'Cancelled']

const blankProduct = {
  name: '',
  tagline: '',
  category: 'Headphones',
  price: '',
  compareAt: '',
  stock: '',
  badge: '',
  image: 'images/halo.jpg',
  shortDescription: '',
  description: '',
  featuresText: '',
  specsText: '',
}

const toForm = (product) => ({
  name: product.name,
  tagline: product.tagline || '',
  category: product.category,
  price: String(product.price),
  compareAt: product.compareAt ? String(product.compareAt) : '',
  stock: String(product.stock),
  badge: product.badge || '',
  image: product.image,
  shortDescription: product.shortDescription || '',
  description: product.description || '',
  featuresText: (product.features || []).join('\n'),
  specsText: (product.specs || []).map(([label, value]) => `${label}: ${value}`).join('\n'),
})

export default function Admin() {
  const { push } = useToast()
  const [tab, setTab] = useState('overview')
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [editor, setEditor] = useState(null)
  const [form, setForm] = useState(blankProduct)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')

  const load = useCallback(async () => {
    const [productList, orderList] = await Promise.all([api.products.list({ sort: 'featured' }), api.orders.listAll()])
    setProducts(productList)
    setOrders(orderList)
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const stats = useMemo(() => {
    const revenue = orders.filter((order) => order.status !== 'Cancelled').reduce((sum, order) => sum + order.total, 0)
    const units = orders.reduce((sum, order) => sum + order.items.reduce((count, item) => count + item.qty, 0), 0)
    const lowStock = products.filter((product) => product.stock < 10)
    return { revenue, units, lowStock, openOrders: orders.filter((order) => order.status === 'Processing').length }
  }, [orders, products])

  const filteredProducts = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return products
    return products.filter((product) => `${product.name} ${product.category}`.toLowerCase().includes(term))
  }, [products, query])

  const openCreate = () => {
    setEditor({ mode: 'create' })
    setForm(blankProduct)
    setError('')
  }

  const openEdit = (product) => {
    setEditor({ mode: 'edit', id: product.id })
    setForm(toForm(product))
    setError('')
  }

  const closeEditor = () => {
    setEditor(null)
    setError('')
  }

  const change = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }))

  const save = async (event) => {
    event.preventDefault()
    if (!form.name.trim() || !form.price) {
      setError('A product needs at least a name and a price.')
      return
    }
    setSaving(true)
    setError('')
    const payload = {
      name: form.name.trim(),
      tagline: form.tagline.trim(),
      category: form.category,
      price: Number(form.price),
      compareAt: form.compareAt ? Number(form.compareAt) : null,
      stock: Number(form.stock) || 0,
      badge: form.badge.trim() || null,
      image: form.image,
      shortDescription: form.shortDescription.trim(),
      description: form.description.trim(),
      features: form.featuresText.split('\n').map((line) => line.trim()).filter(Boolean),
      specs: form.specsText
        .split('\n')
        .map((line) => line.split(':'))
        .filter((parts) => parts.length >= 2)
        .map((parts) => [parts[0].trim(), parts.slice(1).join(':').trim()]),
    }
    try {
      if (editor.mode === 'create') {
        await api.products.create(payload)
        push(`${payload.name} created`)
      } else {
        await api.products.update(editor.id, payload)
        push(`${payload.name} updated`)
      }
      await load()
      closeEditor()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const remove = async (product) => {
    const confirmed = window.confirm(`Delete ${product.name}? This cannot be undone.`)
    if (!confirmed) return
    await api.products.remove(product.id)
    push(`${product.name} deleted`)
    load()
  }

  const changeStatus = async (orderId, status) => {
    await api.orders.updateStatus(orderId, status)
    setOrders((current) => current.map((order) => (order.id === orderId ? { ...order, status } : order)))
    push(`Order ${orderId} marked ${status.toLowerCase()}`)
  }

  if (loading) {
    return (
      <div className="page-loading">
        <span className="spinner" />
      </div>
    )
  }

  return (
    <div className="page-shell">
      <header className="account-head">
        <div>
          <p className="eyebrow">Store dashboard</p>
          <h1>Operations</h1>
          <p className="page-head__lede">Manage the catalogue and move orders along. Changes save to this browser.</p>
        </div>
        <div className="account-head__actions">
          <button type="button" className="button button--dark" onClick={openCreate}>
            New product
          </button>
        </div>
      </header>

      <div className="tabs" role="tablist">
        {[
          ['overview', 'Overview'],
          ['products', 'Products'],
          ['orders', 'Orders'],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={`tab ${tab === id ? 'is-active' : ''}`}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <>
          <div className="stat-grid">
            <div className="stat-card">
              <p className="eyebrow">Revenue</p>
              <strong>{money(stats.revenue)}</strong>
              <span className="fine-print">All orders except cancelled</span>
            </div>
            <div className="stat-card">
              <p className="eyebrow">Orders</p>
              <strong>{orders.length}</strong>
              <span className="fine-print">{stats.openOrders} awaiting fulfilment</span>
            </div>
            <div className="stat-card">
              <p className="eyebrow">Units sold</p>
              <strong>{stats.units}</strong>
              <span className="fine-print">Across {orders.length} orders</span>
            </div>
            <div className="stat-card">
              <p className="eyebrow">Low stock</p>
              <strong>{stats.lowStock.length}</strong>
              <span className="fine-print">Products under 10 units</span>
            </div>
          </div>

          <section className="section">
            <header className="section__head">
              <div>
                <p className="eyebrow">Attention</p>
                <h2>Low stock</h2>
              </div>
              <button type="button" className="link-arrow" onClick={() => setTab('products')}>
                Manage products
              </button>
            </header>
            {stats.lowStock.length === 0 ? (
              <p className="fine-print">Everything is above ten units.</p>
            ) : (
              <ul className="mini-list">
                {stats.lowStock.map((product) => (
                  <li key={product.id}>
                    <img src={asset(product.image)} alt="" />
                    <span>{product.name}</span>
                    <strong>{product.stock} left</strong>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="section">
            <header className="section__head">
              <div>
                <p className="eyebrow">Latest</p>
                <h2>Recent orders</h2>
              </div>
            </header>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.slice(0, 5).map((order) => (
                    <tr key={order.id}>
                      <td>{order.id}</td>
                      <td>{order.customer.name}</td>
                      <td>{new Date(order.createdAt).toLocaleDateString('en-GB')}</td>
                      <td>{money(order.total)}</td>
                      <td>
                        <span className={`status status--${order.status.toLowerCase()}`}>{order.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {tab === 'products' && (
        <section className="section">
          <div className="admin-toolbar">
            <label className="field field--inline">
              <span className="field__label">Search</span>
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Name or category" />
            </label>
            <p className="fine-print">
              {filteredProducts.length} of {products.length} products
            </p>
          </div>
          <div className="table-wrap">
            <table className="data-table data-table--products">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Rating</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="cell-product">
                        <img src={asset(product.image)} alt="" />
                        <div>
                          <strong>{product.name}</strong>
                          <span className="fine-print">{product.tagline}</span>
                        </div>
                      </div>
                    </td>
                    <td>{product.category}</td>
                    <td>{money(product.price)}</td>
                    <td>
                      <span className={product.stock < 10 ? 'stock-low' : ''}>{product.stock}</span>
                    </td>
                    <td>{product.rating.toFixed(1)}</td>
                    <td>
                      <div className="row-actions">
                        <button type="button" className="link-button" onClick={() => openEdit(product)}>
                          Edit
                        </button>
                        <button type="button" className="link-button link-button--danger" onClick={() => remove(product)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'orders' && (
        <section className="section">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Date</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>{order.id}</td>
                    <td>
                      {order.customer.name}
                      <span className="fine-print">{order.customer.email}</span>
                    </td>
                    <td>{order.items.reduce((sum, item) => sum + item.qty, 0)}</td>
                    <td>{new Date(order.createdAt).toLocaleDateString('en-GB')}</td>
                    <td>{money(order.total)}</td>
                    <td>
                      <select
                        className="status-select"
                        value={order.status}
                        onChange={(event) => changeStatus(order.id, event.target.value)}
                        aria-label={`Status for order ${order.id}`}
                      >
                        {statusOptions.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {editor && (
        <div className="modal" role="dialog" aria-modal="true" aria-label={editor.mode === 'create' ? 'New product' : 'Edit product'}>
          <button type="button" className="modal__scrim" onClick={closeEditor} aria-label="Close" />
          <form className="modal__panel" onSubmit={save}>
            <header className="modal__header">
              <h2>{editor.mode === 'create' ? 'New product' : 'Edit product'}</h2>
              <button type="button" className="icon-button" onClick={closeEditor} aria-label="Close">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </header>

            <div className="modal__body">
              <div className="field-grid">
                <label className="field span-2">
                  <span className="field__label">Name</span>
                  <input value={form.name} onChange={change('name')} required />
                </label>
                <label className="field span-2">
                  <span className="field__label">Tagline</span>
                  <input value={form.tagline} onChange={change('tagline')} />
                </label>
                <label className="field">
                  <span className="field__label">Category</span>
                  <select value={form.category} onChange={change('category')}>
                    {categoryOptions.map((category) => (
                      <option key={category}>{category}</option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span className="field__label">Badge (optional)</span>
                  <input value={form.badge} onChange={change('badge')} placeholder="New" />
                </label>
                <label className="field">
                  <span className="field__label">Price (USD)</span>
                  <input type="number" min="0" step="1" value={form.price} onChange={change('price')} required />
                </label>
                <label className="field">
                  <span className="field__label">Compare at (optional)</span>
                  <input type="number" min="0" step="1" value={form.compareAt} onChange={change('compareAt')} />
                </label>
                <label className="field">
                  <span className="field__label">Stock</span>
                  <input type="number" min="0" step="1" value={form.stock} onChange={change('stock')} />
                </label>
                <label className="field">
                  <span className="field__label">Image</span>
                  <select value={form.image} onChange={change('image')}>
                    {imageOptions.map((image) => (
                      <option key={image} value={image}>
                        {image.replace('images/', '')}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field span-2">
                  <span className="field__label">Short description</span>
                  <textarea rows="2" value={form.shortDescription} onChange={change('shortDescription')} />
                </label>
                <label className="field span-2">
                  <span className="field__label">Full description</span>
                  <textarea rows="4" value={form.description} onChange={change('description')} />
                </label>
                <label className="field span-2">
                  <span className="field__label">Highlights (one per line)</span>
                  <textarea rows="4" value={form.featuresText} onChange={change('featuresText')} />
                </label>
                <label className="field span-2">
                  <span className="field__label">Specifications (label: value, one per line)</span>
                  <textarea rows="4" value={form.specsText} onChange={change('specsText')} />
                </label>
              </div>
              {error && <p className="form-alert">{error}</p>}
            </div>

            <footer className="modal__footer">
              <button type="button" className="button button--ghost" onClick={closeEditor}>
                Cancel
              </button>
              <button type="submit" className="button button--dark" disabled={saving}>
                {saving ? 'Saving…' : editor.mode === 'create' ? 'Create product' : 'Save changes'}
              </button>
            </footer>
          </form>
        </div>
      )}
    </div>
  )
}
