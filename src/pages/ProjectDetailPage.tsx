import { useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PROJECTS } from '../data/portfolio';
import { docRect, makeThreadD, makeTickD, makeUnderlineD, makeWobblyLoopD, measureTextLines } from '../lib/inkMath';
import { WriteText } from '../components/WriteText';
import { InkBottle } from '../components/InkBottle';
import { ScrollInkCanvas, type TimelineBuilder } from '../components/ScrollInkCanvas';
import { Footer } from '../components/Footer';
import { PageSEO } from '../components/PageSEO';

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const idx = PROJECTS.findIndex((p) => p.slug === slug);
  const project = idx >= 0 ? PROJECTS[idx] : PROJECTS[0];
  const prev = PROJECTS[(Math.max(0, idx) - 1 + PROJECTS.length) % PROJECTS.length];
  const next = PROJECTS[(Math.max(0, idx) + 1) % PROJECTS.length];

  const build = useCallback((b: TimelineBuilder) => {
    const h = document.getElementById('case-title');
    if (h) {
      const chars = (h as HTMLElement & { _chars?: HTMLSpanElement[] })._chars ?? [];
      const first = measureTextLines(chars)[0];
      if (first) b.setCursor({ x: first.left - 18, y: first.midY });
      const res = b.pushWrite(h, { group: 'case-hero' });
      const last = res.lines[res.lines.length - 1];
      if (last) {
        b.pushMove({ x: last.left, y: last.midY + last.height * 0.44 });
        b.pushInk('ink', makeUnderlineD(last.left, last.right, last.midY + last.height * 0.48, 7), 3.0);
      }
    }

    ['01', '02', '03', '04', '05', '06'].forEach((num, i) => {
      const el = document.getElementById(`case-num-${num}`);
      if (!el) return;
      const r = docRect(el);
      const rad = Math.min(r.width, r.height) * 0.56;
      if (i === 0) {
        b.pushMove({ x: Math.max(24, r.left - 34), y: r.cy - 120 });
        b.pushInk('thread', makeThreadD(b.cursor, { x: r.cx - rad * 0.3, y: r.cy - rad * 0.95 }, 21), 2.3);
      } else {
        b.pushInk('thread', makeThreadD(b.cursor, { x: r.cx - rad * 0.3, y: r.cy - rad * 0.95 }, 21 + i * 13), 2.3);
      }
      b.pushInk('ink', makeWobblyLoopD(r.cx, r.cy, rad, rad * 0.95, 1.12, 37 + i * 11), 2.6);
    });

    project.improvements.forEach((_, ii) => {
      const slot = document.getElementById(`imp-tick-${ii}`);
      if (!slot) return;
      const sr = docRect(slot);
      b.pushMove({ x: sr.cx - 7, y: sr.cy });
      b.pushInk('ink', makeTickD(sr.cx, sr.cy, 14), 2.5);
    });

    project.decisions.forEach((_, di) => {
      const tickSlot = document.getElementById(`dec-tick-${di}`);
      if (!tickSlot) return;
      const sr = docRect(tickSlot);
      b.pushMove({ x: sr.cx - 8, y: sr.cy });
      b.pushInk('ink', makeTickD(sr.cx, sr.cy, 14), 2.5);
    });
  }, [project]);

  return (
    <>
      <PageSEO
        title={`${project.name} — Engineering Case Study by Prit Patel`}
        description={project.summary}
        path={`/projects/${project.slug}`}
      />
      <ScrollInkCanvas build={build} rebuildKey={project.slug} autoDrawAtTop />
      <InkBottle floating />

      <main id="top">
        <article className="page-hero" style={{ maxWidth: '980px' }}>
          <Link className="back-link" to="/projects">
            ← all projects
          </Link>
          <p className="kicker">
            ENGINEERING CASE STUDY · {project.category} · {project.year}
          </p>
          <WriteText as="h1" id="case-title" className="write-target page-title" text={project.name} />
          <p className="page-lead reveal-item is-in" data-reveal-group="case-hero">
            {project.summary}
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
            <a className="btn btn-solid" href={project.link} target="_blank" rel="noopener noreferrer">
              Visit live site ↗
            </a>
            <a className="btn btn-ghost" href={project.repo} target="_blank" rel="noopener noreferrer">
              View source code ↗
            </a>
          </div>

          <div className="case-meta-strip">
            <div>
              <div className="oss-stat-lbl" style={{ marginTop: 0 }}>Role</div>
              <div style={{ fontWeight: 500, marginTop: '4px' }}>{project.role}</div>
            </div>
            <div>
              <div className="oss-stat-lbl" style={{ marginTop: 0 }}>Category</div>
              <div style={{ fontWeight: 500, marginTop: '4px' }}>{project.category}</div>
            </div>
            <div>
              <div className="oss-stat-lbl" style={{ marginTop: 0 }}>Primary Stack</div>
              <div style={{ fontWeight: 500, marginTop: '4px' }}>{project.stack.slice(0, 4).join(' · ')}</div>
            </div>
          </div>

          <div className="case-polaroid">
            <img src={project.image} alt={`${project.name} full preview`} />
            <div className="case-polaroid-cap">
              <span>{project.name} — live build</span>
              <span>{project.year}</span>
            </div>
          </div>

          {/* 01 Problem */}
          <div className="case-section">
            <div className="case-num" id="case-num-01">1</div>
            <div>
              <h2>The Problem</h2>
              <p>{project.problem}</p>
            </div>
          </div>

          {/* 02 Architecture Blueprint */}
          <div className="case-section">
            <div className="case-num" id="case-num-02">2</div>
            <div>
              <h2>System Architecture</h2>
              <p>{project.approach}</p>
              <div className="arch-blueprint" role="region" aria-label={`${project.name} architecture flow`}>
                <span className="arch-label">runtime pipeline</span>
                <div className="arch-flow">
                  {project.architectureSteps.map((step, i) => (
                    <div className="arch-step-wrap" key={step}>
                      <span className="arch-node">{step}</span>
                      {i < project.architectureSteps.length - 1 && (
                        <span className="arch-arrow" aria-hidden="true">
                          →
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 03 What We Improved (Before -> After) */}
          <div className="case-section">
            <div className="case-num" id="case-num-03">3</div>
            <div>
              <h2>What I Improved (Before → After)</h2>
              <div className="imp-list">
                {project.improvements.map((imp, ii) => (
                  <div className="imp-card" key={imp.area}>
                    <div className="imp-head">
                      <span id={`imp-tick-${ii}`} className="oss-tick-slot" aria-hidden="true" />
                      <strong>{imp.area}</strong>
                    </div>
                    <div className="imp-diff">
                      <span className="imp-before">Before: {imp.before}</span>
                      <span className="imp-arrow" aria-hidden="true">→</span>
                      <span className="imp-after">After: {imp.after}</span>
                    </div>
                    <p className="imp-how">{imp.how}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 04 Technical Decisions & Trade-offs (ADRs) */}
          <div className="case-section">
            <div className="case-num" id="case-num-04">4</div>
            <div>
              <h2>Key Decisions &amp; Trade-offs</h2>
              {project.decisions.map((d, di) => (
                <div className="decision-card" key={d.title}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span id={`dec-tick-${di}`} style={{ width: '20px', height: '18px', display: 'inline-block' }} />
                    <strong>{d.title}</strong>
                  </div>
                  <p style={{ margin: '6px 0 6px', fontSize: '0.95rem', color: 'var(--text)' }}>
                    Chose <span style={{ color: 'var(--ink)', fontWeight: 600 }}>{d.chosen}</span> over {d.over} — {d.why}
                  </p>
                  <p className="decision-tradeoff">
                    <span>Trade-off accepted:</span> {d.tradeoff}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 05 Edge Cases & Guardrails */}
          <div className="case-section">
            <div className="case-num" id="case-num-05">5</div>
            <div>
              <h2>Edge Cases &amp; Guardrails</h2>
              <ul className="exp-bullets" style={{ marginTop: 0 }}>
                {project.edgeCases.map((ec) => (
                  <li key={ec}>{ec}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* 06 Measured Results, Stack & Reflection */}
          <div className="case-section">
            <div className="case-num" id="case-num-06">6</div>
            <div>
              <h2>Measured Results &amp; Stack</h2>
              <div className="oss-stats" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
                {project.metrics.map((m) => (
                  <div key={m.label}>
                    <div className="oss-stat-val">
                      <em>{m.value}</em>
                    </div>
                    <div className="oss-stat-lbl">{m.label}</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--muted)', marginTop: '4px' }}>{m.note}</div>
                  </div>
                ))}
              </div>
              <p>{project.result}</p>
              <ul className="skills" style={{ marginBottom: '22px' }}>
                {project.stack.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
              <p style={{ fontStyle: 'italic', color: 'var(--muted)' }}>“{project.learned}”</p>
            </div>
          </div>

          <div className="case-nav">
            <Link className="back-link" style={{ marginBottom: 0 }} to={`/projects/${prev.slug}`}>
              ← {prev.name}
            </Link>
            <Link className="back-link" style={{ marginBottom: 0 }} to={`/projects/${next.slug}`}>
              {next.name} →
            </Link>
          </div>
        </article>
      </main>

      <Footer />
    </>
  );
}
