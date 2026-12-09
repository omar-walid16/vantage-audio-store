import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div className="footer-brand">
          <p className="wordmark wordmark--footer">
            Vantage<span>audio</span>
          </p>
          <p className="footer-note">
            Audio equipment for people who listen closely. Designed in Cairo, assembled in small batches.
          </p>
        </div>
        <div className="footer-column">
          <h4>Shop</h4>
          <Link to="/shop?category=Headphones">Headphones</Link>
          <Link to="/shop?category=Speakers">Speakers</Link>
          <Link to="/shop?category=Turntables">Turntables</Link>
          <Link to="/shop?category=Accessories">Accessories</Link>
        </div>
        <div className="footer-column">
          <h4>Account</h4>
          <Link to="/account">My orders</Link>
          <Link to="/login">Sign in</Link>
          <Link to="/signup">Create account</Link>
          <Link to="/admin">Store dashboard</Link>
        </div>
        <div className="footer-column">
          <h4>Support</h4>
          <a href="mailto:hello@vantage.audio">hello@vantage.audio</a>
          <span>Mon–Fri, 9–18 EET</span>
          <span>30-day returns</span>
          <span>Two-year warranty</span>
        </div>
      </div>
      <div className="footer-legal">
        <span>© {new Date().getFullYear()} Vantage Audio. A demo storefront.</span>
        <span>Prices in USD. Payment is simulated.</span>
      </div>
    </footer>
  )
}
