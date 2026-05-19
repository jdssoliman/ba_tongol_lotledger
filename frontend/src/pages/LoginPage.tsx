import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { LoginCredits } from '../components/AppCredits'
import { apiFetch, decodeJwtPayload, login, setToken } from '../lib/api'
import { getErrorMessage } from '../lib/errors'
import type { LoginRedirectState } from '../lib/router'
import type { Project } from '../lib/types'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const redirectState = location.state as LoginRedirectState | null
  const nextPath = redirectState?.from ?? '/'

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  return (
    <div className="page">
      <div className="card loginCard">
        <h1 className="loginTitle">Log in</h1>

        <form
          className="form"
          onSubmit={async (e) => {
            e.preventDefault()
            setError(null)
            setLoading(true)
            try {
              const token = await login(username, password)
              setToken(token)
              const payload = decodeJwtPayload(token)
              if (!payload?.sub) throw new Error('Invalid token returned by server')
              if (!nextPath || nextPath === '/' || nextPath === '/p/default') {
                const projects = await apiFetch<Project[]>('/projects')
                const first = projects?.[0]
                if (!first?.slug) throw new Error('No projects assigned to this user yet.')
                navigate(`/p/${first.slug}`)
              } else {
                navigate(nextPath)
              }
            } catch (err: unknown) {
              setError(getErrorMessage(err, 'Login failed'))
            } finally {
              setLoading(false)
            }
          }}
        >
          <div className="field">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
            />
            <div className="hint">Use your assigned credentials</div>
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </div>

          {error ? <div className="alert alertError">{error}</div> : null}

          <button type="submit" className="btn btnPrimary" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>

          <div className="muted loginApiHint">
            API base is configured with <code>VITE_API_BASE</code>. See{' '}
            <Link to="/reports">Reports</Link> after login for CSV exports.
          </div>
        </form>

        <LoginCredits />
      </div>
    </div>
  )
}
