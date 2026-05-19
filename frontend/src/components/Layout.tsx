import { Link, NavLink, Outlet, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import { APP_NAME, APP_NAME_FULL, COMPANY_LINE } from '../appMeta'
import { AppFooter } from './AppCredits'
import { apiFetch, decodeJwtPayload, getToken, setToken } from '../lib/api'
import { classNames } from '../lib/classNames'
import type { Project } from '../lib/types'

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  classNames('navItem', isActive && 'navItemActive')

const DEFAULT_PROJECT: Project = {
  id: 0,
  slug: 'default',
  name: 'Default',
  location: '',
  original_total_contract_price: 0,
  planned_cost_total: 0,
  delivered_cost_total: 0,
  start_date: null,
  target_end_date: null,
  created_at: '',
  variation_orders: [],
}

export default function Layout() {
  const navigate = useNavigate()
  const loc = useLocation()
  const { projectSlug } = useParams()
  const token = getToken()
  const payload = token ? decodeJwtPayload(token) : null
  const role = payload?.role
  const username = payload?.sub

  const [projects, setProjects] = useState<Project[]>([])
  const activeProjectSlug = projectSlug || 'default'

  useEffect(() => {
    if (!token) return

    let cancelled = false
    apiFetch<Project[]>('/projects')
      .then((ps) => {
        if (!cancelled) setProjects(ps)
      })
      .catch(() => {
        if (!cancelled) setProjects([])
      })

    return () => {
      cancelled = true
    }
  }, [token])

  const projectOptions = useMemo(() => {
    const seen = new Set<string>()
    const out: Project[] = []
    for (const p of projects) {
      if (!p?.slug || seen.has(p.slug)) continue
      seen.add(p.slug)
      out.push(p)
    }
    if (!out.some((p) => p.slug === 'default')) {
      out.unshift(DEFAULT_PROJECT)
    }
    return out
  }, [projects])

  function navigateToProject(nextSlug: string) {
    const current = loc.pathname
    if (current.startsWith('/p/')) {
      const parts = current.split('/')
      if (parts.length >= 3) parts[2] = nextSlug
      navigate(parts.join('/'))
      return
    }
    navigate(`/p/${nextSlug}`)
  }

  return (
    <div className="appShell">
      <header className="topbar">
        <Link to={`/p/${activeProjectSlug}`} className="brand" title={`${APP_NAME} — ${APP_NAME_FULL}`}>
          <span className="brandTitle">{APP_NAME}</span>
          <span className="brandSubStack">
            <span className="brandSubFull">{APP_NAME_FULL}</span>
            <span className="brandSubCompany">{COMPANY_LINE}</span>
          </span>
        </Link>
        <div className="topbarRight">
          {token ? (
            <>
              <select
                value={activeProjectSlug}
                onChange={(e) => navigateToProject(e.target.value)}
                className="btn projectSelect"
                aria-label="Active project"
                title="Active project"
              >
                {projectOptions.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.name}
                  </option>
                ))}
              </select>
              <div className="userChip">
                <div className="userChipMain">{username ?? 'user'}</div>
                <div className="userChipSub">{role ?? 'role'}</div>
              </div>
              <button
                type="button"
                className="btn btnGhost"
                onClick={() => {
                  setToken(null)
                  navigate('/login')
                }}
              >
                Log out
              </button>
            </>
          ) : (
            <Link className="btn btnPrimary" to="/login">
              Log in
            </Link>
          )}
        </div>
      </header>

      <div className="body">
        <aside className="sidebar">
          <NavLink to={`/p/${activeProjectSlug}`} end className={navLinkClass}>
            Dashboard
          </NavLink>
          {role === 'admin' ? (
            <NavLink to="/materials" className={navLinkClass}>
              Materials
            </NavLink>
          ) : null}
          {role === 'admin' ? (
            <NavLink to="/projects" className={navLinkClass}>
              Projects (Admin)
            </NavLink>
          ) : null}
          {role === 'admin' ? (
            <NavLink to="/users" className={navLinkClass}>
              Users (Admin)
            </NavLink>
          ) : null}
          <NavLink to={`/p/${activeProjectSlug}/planning`} className={navLinkClass}>
            Budgeted (BOM)
          </NavLink>
          <NavLink to={`/p/${activeProjectSlug}/deliveries`} className={navLinkClass}>
            Deliveries
          </NavLink>
          <NavLink to={`/p/${activeProjectSlug}/usage`} className={navLinkClass}>
            Daily Usage
          </NavLink>
          <NavLink to={`/p/${activeProjectSlug}/reports`} className={navLinkClass}>
            Reports
          </NavLink>
        </aside>

        <main className="content">
          <Outlet />
        </main>
      </div>

      <AppFooter />
    </div>
  )
}
