import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Icon from './Icon'

interface NavItem {
  to: string
  label: string
  isCurrent: (path: string) => boolean
}

const NAV: NavItem[] = [
  { to: '/', label: 'Inicio', isCurrent: (p) => p === '/' },
  { to: '/requests/new', label: 'Nueva solicitud', isCurrent: (p) => p === '/requests/new' },
  {
    to: '/requests',
    label: 'Mis solicitudes',
    isCurrent: (p) => p === '/requests' || (p.startsWith('/requests/') && p !== '/requests/new'),
  },
]

export default function Layout({ children }: { children: ReactNode }) {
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
        Saltar al contenido
      </a>
      <header className="site-header">
        <div className="container site-header__inner">
          <Link to="/" className="brand" aria-label="CaseFlow, ir al inicio">
            <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
              <rect x="2" y="2" width="28" height="28" rx="9" fill="var(--color-primary)" />
              <path d="M9 21c3-7 7-10 14-10" stroke="var(--color-accent)" strokeWidth="2.5" fill="none" strokeLinecap="round" />
              <circle cx="9" cy="21" r="2.5" fill="var(--color-on-primary)" />
              <circle cx="23" cy="11" r="2.5" fill="var(--color-on-primary)" />
            </svg>
            CaseFlow
            <small>Portal de solicitudes</small>
          </Link>
          <button
            ref={toggleRef}
            type="button"
            className="nav-toggle"
            aria-expanded={open}
            aria-controls="navegacion-principal"
            onClick={() => setOpen((v) => !v)}
          >
            <Icon name={open ? 'close' : 'menu'} />
            Menú
          </button>
          <nav ref={navRef} id="navegacion-principal" className="site-nav" aria-label="Principal" data-open={open}>
            <ul className="nav-list">
              {NAV.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="nav-link" aria-current={item.isCurrent(pathname) ? 'page' : undefined}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>
      <main id="contenido" className="site-main" tabIndex={-1}>
        {children}
      </main>
      <footer className="site-footer">
        <div className="container site-footer__inner">
          <p>CaseFlow · Portal de solicitudes</p>
          <p>Versión de demostración local: los datos mostrados son simulados.</p>
        </div>
      </footer>
    </>
  )
}
