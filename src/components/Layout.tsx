import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router-dom'
import Icon from './Icon'
import LanguageSelector from './LanguageSelector'

interface NavItem {
  to: string
  labelKey: string
  isCurrent: (path: string) => boolean
}

const NAV: NavItem[] = [
  { to: '/', labelKey: 'nav.home', isCurrent: (p) => p === '/' },
  { to: '/requests/new', labelKey: 'nav.newRequest', isCurrent: (p) => p === '/requests/new' },
  {
    to: '/requests',
    labelKey: 'nav.myRequests',
    isCurrent: (p) => p === '/requests' || (p.startsWith('/requests/') && p !== '/requests/new'),
  },
]

export default function Layout({ children }: { children: ReactNode }) {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const navRef = useRef<HTMLElement>(null)

  // Cerrar el menú móvil al cambiar de página.
  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!open) return
    navRef.current?.querySelector<HTMLAnchorElement>('a')?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        toggleRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
      <a className="skip-link" href="#contenido">
        {t('layout.skipLink')}
      </a>
      <header className="site-header">
        <div className="container site-header__inner">
          <Link to="/" className="brand" aria-label={t('layout.brandLabel')}>
            <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
              <rect x="2" y="2" width="28" height="28" rx="9" fill="var(--color-primary)" />
              <path d="M9 21c3-7 7-10 14-10" stroke="var(--color-accent)" strokeWidth="2.5" fill="none" strokeLinecap="round" />
              <circle cx="9" cy="21" r="2.5" fill="var(--color-on-primary)" />
              <circle cx="23" cy="11" r="2.5" fill="var(--color-on-primary)" />
            </svg>
            {t('common.siteName')}
            <small>{t('common.tagline')}</small>
          </Link>
          <div className="site-header__tools">
            <nav ref={navRef} id="navegacion-principal" className="site-nav" aria-label={t('layout.navLabel')} data-open={open}>
              <ul className="nav-list">
                {NAV.map((item) => (
                  <li key={item.to}>
                    <Link to={item.to} className="nav-link" aria-current={item.isCurrent(pathname) ? 'page' : undefined}>
                      {t(item.labelKey)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <LanguageSelector />
            <button
              ref={toggleRef}
              type="button"
              className="nav-toggle"
              aria-expanded={open}
              aria-controls="navegacion-principal"
              onClick={() => setOpen((v) => !v)}
            >
              <Icon name={open ? 'close' : 'menu'} />
              <span className="nav-toggle__label">{t('layout.menu')}</span>
            </button>
          </div>
        </div>
      </header>
      <main id="contenido" className="site-main" tabIndex={-1}>
        {children}
      </main>
      <footer className="site-footer">
        <div className="container site-footer__inner">
          <p>
            {t('common.siteName')} · {t('common.tagline')}
          </p>
          <p>{t('layout.footerDemo')}</p>
        </div>
      </footer>
    </>
  )
}
