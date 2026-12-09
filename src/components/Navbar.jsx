import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'

const links = [
  { to: '/shop', label: 'Shop all' },
  { to: '/shop?category=Headphones', label: 'Headphones' },
  { to: '/shop?category=Speakers', label: 'Speakers' },
  { to: '/shop?category=Turntables', label: 'Turntables' },
]

export default function Navbar() {
  const { count, openCart } = useCart()
  const { user, isAdmin, logout } = useAuth()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [term, setTerm] = useState('')
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname, location.search])

  const submitSearch = (event) => {
    event.preventDefault()
    const value = term.trim()
    navigate(value ? `/shop?q=${encodeURIComponent(value)}` : '/shop')
    setTerm('')
  }

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
      <p className="announcement">
        Free shipping over $150 <span aria-hidden="true">·</span> 30-day returns <span aria-hidden="true">·</span> Two-year
        warranty
      </p>
      <div className="nav-inner">
        <Link to="/" className="wordmark" aria-label="Vantage Audio home">
          Vantage<span>audio</span>
        </Link>

        <nav className="nav-links" aria-label="Main">
          {links.map((link) => (
            <NavLink key={link.label} to={link.to} className="nav-link">
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="nav-actions">
          <form className="nav-search" onSubmit={submitSearch} role="search">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
            <input
              value={term}
              onChange={(event) => setTerm(event.target.value)}
              placeholder="Search"
              aria-label="Search products"
            />
          </form>

          <div className="nav-account">
            {user ? (
              <>
                <Link to={isAdmin ? '/admin' : '/account'} className="nav-ghost">
                  {isAdmin ? 'Dashboard' : user.name.split(' ')[0]}
                </Link>
                <button type="button" className="nav-ghost nav-ghost--muted" onClick={logout}>
                  Sign out
                </button>
              </>
            ) : (
              <Link to="/login" className="nav-ghost">
                Sign in
              </Link>
            )}
          </div>

          <button type="button" className="cart-button" onClick={openCart} aria-label={`Open bag, ${count} items`}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 7h12l-1.2 12.2a2 2 0 0 1-2 1.8H9.2a2 2 0 0 1-2-1.8L6 7z" />
              <path d="M9 7V6a3 3 0 0 1 6 0v1" />
            </svg>
            <span className="cart-button__count">{count}</span>
          </button>

          <button
            type="button"
            className="menu-toggle"
            aria-expanded={menuOpen}
            aria-label="Toggle menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>

      <div className={`mobile-menu ${menuOpen ? 'is-open' : ''}`}>
        {links.map((link) => (
          <Link key={link.label} to={link.to}>
            {link.label}
          </Link>
        ))}
        {isAdmin && <Link to="/admin">Dashboard</Link>}
        {user ? (
          <>
            <Link to="/account">My orders</Link>
            <button type="button" onClick={logout}>
              Sign out
            </button>
          </>
        ) : (
          <Link to="/login">Sign in</Link>
        )}
      </div>
    </header>
  )
}
