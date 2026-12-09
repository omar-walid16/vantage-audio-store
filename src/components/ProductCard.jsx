import { Link } from 'react-router-dom'
import { asset, money } from '../services/api.js'
import Rating from './Rating.jsx'
import { useCart } from '../context/CartContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

export default function ProductCard({ product, index = 0 }) {
  const { add } = useCart()
  const { push } = useToast()

  const handleQuickAdd = (event) => {
    event.preventDefault()
    add(product, 1)
    push(`${product.name} added to your bag`)
  }

  return (
    <article className="product-card" style={{ '--stagger': `${Math.min(index, 8) * 45}ms` }}>
      <Link to={`/product/${product.slug}`} className="product-card__media">
        <img src={asset(product.image)} alt={product.name} loading="lazy" />
        {product.badge && <span className="badge">{product.badge}</span>}
        {product.compareAt && <span className="badge badge--sale">Save {money(product.compareAt - product.price)}</span>}
        <button type="button" className="product-card__quick-add" onClick={handleQuickAdd}>
          Quick add
        </button>
      </Link>
      <div className="product-card__body">
        <div className="product-card__meta">
          <span className="eyebrow">{product.category}</span>
          <Rating value={product.rating} count={product.reviewCount} />
        </div>
        <h3 className="product-card__name">
          <Link to={`/product/${product.slug}`}>{product.name}</Link>
        </h3>
        <p className="product-card__tagline">{product.tagline}</p>
        <div className="product-card__price">
          <span>{money(product.price)}</span>
          {product.compareAt && <s>{money(product.compareAt)}</s>}
        </div>
      </div>
    </article>
  )
}
