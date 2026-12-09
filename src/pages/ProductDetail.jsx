import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api, asset, money } from '../services/api.js'
import Rating from '../components/Rating.jsx'
import QuantityStepper from '../components/QuantityStepper.jsx'
import ProductCard from '../components/ProductCard.jsx'
import { useCart } from '../context/CartContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

export default function ProductDetail() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { add } = useCart()
  const { push } = useToast()
  const [product, setProduct] = useState(null)
  const [related, setRelated] = useState([])
  const [qty, setQty] = useState(1)
  const [color, setColor] = useState(0)
  const [status, setStatus] = useState('loading')
  const [openPanel, setOpenPanel] = useState('features')

  useEffect(() => {
    let alive = true
    setStatus('loading')
    setQty(1)
    setColor(0)
    api.products
      .get(slug)
      .then(async (found) => {
        if (!alive) return
        setProduct(found)
        setStatus('ready')
        const others = await api.products.related(found, 4)
        if (alive) setRelated(others)
      })
      .catch(() => {
        if (alive) setStatus('missing')
      })
    return () => {
      alive = false
    }
  }, [slug])

  if (status === 'loading') {
    return (
      <div className="page-loading">
        <span className="spinner" />
      </div>
    )
  }

  if (status === 'missing' || !product) {
    return (
      <div className="page-shell page-shell--narrow empty-state">
        <h1>We could not find that product</h1>
        <p>It may have been retired from the catalogue.</p>
        <Link to="/shop" className="button button--dark">
          Back to the shop
        </Link>
      </div>
    )
  }

  const handleAdd = () => {
    add(product, qty)
    push(`${product.name} added to your bag`)
  }

  const handleBuyNow = () => {
    add(product, qty)
    navigate('/checkout')
  }

  const panels = [
    { id: 'features', label: 'Highlights', content: (
      <ul className="detail-list">
        {product.features.map((feature) => (
          <li key={feature}>{feature}</li>
        ))}
      </ul>
    ) },
    { id: 'specs', label: 'Specifications', content: (
      <dl className="spec-table">
        {product.specs.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    ) },
    { id: 'shipping', label: 'Shipping & returns', content: (
      <div className="prose">
        <p>
          Ships within two business days from Cairo or Rotterdam, whichever is closer. Free over $150, $12 otherwise.
          Tracking is emailed the moment the label is printed.
        </p>
        <p>Thirty days to change your mind, two years of warranty on parts and labour, and spare pads, cables and belts in stock.</p>
      </div>
    ) },
  ]

  return (
    <div className="page-shell">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/shop">Shop</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/shop?category=${product.category}`}>{product.category}</Link>
        <span aria-hidden="true">/</span>
        <span>{product.name}</span>
      </nav>

      <div className="pdp">
        <div className="pdp__media">
          <img src={asset(product.image)} alt={product.name} />
          {product.badge && <span className="badge">{product.badge}</span>}
        </div>

        <div className="pdp__info">
          <p className="eyebrow">{product.category}</p>
          <h1>{product.name}</h1>
          <p className="pdp__tagline">{product.tagline}</p>
          <div className="pdp__rating">
            <Rating value={product.rating} count={product.reviewCount} size="md" />
            <span className="pdp__stock">
              {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
            </span>
          </div>

          <div className="pdp__price">
            <span>{money(product.price)}</span>
            {product.compareAt && <s>{money(product.compareAt)}</s>}
          </div>

          <p className="pdp__description">{product.shortDescription}</p>

          <div className="pdp__option">
            <span className="pdp__option-label">Finish</span>
            <div className="swatches">
              {product.colors.map((name, index) => (
                <button
                  key={name}
                  type="button"
                  className={`swatch ${index === color ? 'is-active' : ''}`}
                  onClick={() => setColor(index)}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>

          <div className="pdp__buy">
            <QuantityStepper value={qty} onChange={setQty} max={Math.max(1, Math.min(10, product.stock))} />
            <button type="button" className="button button--dark button--grow" onClick={handleAdd} disabled={product.stock === 0}>
              Add to bag
            </button>
          </div>
          <button type="button" className="button button--outline button--block" onClick={handleBuyNow} disabled={product.stock === 0}>
            Buy it now
          </button>

          <ul className="assurance">
            <li>Free shipping over $150</li>
            <li>30-day returns</li>
            <li>Two-year warranty</li>
          </ul>

          <div className="accordion">
            {panels.map((panel) => (
              <div key={panel.id} className={`accordion__item ${openPanel === panel.id ? 'is-open' : ''}`}>
                <button type="button" onClick={() => setOpenPanel(openPanel === panel.id ? '' : panel.id)}>
                  <span>{panel.label}</span>
                  <span className="accordion__sign" aria-hidden="true">
                    {openPanel === panel.id ? '−' : '+'}
                  </span>
                </button>
                {openPanel === panel.id && <div className="accordion__body">{panel.content}</div>}
              </div>
            ))}
          </div>
        </div>
      </div>

      <section className="section">
        <header className="section__head">
          <div>
            <p className="eyebrow">Pairs well with</p>
            <h2>Also in the range</h2>
          </div>
          <Link to="/shop" className="link-arrow">
            Shop all
          </Link>
        </header>
        <div className="product-grid">
          {related.map((item, index) => (
            <ProductCard key={item.id} product={item} index={index} />
          ))}
        </div>
      </section>
    </div>
  )
}
