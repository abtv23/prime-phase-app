import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import LangToggle from '../ui/LangToggle'
import { useLang } from '../../i18n/useLang'

export default function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const isLanding = location.pathname === '/'
  const { tr } = useLang()

  const navLinks = [
    { label: tr.nav.howItWorks, href: '#how-it-works' },
    { label: tr.nav.features,   href: '#features' },
    { label: tr.nav.pricing,    href: '#pricing' },
    { label: tr.nav.faq,        href: '#faq' },
  ]

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`header${scrolled ? ' header--scrolled' : ''}`}>
      <div>
        <div className="header__inner">
          <Link to="/" className="header__logo wordmark">
            AURA<span className="reg">®</span>
          </Link>

          {isLanding && (
            <nav className="header__nav">
              {navLinks.map(l => (
                <a key={l.label} href={l.href}>{l.label}</a>
              ))}
            </nav>
          )}

          <div className="header__actions">
            <LangToggle />
            <Link to="/auth">
              <button className="btn btn--ghost btn--sm">{tr.signIn}</button>
            </Link>
            <Link to="/auth?mode=register">
              <button className="btn btn--primary btn--sm">{tr.getStarted} →</button>
            </Link>
          </div>

          <button className="header__menu-btn" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        {menuOpen && (
          <div className="header__mobile">
            {isLanding && navLinks.map(l => (
              <a key={l.label} href={l.href} onClick={() => setMenuOpen(false)}>{l.label}</a>
            ))}
            <div style={{ paddingTop: 8 }}><LangToggle /></div>
            <Link to="/auth" onClick={() => setMenuOpen(false)}>
              <button className="btn btn--ghost btn--sm" style={{ width: '100%' }}>{tr.signIn}</button>
            </Link>
            <Link to="/auth?mode=register" onClick={() => setMenuOpen(false)}>
              <button className="btn btn--primary btn--sm" style={{ width: '100%' }}>{tr.getStarted}</button>
            </Link>
          </div>
        )}
      </div>
    </header>
  )
}
