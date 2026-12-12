import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { api, asset, money } from '../services/api.js'

const steps = ['Processing', 'Shipped', 'Delivered']

export default function OrderConfirmation() {
  const { id } = useParams()
  const location = useLocation()
  const [order, setOrder] = useState(null)
  const [status, setStatus] = useState('loading')
  const justPlaced = Boolean(location.state?.justPlaced)

  useEffect(() => {
    let alive = true
    api.orders
      .get(id)
      .then((found) => {
        if (alive) {
          setOrder(found)
          setStatus('ready')
        }
      })
      .catch(() => {
        if (alive) setStatus('missing')
      })
    return () => {
      alive = false
    }
  }, [id])

  if (status === 'loading') {
    return (
      <div className="page-loading">
        <span className="spinner" />
      </div>
    )
  }

  if (status === 'missing' || !order) {
    return (
      <div className="page-shell page-shell--narrow empty-state">
        <h1>Order not found</h1>
        <p>That order number is not in this storefront.</p>
        <Link to="/shop" className="button button--dark">
          Back to the shop
        </Link>
      </div>
    )
  }

  const activeStep = Math.max(0, steps.indexOf(order.status))

  return (
    <div className="page-shell page-shell--narrow">
      <div className="order-hero">
        <span className="order-hero__mark" aria-hidden="true">
          ✓
        </span>
        <p className="eyebrow">{justPlaced ? 'Order placed' : 'Order'}</p>
        <h1>{justPlaced ? 'Thank you, the order is in.' : `Order ${order.id}`}</h1>
        <p className="page-head__lede">
          A receipt is on its way to {order.customer.email}. Order <strong>{order.id}</strong> was placed on{' '}
          {new Date(order.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}.
        </p>
      </div>

      <div className="order-card">
        <div className="order-progress">
          {steps.map((step, index) => (
            <div key={step} className={`order-progress__step ${index <= activeStep ? 'is-done' : ''}`}>
              <span className="order-progress__dot" />
              <span>{step}</span>
            </div>
          ))}
        </div>

        <ul className="order-items">
          {order.items.map((item) => (
            <li key={item.productId}>
              <img src={asset(item.image)} alt="" />
              <div>
                <Link to={`/product/${item.slug}`}>{item.name}</Link>
                <span className="fine-print">
                  Qty {item.qty} · {money(item.price)}
                </span>
              </div>
              <strong>{money(item.price * item.qty)}</strong>
            </li>
          ))}
        </ul>

        <dl className="summary-totals">
          <div>
            <dt>Subtotal</dt>
            <dd>{money(order.subtotal)}</dd>
          </div>
          <div>
            <dt>Shipping</dt>
            <dd>{order.shipping === 0 ? 'Free' : money(order.shipping)}</dd>
          </div>
          <div>
            <dt>Tax</dt>
            <dd>{money(order.tax)}</dd>
          </div>
          <div className="summary-totals__grand">
            <dt>Total</dt>
            <dd>{money(order.total)}</dd>
          </div>
        </dl>

        <div className="order-meta">
          <div>
            <h3>Shipping to</h3>
            <p>
              {order.customer.name}
              <br />
              {order.customer.address}
              <br />
              {order.customer.city} {order.customer.postalCode}
              <br />
              {order.customer.country}
            </p>
          </div>
          <div>
            <h3>Payment</h3>
            <p>
              {order.payment ? (
                <>
                  {order.payment.brand} ending {order.payment.last4}
                  <br />
                  Simulated payment
                </>
              ) : (
                <>
                  Demo checkout
                  <br />
                  No payment taken
                </>
              )}
            </p>
          </div>
          <div>
            <h3>Status</h3>
            <p>
              <span className={`status status--${order.status.toLowerCase()}`}>{order.status}</span>
            </p>
          </div>
        </div>
      </div>

      <div className="order-actions">
        <Link to="/shop" className="button button--dark">
          Keep shopping
        </Link>
        <Link to="/account" className="button button--ghost">
          View my orders
        </Link>
      </div>
    </div>
  )
}
