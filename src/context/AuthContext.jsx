import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '../services/api.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let alive = true
    api.auth
      .currentUser()
      .then((current) => {
        if (alive) setUser(current)
      })
      .finally(() => {
        if (alive) setReady(true)
      })
    return () => {
      alive = false
    }
  }, [])

  const login = async (credentials) => {
    const next = await api.auth.login(credentials)
    setUser(next)
    return next
  }

  const signup = async (details) => {
    const next = await api.auth.signup(details)
    setUser(next)
    return next
  }

  const logout = async () => {
    await api.auth.logout()
    setUser(null)
  }

  const value = useMemo(
    () => ({ user, ready, isAuthenticated: Boolean(user), isAdmin: user?.role === 'admin', login, signup, logout }),
    [user, ready],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>')
  return context
}
