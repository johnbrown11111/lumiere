import { useEffect, useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { api } from '../../lib/api.js'

const TABS = [
  ['models', 'Talents'],
  ['agencies', 'Partners'],
  ['clients', 'Clients'],
  ['contacts', 'Contacts'],
  ['settings', 'Settings'],
]

export default function Admin() {
  const [authed, setAuthed] = useState(null) // null = checking

  useEffect(() => {
    api('/auth/me').then(
      (d) => setAuthed(d.authenticated),
      () => setAuthed(false)
    )
  }, [])

  const logout = async () => {
    await api('/auth/logout', { method: 'POST' })
    setAuthed(false)
  }

  if (authed === null) return <section className="page-head" />
  if (!authed) return <AdminLogin onSuccess={() => setAuthed(true)} />

  return (
    <>
      <section className="page-head">
        <p className="index">Back office</p>
        <h1 className="page-title">Dashboard</h1>
        <p className="page-sub">Manage the models, agencies, clients and enquiries stored in the database.</p>
      </section>

      <section className="section slim admin">
        <nav className="admin-tabs" aria-label="Admin sections">
          {TABS.map(([to, label]) => (
            <NavLink key={to} to={to}>{label}</NavLink>
          ))}
          <button className="logout" onClick={logout}>Sign out</button>
        </nav>
        <Outlet />
      </section>
    </>
  )
}

function AdminLogin({ onSuccess }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await api('/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      onSuccess()
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <>
      <section className="page-head">
        <p className="index">Back office</p>
        <h1 className="page-title">Sign in</h1>
        <p className="page-sub">This area is reserved for administrators.</p>
      </section>

      <section className="section slim admin">
        <form className="admin-form login-form" onSubmit={submit}>
          <h3>Password</h3>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoFocus
            required
            autoComplete="current-password"
            aria-label="Admin password"
          />
          {error && <p className="admin-error">{error}</p>}
          <div className="admin-actions">
            <button className="submit sm" disabled={busy}>
              {busy ? 'Signing in…' : 'Sign in'}
            </button>
          </div>
        </form>
      </section>
    </>
  )
}
