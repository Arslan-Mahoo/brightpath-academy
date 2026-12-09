import { useState } from 'react'
import { config } from '../config.js'

export default function Header() {
  const [open, setOpen] = useState(false)

  return (
    <header className="site-header">
      <div className="container header-inner">
        <a className="brand" href="#top">
          {/* Logo placeholder: replace client/public/logo.svg with your real
              logo (same filename) — see README "Changing the brand / logo". */}
          <img src={config.logo} alt={`${config.name} logo`} width="40" height="40" />
          <span>{config.name}</span>
        </a>
        <nav aria-label="Main navigation">
          <button
            className="nav-toggle btn"
            type="button"
            aria-expanded={open}
            aria-controls="nav-links"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            &#9776;
          </button>
          {/* Nav links are buttons on desktop (>=900px): class "btn btn-nav"
              gives them the shared button transition (see index.css).
              On mobile they stay a stacked menu (see the .nav-links rules). */}
          <ul className={`nav-links${open ? ' open' : ''}`} id="nav-links">
            <li>
              <a className="btn btn-nav" href="#grades" onClick={() => setOpen(false)}>
                Grades &amp; Subjects
              </a>
            </li>
            <li>
              <a className="btn btn-nav" href="#how-it-works" onClick={() => setOpen(false)}>
                How it works
              </a>
            </li>
            <li>
              <a className="btn btn-nav" href="#testimonials" onClick={() => setOpen(false)}>
                Reviews
              </a>
            </li>
            <li>
              <a className="btn btn-nav" href="#contact" onClick={() => setOpen(false)}>
                Contact
              </a>
            </li>
            <li>
              <a className="btn btn-nav" href="/admin" onClick={() => setOpen(false)}>
                Admin
              </a>
            </li>
          </ul>
        </nav>
        <a className="btn btn-primary nav-cta" href="#contact">
          Book a free trial
        </a>
      </div>
    </header>
  )
}
