import { Link } from 'react-router-dom';
import { ME } from '../data/portfolio';
import { WORLDS } from '../data/themes';
import { useInk } from '../context/InkContext';

export function Footer() {
  const { theme, inkIndex, ink } = useInk();
  const cfg = WORLDS[theme];
  const tinted = inkIndex > 0;
  // Keep links readable if user picks the navy sheet on Plane's navy footer
  const footerLinkTint = theme === 'plane' && ink.toLowerCase() === '#1f2a44' ? '#dce8f5' : ink;

  return (
    <footer
      className={tinted ? 'footer-is-tinted' : undefined}
      style={tinted ? ({ '--footer-link-color': footerLinkTint } as React.CSSProperties) : undefined}
    >
      <span className="footer-copy">© {ME.name} · {cfg.footerLeft}</span>
      <div className="footer-links">
        <Link to="/process">process</Link>
        <Link to="/projects">projects</Link>
        <Link to="/experience">experience</Link>
        <Link to="/resume">résumé</Link>
        <Link to="/now">dreams</Link>
        <Link to="/guestbook">guestbook</Link>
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
