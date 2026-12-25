import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ME } from '../data/portfolio';
import { useInk } from '../context/InkContext';

export function Nav() {
  const { navVisible } = useInk();
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const isHome = pathname === '/';

  return (
    <>
      <header className={`nav${navVisible || !isHome ? ' is-in' : ''}${scrolled ? ' is-scrolled' : ''}`} id="nav">
        <Link className="nav-brand" to="/">
          {ME.fullName.toLowerCase()}
        </Link>
        <nav className="nav-links" aria-label="Primary">
          {isHome ? <a href="#about">About</a> : <Link to="/#about">About</Link>}
          <Link to="/process" className={pathname === '/process' ? 'is-active' : undefined}>
            Process
          </Link>
          <Link to="/projects" className={pathname.startsWith('/projects') ? 'is-active' : undefined}>
            Projects
          </Link>
          <Link to="/experience" className={pathname === '/experience' ? 'is-active' : undefined}>
            Experience
          </Link>
          <Link to="/resume" className={pathname === '/resume' ? 'is-active' : undefined}>
            Résumé
          </Link>
          <Link to="/contact" className={pathname === '/contact' ? 'is-active' : undefined}>
            Contact
          </Link>
        </nav>

        <div className="nav-right">
          <Link className="btn btn-solid btn-sm" to="/contact">
            Let&apos;s talk ↗
          </Link>
          <button
            type="button"
            className="nav-menu-btn"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? '✕' : '≡'}
          </button>
        </div>
      </header>

      {/* Mobile dotted-paper slide-out index drawer */}
      {menuOpen && (
        <div className="mobile-drawer-backdrop" onClick={() => setMenuOpen(false)}>
          <nav
            className="mobile-drawer"
            aria-label="Mobile navigation"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mobile-drawer-head">
              <span className="index-title">Index</span>
              <button
                type="button"
                className="index-close"
                aria-label="Close mobile menu"
                onClick={() => setMenuOpen(false)}
              >
                ✕
              </button>
            </div>
            <Link to="/">00 · Cover Sheet</Link>
            <Link to="/process">01 · Process &amp; Journey</Link>
            <Link to="/projects">02 · Projects</Link>
            <Link to="/experience">03 · Experience &amp; OSS</Link>
            <Link to="/resume">04 · Résumé (PDF)</Link>
            <Link to="/now">05 · Dreams Board [D]</Link>
            <Link to="/guestbook">06 · Ink Guestbook</Link>
            <Link to="/contact">07 · Write a Note / DM</Link>

            <div className="mobile-drawer-foot">
              <a href={ME.whatsapp} target="_blank" rel="noopener noreferrer">
                WhatsApp ↗
              </a>
              <a href={`mailto:${ME.email}`}>Email ↗</a>
              <a href={ME.github} target="_blank" rel="noopener noreferrer">
                GitHub ↗
              </a>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
