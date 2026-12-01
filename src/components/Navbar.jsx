import { useState } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { label: 'Work', href: '#work' },
  { label: 'Showreel', href: '#showreel' },
  { label: 'Services', href: '#services' },
  { label: 'Process', href: '#process' },
  { label: 'Studio', href: '#about' },
];

export default function Navbar({ studioName, onOpenDemo }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [first, ...rest] = studioName.split(' ');

  return (
    <header className="topbar">
      <div className="container topbar__inner">
        <a className="brand" href="#top" aria-label={`${studioName} — home`}>
          <span className="brand__dot" aria-hidden="true" />
          <span className="brand__name">{first}</span>
          {rest.length > 0 && (
            <span className="brand__sub">{rest.join(' ').toLowerCase()}</span>
          )}
        </a>

        <nav className="nav-links" aria-label="Main navigation">
          {NAV_LINKS.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="btn btn--white-pill"
            onClick={() => onOpenDemo('')}
          >
            <span>Get in touch</span>
            <span className="btn__circle" aria-hidden="true">
              <ArrowRight size={15} />
            </span>
          </button>
          <button
            type="button"
            className="menu-btn"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div
          className="container"
          style={{
            paddingBottom: 20,
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
            borderTop: '1px solid var(--border-dark)',
            paddingTop: 14,
          }}
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              style={{ fontSize: '1rem', padding: '4px 0' }}
            >
              {item.label}
            </a>
          ))}
          <a href="#contact" onClick={() => setMenuOpen(false)}>
            Contact
          </a>
        </div>
      )}
    </header>
  );
}
