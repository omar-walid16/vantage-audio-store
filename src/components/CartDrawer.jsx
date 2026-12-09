import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'
import { asset, money } from '../services/api.js'
import QuantityStepper from './QuantityStepper.jsx'

export default function CartDrawer() {
  const { items, isOpen, closeCart, setQty, removeItem, subtotal, freeShippingRemaining, freeShippingAt } = useCart()

  return (
    <div className={`cart-drawer ${isOpen ? 'is-open' : ''}`} aria-hidden={!isOpen}>
      <button type="button" className="cart-drawer__scrim" onClick={closeCart} tabIndex={isOpen ? 0 : -1} aria-label="Close bag" />
      <aside className="cart-drawer__panel" role="dialog" aria-label="Shopping bag" aria-modal="true">
        <header className="cart-drawer__header">
          <h2>Your bag</h2>
          <button type="button" className="icon-button" onClick={closeCart} aria-label="Close bag">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </header>

        {items.length === 0 ? (
          <div className="cart-drawer__empty">
            <p>Your bag is empty.</p>
            <Link to="/shop" className="button button--dark" onClick={closeCart}>
              Browse the catalogue
            </Link>
          </div>
        ) : (
          <>
            <div className="cart-drawer__shipping">
              {freeShippingRemaining > 0 ? (
                <p>
                  <strong>{money(freeShippingRemaining)}</strong> away from free shipping
                </p>
              ) : (
                <p>Free shipping unlocked.</p>
              )}
              <div className="meter">
                <span style={{ width: `${Math.min(100, (subtotal / freeShippingAt) * 100)}%` }} />
              </div>
            </div>

            <ul className="cart-lines">
              {items.map((item) => (
                <li key={item.productId} className="cart-line">
                  <Link to={`/product/${item.slug}`} onClick={closeCart} className="cart-line__media">
                    <img src={asset(item.image)} alt={item.name} />
                  </Link>
                  <div className="cart-line__info">
                    <div className="cart-line__top">
                      <Link to={`/product/${item.slug}`} onClick={closeCart}>
                        {item.name}
                      </Link>
                      <button type="button" className="link-button" onClick={() => removeItem(item.productId)}>
                        Remove
                      </button>
                    </div>
                    <p className="cart-line__price">{money(item.price)}</p>
                    <div className="cart-line__bottom">
                      <QuantityStepper value={item.qty} onChange={(qty) => setQty(item.productId, qty)} />
                      <strong>{money(item.price * item.qty)}</strong>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <footer className="cart-drawer__footer">
              <div className="cart-total">
                <span>Subtotal</span>
                <strong>{money(subtotal)}</strong>
              </div>
              <p className="fine-print">Taxes and shipping calculated at checkout.</p>
              <Link to="/checkout" className="button button--dark button--block" onClick={closeCart}>
                Checkout
              </Link>
              <button type="button" className="link-button link-button--center" onClick={closeCart}>
                Continue shopping
              </button>
            </footer>
          </>
        )}
      </aside>
    </div>
  )
}
