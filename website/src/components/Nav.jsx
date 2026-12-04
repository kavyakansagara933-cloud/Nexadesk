
import { useEffect, useState } from 'react'
import { GITHUB_URL, RELEASES_URL } from '../siteConfig'
import { useTheme } from '../theme/ThemeContext'
import Logo from './Logo'
import './Nav.css'

const LINKS = [
  { href: '#how-it-works', label: 'How it works' },
  { href: '#status', label: 'Status' },
  { href: '#downloads', label: 'Downloads' },
  { href: RELEASES_URL, label: 'Releases', external: true },
]

function Nav() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { theme, toggleTheme } = useTheme()

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''

    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`nav ${scrolled ? 'nav--scrolled' : ''}`}>
      <div className="container nav__row">
        <a
          href="#top"
          className="nav__brand"
          aria-label="NexaDesk home"
          onClick={() => setOpen(false)}
        >
          <Logo size={22} className="nav__logo" />
          <span className="nav__wordmark">NexaDesk</span>
        </a>

        <nav className="nav__links" aria-label="Primary navigation">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              {...(link.external
                ? { target: '_blank', rel: 'noreferrer' }
                : {})}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <a
          className="nav__cta"
          href={GITHUB_URL}
          target="_blank"
          rel="noreferrer"
        >
          GitHub repository
        </a>

        <button
          className="nav__theme-toggle"
          onClick={toggleTheme}
          aria-label={
            theme === 'dark'
              ? 'Switch to light mode'
              : 'Switch to dark mode'
          }
          title={
            theme === 'dark'
              ? 'Switch to light mode'
              : 'Switch to dark mode'
          }
        >
          {theme === 'dark' ? (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <circle
                cx="8"
                cy="8"
                r="3.5"
                stroke="currentColor"
                strokeWidth="1.4"
              />
              <path
                d="M8 1.5v1.4M8 13.1v1.4M14.5 8h-1.4M2.9 8H1.5M12.6 3.4l-1 1M4.4 11.6l-1 1M12.6 12.6l-1-1M4.4 4.4l-1-1"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path
                d="M13.5 9.5A6 6 0 0 1 6.5 2.5a6 6 0 1 0 7 7Z"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </button>

        <button
          className={`nav__toggle ${open ? 'nav__toggle--open' : ''}`}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          onClick={() => setOpen((value) => !value)}
        >
          <span />
          <span />
        </button>
      </div>

      <div
        id="mobile-navigation"
        className={`nav__sheet ${open ? 'nav__sheet--open' : ''}`}
      >
        <div className="nav__sheet-inner">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              {...(link.external
                ? { target: '_blank', rel: 'noreferrer' }
                : {})}
            >
              {link.label}
            </a>
          ))}

          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            onClick={() => setOpen(false)}
          >
            GitHub repository
          </a>
        </div>
      </div>
    </header>
  )
}

export default Nav
