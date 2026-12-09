import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, asset, money } from '../services/api.js'
import { useAuth } from '../context/AuthContext.jsx'

export default function Account() {
  const { user, logout } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    if (!user) return
    api.orders
      .listMine(user.id)
      .then((result) => {
        if (alive) setOrders(result)
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [user])

  return (
    <div className="page-shell">
      <header className="account-head">
        <div>
          <p className="eyebrow">Account</p>
          <h1>Hello, {user.name.split(' ')[0]}</h1>
          <p className="page-head__lede">
            {user.email} · {orders.length} {orders.length === 1 ? 'order' : 'orders'}
          </p>
        </div>
        <div className="account-head__actions">
          {user.role === 'admin' && (
            <Link to="/admin" className="button button--outline">
              Store dashboard
            </Link>
          )}
          <button type="button" className="button button--ghost" onClick={logout}>
            Sign out
          </button>
        </div>
      </header>

      <section className="section">
        <header className="section__head">
          <div>
            <p className="eyebrow">History</p>
            <h2>Your orders</h2>
          </div>
        </header>

        {loading ? (
          <div className="page-loading page-loading--inline">
            <span className="spinner" />
          </div>
        ) : orders.length === 0 ? (
          <div className="empty-state empty-state--inset">
            <h2>No orders yet</h2>
            <p>When you place one it will appear here with tracking.</p>
            <Link to="/shop" className="button button--dark">
              Start shopping
            </Link>
          </div>
        ) : (
          <ul className="order-list">
            {orders.map((order) => (
              <li key={order.id} className="order-row">
                <div className="order-row__head">
                  <div>
                    <p className="order-row__id">{order.id}</p>
                    <p className="fine-print">
                      {new Date(order.createdAt).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}{' '}
                      · {order.items.reduce((sum, item) => sum + item.qty, 0)} items
                    </p>
                  </div>
                  <span className={`status status--${order.status.toLowerCase()}`}>{order.status}</span>
                  <strong>{money(order.total)}</strong>
                </div>
                <div className="order-row__body">
                  <div className="order-row__thumbs">
                    {order.items.map((item) => (
                      <img key={item.productId} src={asset(item.image)} alt={item.name} title={item.name} />
                    ))}
                  </div>
                  <Link to={`/order/${order.id}`} className="link-arrow">
                    Order details
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
