import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const { push } = useToast()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const user = await login(form)
      push(`Signed in as ${user.name}`)
      navigate(location.state?.from || (user.role === 'admin' ? '/admin' : '/account'), { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const fillDemo = (role) => {
    setForm(
      role === 'admin'
        ? { email: 'admin@vantage.audio', password: 'admin1234' }
        : { email: 'demo@vantage.audio', password: 'demo1234' },
    )
    setError('')
  }

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <p className="eyebrow">Welcome back</p>
        <h1>Sign in</h1>
        <p className="auth-card__lede">Track orders, save your details, and get through checkout faster.</p>

        <form onSubmit={submit} className="auth-form">
          <label className="field">
            <span className="field__label">Email</span>
            <input
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              placeholder="you@example.com"
              required
            />
          </label>
          <label className="field">
            <span className="field__label">Password</span>
            <input
              type="password"
              autoComplete="current-password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              placeholder="••••••••"
              required
            />
          </label>
          {error && <p className="form-alert">{error}</p>}
          <button type="submit" className="button button--dark button--block" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <div className="demo-accounts">
          <p className="fine-print">Demo accounts</p>
          <button type="button" onClick={() => fillDemo('customer')}>
            Customer — demo@vantage.audio / demo1234
          </button>
          <button type="button" onClick={() => fillDemo('admin')}>
            Admin — admin@vantage.audio / admin1234
          </button>
        </div>

        <p className="auth-card__switch">
          New here? <Link to="/signup">Create an account</Link>
        </p>
      </div>
    </div>
  )
}
