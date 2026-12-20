import { Link } from 'react-router-dom';
import { ME } from '../data/portfolio';

export function Footer() {
  return (
    <footer>
      <span>© {ME.name} · written by hand, built with React, TypeScript &amp; real ink</span>
      <div style={{ display: 'flex', gap: '18px', alignItems: 'center', flexWrap: 'wrap' }}>
        <Link to="/process">process</Link>
        <Link to="/projects">projects</Link>
        <Link to="/experience">experience</Link>
        <Link to="/resume">résumé</Link>
        <Link to="/contact">contact</Link>
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          rewind ↑
        </a>
      </div>
    </footer>
  );
}
