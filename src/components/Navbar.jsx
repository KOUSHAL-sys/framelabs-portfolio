import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { label: 'Work', href: '#work' },
  { label: 'Hook Lab', href: '#hook-lab' },
  { label: 'Services', href: '#services' },
  { label: 'Process', href: '#process' },
  { label: 'FAQ', href: '#faq' },
];

export default function Navbar({ studioName, socials = [], onOpenDemo }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [lightHeader, setLightHeader] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    document.body.classList.toggle('no-scroll', menuOpen);
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('no-scroll');
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setHidden(y > 140 && y > lastY.current);
      lastY.current = y;

      const lightSections = document.querySelectorAll('.sec--light, .sec--grid-bg');
      let overLight = false;
      lightSections.forEach((sec) => {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= 42 && rect.bottom >= 42) overLight = true;
      });
      setLightHeader(overLight);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <header className={`hkhd ${hidden ? 'is-hide' : ''} ${lightHeader ? 'is-light' : ''}`}>
        <div className="container hkhd__inner">
          <a className="hk-logo" href="#top" aria-label={`${studioName} — home`}>
            <span className="hk-logo__mark" aria-hidden="true">F</span>
            <span>{studioName}</span>
          </a>

          <nav className="hk-nav-pill" aria-label="Main navigation">
            {NAV_LINKS.map((item) => (
              <a key={item.href} href={item.href}>
                {item.label}
              </a>
            ))}
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              className="hk-btn hk-btn--primary hk-btn--sm"
              onClick={() => onOpenDemo('')}
            >
              <span>Book a call</span>
              <span className="hk-btn__chip" aria-hidden="true">
                <ArrowRight size={13} />
              </span>
            </button>
            <button
              type="button"
              className="hk-btn hk-btn--ghost-dark hk-btn--sm hk-menu-toggle"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={14} />
              <span>Menu</span>
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div className="hk-drawer" role="dialog" aria-modal="true" aria-label="Site menu">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="hk-logo">
              <span className="hk-logo__mark" aria-hidden="true">F</span>
              <span>{studioName}</span>
            </span>
            <button
              type="button"
              className="hk-btn hk-btn--ghost-dark hk-btn--sm"
              onClick={() => setMenuOpen(false)}
            >
              <X size={14} />
              <span>Close</span>
            </button>
          </div>

          <nav className="hk-drawer__links" aria-label="Mobile menu">
            <a href="#top" onClick={() => setMenuOpen(false)}>Home</a>
            {NAV_LINKS.map((item) => (
              <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>
                {item.label}
              </a>
            ))}
            <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
          </nav>

          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, fontSize: 13, color: 'var(--ink-light-muted)' }}>
            <span>© {new Date().getFullYear()} {studioName}</span>
            <div style={{ display: 'flex', gap: 16 }}>
              {socials.map((s) => (
                <a key={s.label + s.href} href={s.href} target="_blank" rel="noreferrer">
                  {s.label}
                </a>
              ))}
              <a href="mailto:koushal@frame-labs.in">koushal@frame-labs.in</a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
