import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { ME, PROJECTS, type ProjectItem } from '../data/portfolio';
import { docRect, makeTickD, makeUnderlineD, measureTextLines } from '../lib/inkMath';
import { WriteText } from '../components/WriteText';
import { WorkCard } from '../components/WorkCard';
import { InkBottle } from '../components/InkBottle';
import { ScrollInkCanvas, type TimelineBuilder } from '../components/ScrollInkCanvas';
import { Footer } from '../components/Footer';
import { PageSEO } from '../components/PageSEO';

const CATEGORIES: Array<'All' | ProjectItem['category']> = [
  'All',
  'AI & Agents',
  'Security',
  'Product',
  'Compilers',
];

export function ProjectsPage() {
  const [filter, setFilter] = useState<'All' | ProjectItem['category']>('All');
  const visible = filter === 'All' ? PROJECTS : PROJECTS.filter((p) => p.category === filter);

  const build = useCallback(
    (b: TimelineBuilder) => {
      const h = document.getElementById('projects-heading');
      if (h) {
        const chars = (h as HTMLElement & { _chars?: HTMLSpanElement[] })._chars ?? [];
        const first = measureTextLines(chars)[0];
        if (first) b.setCursor({ x: first.left - 18, y: first.midY });
        const res = b.pushWrite(h, { group: 'proj-hero' });
        const last = res.lines[res.lines.length - 1];
        if (last) {
          b.pushMove({ x: last.left, y: last.midY + last.height * 0.45 });
          b.pushInk('ink', makeUnderlineD(last.left, last.right, last.midY + last.height * 0.5, 4), 2.8);
        }
      }

      visible.forEach((_, idx) => {
        const card = document.getElementById(`work-card-${idx}`);
        if (!card) return;
        const cr = docRect(card);
        const tx = cr.right - 10;
        const ty = cr.top - 10;
        b.pushMove({ x: tx - 8, y: ty });
        b.pushInk('ink', makeTickD(tx, ty, 18), 2.8, { cardIdx: idx });
      });
    },
    [visible]
  );

  return (
    <>
      <PageSEO
        title="Projects — Prit Patel"
        description="Case studies and live links for Blip, SearchMind API, RedForge, CodeGuard, Kyren, and KemLang built by Prit Patel."
        path="/projects"
      />
      <ScrollInkCanvas build={build} rebuildKey={filter} autoDrawAtTop />
      <InkBottle floating />

      <main id="top">
        <section className="page-hero">
          <Link className="back-link" to="/">
            ← back to notebook
          </Link>
          <p className="kicker">ALL PROJECTS · 0{visible.length}</p>
          <WriteText as="h1" id="projects-heading" className="write-target page-title" text="Everything I've shipped." />
          <p className="page-lead reveal-item is-in" data-reveal-group="proj-hero">
            Click any taped Polaroid to open the full case study — problem, architecture decisions, real metrics, and live links.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '8px' }}>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`pill filter-btn${filter === cat ? ' is-active' : ''}`}
                onClick={() => setFilter(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        <section className="band" style={{ paddingTop: '12px' }}>
          <div className="work-grid">
            {visible.map((project, idx) => (
              <WorkCard key={project.id} project={project} index={idx} />
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: '84px' }}>
            <a className="btn btn-ghost" href={ME.github} target="_blank" rel="noopener noreferrer">
              View all 82+ repos on GitHub ↗
            </a>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
