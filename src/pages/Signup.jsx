import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

export default function Signup() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const { push } = useToast()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (form.password.length < 8) {
      setError('Use at least 8 characters for the password.')
      return
    }
    if (form.password !== form.confirm) {
      setError('The two passwords do not match.')
      return
    }
    setBusy(true)
    try {
      const user = await signup({ name: form.name, email: form.email, password: form.password })
      push(`Welcome, ${user.name.split(' ')[0]}`)
      navigate('/account', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <p className="eyebrow">New account</p>
        <h1>Create an account</h1>
        <p className="auth-card__lede">It takes a moment, and your bag stays where you left it.</p>

        <form onSubmit={submit} className="auth-form">
          <label className="field">
            <span className="field__label">Full name</span>
            <input
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              autoComplete="name"
              placeholder="Omar Walid"
              required
            />
          </label>
          <label className="field">
            <span className="field__label">Email</span>
            <input
              type="email"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              autoComplete="email"
              placeholder="you@example.com"
              required
            />
          </label>
          <label className="field">
            <span className="field__label">Password</span>
            <input
              type="password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              autoComplete="new-password"
              placeholder="At least 8 characters"
              required
            />
          </label>
          <label className="field">
            <span className="field__label">Confirm password</span>
            <input
              type="password"
              value={form.confirm}
              onChange={(event) => setForm({ ...form, confirm: event.target.value })}
              autoComplete="new-password"
              placeholder="Repeat it"
              required
            />
          </label>
          {error && <p className="form-alert">{error}</p>}
          <button type="submit" className="button button--dark button--block" disabled={busy}>
            {busy ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="auth-card__switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
