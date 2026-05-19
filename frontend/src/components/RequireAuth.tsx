import { Navigate, useLocation } from 'react-router-dom'
import { getToken } from '../lib/api'
import type { LoginRedirectState } from '../lib/router'

export default function RequireAuth({ children }: { children: React.ReactNode }) {
  const token = getToken()
  const loc = useLocation()
  const state: LoginRedirectState = { from: loc.pathname }
  if (!token) return <Navigate to="/login" replace state={state} />
  return <>{children}</>
}

