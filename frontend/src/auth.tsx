import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'

export type AuthUser = {
  id: string
  username: string
  displayName: string
  email: string
  avatarUrl?: string | null
}

type StoredUser = AuthUser & { password: string }

type AuthContextValue = {
  user: AuthUser | null
  loginWithEmail: (email: string, password: string) => { ok: boolean; message?: string }
  register: (u: { username: string; email: string; password: string; displayName?: string }) => { ok: boolean; message?: string }
  logout: () => void
}

const USERS_KEY = 'auth:users'
const SESSION_KEY = 'auth:user'

function loadUsers(): StoredUser[] {
  const raw = localStorage.getItem(USERS_KEY)
  if (!raw) return []
  try { return JSON.parse(raw) } catch { return [] }
}
function saveUsers(users: StoredUser[]) { localStorage.setItem(USERS_KEY, JSON.stringify(users)) }

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)

  useEffect(() => {
    const raw = localStorage.getItem(SESSION_KEY)
    if (raw) { try { setUser(JSON.parse(raw)) } catch {} }
  }, [])

  const value = useMemo<AuthContextValue>(() => ({
    user,
    loginWithEmail: (email, password) => {
      const users = loadUsers()
      const found = users.find(u => u.email.toLowerCase() === email.toLowerCase())
      if (!found || found.password !== password) return { ok: false, message: 'Invalid credentials' }
      const session: AuthUser = { id: found.id, username: found.username, email: found.email, displayName: found.displayName, avatarUrl: found.avatarUrl }
      setUser(session); localStorage.setItem(SESSION_KEY, JSON.stringify(session))
      return { ok: true }
    },
    register: ({ username, email, password, displayName }) => {
      const users = loadUsers()
      if (users.some(u => u.username.toLowerCase() === username.toLowerCase())) return { ok: false, message: 'Username already taken' }
      if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) return { ok: false, message: 'Email already registered' }
      const newUser: StoredUser = {
        id: crypto.randomUUID(),
        username,
        email,
        password,
        displayName: displayName || username,
        avatarUrl: null,
      }
      users.push(newUser)
      saveUsers(users)
      const session: AuthUser = { id: newUser.id, username, email, displayName: newUser.displayName, avatarUrl: null }
      setUser(session); localStorage.setItem(SESSION_KEY, JSON.stringify(session))
      return { ok: true }
    },
    logout: () => { setUser(null); localStorage.removeItem(SESSION_KEY) },
  }), [user])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
