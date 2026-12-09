import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api, money } from '../services/api.js'
import ProductCard from '../components/ProductCard.jsx'

const sortOptions = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
]

const PRICE_MAX = 800

export default function Shop() {
  const [params, setParams] = useSearchParams()
  const category = params.get('category') || 'All'
  const search = params.get('q') || ''
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [sort, setSort] = useState('featured')
  const [maxPrice, setMaxPrice] = useState(PRICE_MAX)
  const [inStock, setInStock] = useState(false)
  const [filtersOpen, setFiltersOpen] = useState(false)

  useEffect(() => {
    api.products.categories().then(setCategories)
  }, [])

  useEffect(() => {
    let alive = true
    setLoading(true)
    api.products
      .list({ category, search, sort, maxPrice, inStock })
      .then((result) => {
        if (alive) setProducts(result)
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [category, search, sort, maxPrice, inStock])

  const updateParam = (key, value) => {
    const next = new URLSearchParams(params)
    if (!value || value === 'All') next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true })
  }

  const resetFilters = () => {
    setMaxPrice(PRICE_MAX)
    setInStock(false)
    setSort('featured')
    setParams(new URLSearchParams(), { replace: true })
  }

  const activeFilters = useMemo(
    () => (category !== 'All' ? 1 : 0) + (search ? 1 : 0) + (maxPrice < PRICE_MAX ? 1 : 0) + (inStock ? 1 : 0),
    [category, search, maxPrice, inStock],
  )

  return (
    <div className="page-shell">
      <header className="page-head">
        <p className="eyebrow">Catalogue</p>
        <h1>{search ? `Results for “${search}”` : category === 'All' ? 'Everything we make' : category}</h1>
        <p className="page-head__lede">
          Eight products, each built to stay in the range for years. Prices include a two-year warranty.
        </p>
      </header>

      <div className="shop-layout">
        <aside className={`filters ${filtersOpen ? 'is-open' : ''}`} aria-label="Filters">
          <div className="filters__group">
            <h3>Category</h3>
            <div className="filter-list">
              {['All', ...categories].map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`filter-pill ${category === item ? 'is-active' : ''}`}
                  onClick={() => updateParam('category', item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="filters__group">
            <h3>Max price</h3>
            <input
              type="range"
              min="80"
              max={PRICE_MAX}
              step="10"
              value={maxPrice}
              onChange={(event) => setMaxPrice(Number(event.target.value))}
              aria-label="Maximum price"
            />
            <p className="filters__value">Up to {money(maxPrice)}</p>
          </div>

          <div className="filters__group">
            <label className="checkbox">
              <input type="checkbox" checked={inStock} onChange={(event) => setInStock(event.target.checked)} />
              <span>In stock only</span>
            </label>
          </div>

          <div className="filters__group">
            <h3>Sort</h3>
            <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort products">
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <button type="button" className="link-button" onClick={resetFilters}>
            Reset filters
          </button>
        </aside>

        <div className="shop-results">
          <div className="shop-toolbar">
            <p>
              {loading ? 'Loading…' : `${products.length} ${products.length === 1 ? 'product' : 'products'}`}
              {activeFilters > 0 && <span className="shop-toolbar__filters"> · {activeFilters} filter(s) active</span>}
            </p>
            <button type="button" className="button button--ghost button--sm filter-toggle" onClick={() => setFiltersOpen((open) => !open)}>
              {filtersOpen ? 'Hide filters' : 'Filters'}
            </button>
          </div>

          {loading ? (
            <div className="product-grid">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="skeleton-card" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="empty-state empty-state--inset">
              <h2>Nothing matches those filters</h2>
              <p>Try widening the price range or clearing the search.</p>
              <button type="button" className="button button--dark" onClick={resetFilters}>
                Clear filters
              </button>
            </div>
          ) : (
            <div className="product-grid">
              {products.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
