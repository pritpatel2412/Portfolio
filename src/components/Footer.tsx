import { Link } from 'react-router-dom';
import { ME } from '../data/portfolio';
import { WORLDS } from '../data/themes';
import { useInk } from '../context/InkContext';

export function Footer() {
  const { theme } = useInk();
  const cfg = WORLDS[theme];

  return (
    <footer>
      <span>© {ME.name} · {cfg.footerLeft}</span>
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
          {cfg.footerRight}
        </a>
      </div>
    </footer>
  );
}
