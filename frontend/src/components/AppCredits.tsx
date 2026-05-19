import { APP_DEV_CREDIT, APP_NAME, APP_NAME_FULL, APP_VERSION } from '../appMeta'

export function LoginCredits() {
  return (
    <p className="loginFootnote" role="note">
      {APP_NAME} v{APP_VERSION}
      <span className="loginFootnoteSep"> · </span>
      {APP_DEV_CREDIT}
    </p>
  )
}

export function AppFooter() {
  return (
    <footer className="appFooter" aria-label="Application credits">
      <div className="appFooterLine">
        {APP_NAME} <span className="appFooterVer">v{APP_VERSION}</span>
        <span className="appFooterSep">·</span>
        {APP_NAME_FULL}
      </div>
      <div className="appFooterLine appFooterCredit">{APP_DEV_CREDIT}</div>
    </footer>
  )
}
