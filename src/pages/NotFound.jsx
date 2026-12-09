import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="page-shell page-shell--narrow empty-state">
      <p className="eyebrow">404</p>
      <h1>That page is not here</h1>
      <p>The link may be old, or the product retired.</p>
      <Link to="/" className="button button--dark">
        Back to the store
      </Link>
    </div>
  )
}
