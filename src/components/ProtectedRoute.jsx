import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function ProtectedRoute({ role, children }) {
  const { user, ready } = useAuth()
  const location = useLocation()

  if (!ready) {
    return (
      <div className="page-loading">
        <span className="spinner" />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (role && user.role !== role) {
    return (
      <div className="page-shell page-shell--narrow empty-state">
        <h1>Admins only</h1>
        <p>This account does not have access to the store dashboard.</p>
        <p className="fine-print">
          Sign in with the demo admin account: admin@vantage.audio / admin1234
        </p>
      </div>
    )
  }

  return children
}
