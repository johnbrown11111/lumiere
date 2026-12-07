import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { api } from '../lib/api.js'
import { useAlignI } from '../lib/hooks.js'

const TALENT_BOARDS = [
  { label: 'Women', to: '/talents/women' },
  { label: 'Men', to: '/talents/men' },
  { label: 'New Faces', to: '/talents/new-faces' },
]

const NAV_LINKS = [
  { label: 'Talents', to: '/', menu: TALENT_BOARDS },
  { label: 'Partners', to: '/partners' },
  { label: 'Clients', to: '/clients' },
  { label: 'Contact', to: '/contact' },
]

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const mark = useAlignI()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const closeMenu = () => setMenuOpen(false)

  return (
    <>
      <header className={`nav ${scrolled || menuOpen ? 'solid' : ''}`}>
        <button
          className={`burger ${menuOpen ? 'open' : ''}`}
          aria-label="Menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
        >
          <span />
          <span />
        </button>
        <Link className="wordmark" to="/" ref={mark} onClick={closeMenu}>
          Lum<span className="glyph-i">i</span>ère
        </Link>
        <div className="nav-right">
          <nav className="nav-links" aria-label="Primary">
            {NAV_LINKS.map((l) =>
              l.menu ? (
                <div className="nav-item" key={l.to}>
                  <NavLink to={l.to} end={l.to === '/'}>{l.label}</NavLink>
                  <div className="dropdown">
                    <div className="dropdown-panel">
                      {l.menu.map((s) => (
                        <NavLink key={s.to} to={s.to}>{s.label}</NavLink>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <NavLink key={l.to} to={l.to} end={l.to === '/'}>
                  {l.label}
                </NavLink>
              )
            )}
          </nav>
          <SearchBox />
        </div>
      </header>

      {menuOpen && (
        <div className="menu-overlay">
          {NAV_LINKS.flatMap((l) => [l, ...(l.menu ?? []).map((s) => ({ ...s, sub: true }))]).map((l, i) => (
            <Link
              key={l.to}
              to={l.to}
              className={l.sub ? 'menu-sub' : ''}
              style={{ animationDelay: `${i * 60}ms` }}
              onClick={closeMenu}
            >
              {l.label}
            </Link>
          ))}
          <p className="menu-foot">Paris — New York — Milan — London</p>
        </div>
      )}
    </>
  )
}

function SearchBox() {
  const [query, setQuery] = useState('')
  const [models, setModels] = useState(null)
  const inputRef = useRef(null)
  const navigate = useNavigate()

  const loadModels = () => {
    if (!models) api('/models').then(setModels, () => {})
  }

  const q = query.trim().toLowerCase()
  const results = q
    ? (models ?? [])
        .filter((m) => `${m.name} ${m.city} ${m.specialty}`.toLowerCase().includes(q))
        .slice(0, 6)
    : []

  const go = (id) => {
    setQuery('')
    inputRef.current?.blur()
    navigate(`/models/${id}`)
  }

  return (
    <div className="search" onMouseEnter={loadModels} role="search">
      <input
        ref={inputRef}
        value={query}
        placeholder="Search"
        aria-label="Search"
        onChange={(e) => setQuery(e.target.value)}
        onFocus={loadModels}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            setQuery('')
            e.target.blur()
          }
          if (e.key === 'Enter' && results[0]) go(results[0].id)
        }}
      />
      <button className="search-icon" aria-label="Search" onClick={() => inputRef.current?.focus()}>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4.6-4.6" />
        </svg>
      </button>
      {q && (
        <ul className="search-results">
          {results.map((m) => (
            <li key={m.id}>
              <button onClick={() => go(m.id)}>
                <span className="sr-name">{m.name}</span>
                <span className="sr-meta">{m.city}{m.specialty ? ` — ${m.specialty}` : ''}</span>
              </button>
            </li>
          ))}
          {results.length === 0 && <li className="sr-empty">No models found</li>}
        </ul>
      )}
    </div>
  )
}
