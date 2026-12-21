import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import type { ProjectItem } from '../data/portfolio';
import { useInk } from '../context/InkContext';

const TILTS = [-1.6, 1.2, -0.6, 1.0, -1.3, 0.8];
const TAPE_TILTS = [-2.5, 2.0, -1.4, 1.8, -2.1, 1.4];

interface WorkCardProps {
  project: ProjectItem;
  index: number;
  alwaysVisible?: boolean;
}

export function WorkCard({ project, index, alwaysVisible = false }: WorkCardProps) {
  const { theme } = useInk();
  const style = {
    '--tilt': `${TILTS[index % TILTS.length]}deg`,
    '--tape-tilt': `${TAPE_TILTS[index % TAPE_TILTS.length]}deg`,
  } as CSSProperties;

  return (
    <Link
      to={`/projects/${project.slug}`}
      className={`work-card${alwaysVisible ? ' is-in' : ''}`}
      id={`work-card-${index}`}
      style={style}
    >
      {theme === 'plane' && (
        <img className="card-push-pin" src="/assets/props/pin.png" alt="" aria-hidden="true" draggable={false} />
      )}
      <div className="work-thumb">
        <img src={project.image} alt={`${project.name} screenshot`} loading="lazy" />
        {project.demo && <span className="demo-tag">DEMO</span>}
      </div>
      <div className="work-meta">
        <div className="work-name-row">
          <h3 className="work-name">{project.name}</h3>
          <span className="work-arrow" aria-hidden="true">
            ↗
          </span>
        </div>
        <p className="work-line">{project.line}</p>
        <div className="work-tag-row">
          <span>{project.category}</span>
          <span>{project.year}</span>
        </div>
      </div>
    </Link>
  );
}
