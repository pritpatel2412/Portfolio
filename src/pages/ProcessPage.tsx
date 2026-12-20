import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { ICONS, JOURNEY_MILESTONES, PROCESS_CHAPTERS } from '../data/portfolio';
import {
  docRect,
  makeHeartD,
  makeThreadD,
  makeTickD,
  makeUnderlineD,
  makeWobblyLoopD,
  measureTextLines,
  transformSvgPath,
} from '../lib/inkMath';
import { WriteText } from '../components/WriteText';
import { InkBottle } from '../components/InkBottle';
import { ScrollInkCanvas, type TimelineBuilder } from '../components/ScrollInkCanvas';
import { Footer } from '../components/Footer';
import { PageSEO } from '../components/PageSEO';

const SVG_NS = 'http://www.w3.org/2000/svg';

export function ProcessPage() {
  const [activeTab, setActiveTab] = useState(0);

  const build = useCallback((b: TimelineBuilder) => {
    const h = document.getElementById('proc-page-heading');
    if (h) {
      const chars = (h as HTMLElement & { _chars?: HTMLSpanElement[] })._chars ?? [];
      const first = measureTextLines(chars)[0];
      if (first) b.setCursor({ x: first.left - 16, y: first.midY });
      const res = b.pushWrite(h, { group: 'proc-hero' });
      const last = res.lines[res.lines.length - 1];
      if (last) {
        b.pushMove({ x: last.left, y: last.midY + last.height * 0.44 });
        b.pushInk('ink', makeUnderlineD(last.left, last.right, last.midY + last.height * 0.48, 5), 2.8);
      }
    }

    // Draw each expanded chapter circle + exact line icon
    PROCESS_CHAPTERS.forEach((ch, idx) => {
      const numEl = document.getElementById(`pchap-num-${idx}`);
      const iconBox = document.getElementById(`pchap-icon-${idx}`);
      if (!numEl) return;
      const nr = docRect(numEl);
      const rad = Math.min(nr.width, nr.height) * 0.56;
      if (idx === 0) {
        b.pushMove({ x: Math.max(22, nr.left - 30), y: nr.cy - 90 });
      }
      b.pushInk('thread', makeThreadD(b.cursor, { x: nr.cx - rad * 0.28, y: nr.cy - rad * 0.95 }, 29 + idx * 13), 2.3);
      b.pushInk('ink', makeWobblyLoopD(nr.cx, nr.cy, rad, rad * 0.95, 1.12, 47 + idx * 7), 2.6, {
        revealId: `pchap-card-${idx}`,
      });

      if (iconBox) {
        const ir = docRect(iconBox);
        const sx = ir.width / 70;
        const sy = ir.height / 60;
        ICONS[ch.icon].forEach((rawPath) => {
          const transformed = transformSvgPath(rawPath, ir.left, ir.top, sx, sy);
          const tmp = document.createElementNS(SVG_NS, 'path');
          tmp.setAttribute('d', transformed);
          b.svg.appendChild(tmp);
          const st = tmp.getPointAtLength(0);
          b.svg.removeChild(tmp);
          b.pushMove({ x: st.x, y: st.y });
          b.pushInk('ink', transformed, 2.4);
        });
      }
    });

    // Journey heading + ticked milestones
    const jh = document.getElementById('journey-heading');
    if (jh) {
      const chars = (jh as HTMLElement & { _chars?: HTMLSpanElement[] })._chars ?? [];
      const first = measureTextLines(chars)[0];
      if (first) b.pushInk('thread', makeThreadD(b.cursor, { x: first.left - 12, y: first.midY }, 83), 2.3);
      const res = b.pushWrite(jh, { group: 'journey' });
      const last = res.lines[res.lines.length - 1];
      if (last) {
        b.pushMove({ x: last.left, y: last.midY + last.height * 0.44 });
        b.pushInk('ink', makeUnderlineD(last.left, last.right, last.midY + last.height * 0.48, 3), 2.6);
      }
    }

    JOURNEY_MILESTONES.forEach((_, idx) => {
      const slot = document.getElementById(`jm-tick-${idx}`);
      if (!slot) return;
      const sr = docRect(slot);
      b.pushMove({ x: sr.cx - 8, y: sr.cy });
      b.pushInk('ink', makeTickD(sr.cx, sr.cy, 15), 2.6, { revealId: `jm-row-${idx}` });
    });

    // Closing CTA circle + heart + wax seal
    const cta = document.getElementById('proc-cta-btn');
    if (cta) {
      const br = docRect(cta);
      b.pushMove({ x: br.cx - br.width * 0.1, y: br.cy - br.height * 0.85 });
      b.pushInk('ink', makeWobblyLoopD(br.cx, br.cy, br.width * 0.62, br.height * 0.92, 1.12, 91), 2.7);
      const isNarrow = b.docW <= 680;
      const hx = isNarrow ? br.cx - 38 : br.right + 60;
      const hy = isNarrow ? br.bottom + 44 : br.cy + 2;
      b.pushMove({ x: hx, y: hy + 8 });
      b.pushInk('ink', makeHeartD(hx, hy, 15), 2.6, { isHeart: true, sealId: 'proc-wax-seal' });
    }
  }, []);

  return (
    <>
      <PageSEO
        title="Process & Build Journey — Prit Patel"
        description="How Prit Patel turns rough ideas into live links: Talk, Sketch, Build, Launch — plus the real timeline from KemLang to StayChat AI and Blip."
        path="/process"
      />
      <ScrollInkCanvas build={build} autoDrawAtTop />
      <InkBottle floating />

      <main id="top">
        <section className="page-hero">
          <Link className="back-link" to="/">
            ← back to notebook
          </Link>
          <p className="kicker">HOW I BUILD · FIELD GUIDE</p>
          <WriteText
            as="h1"
            id="proc-page-heading"
            className="write-target page-title"
            text="How ideas leave my notebook."
          />
          <p className="page-lead reveal-item is-in" data-reveal-group="proc-hero">
            Four playful, disciplined chapters — from catching the real bottleneck in conversation to shipping live links with real telemetry, tests, and a bit of soul.
          </p>

          {/* Interactive quick-jump tabs */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {PROCESS_CHAPTERS.map((ch, idx) => (
              <button
                key={ch.num}
                type="button"
                className={`pill filter-btn${activeTab === idx ? ' is-active' : ''}`}
                onClick={() => {
                  setActiveTab(idx);
                  document.getElementById(`pchap-card-${idx}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }}
              >
                {ch.num} · {ch.title}
              </button>
            ))}
          </div>
        </section>

        {/* Expanded 4 Chapters */}
        <section className="band" style={{ paddingTop: '12px' }}>
          <div className="proc-chapters">
            {PROCESS_CHAPTERS.map((ch, idx) => (
              <article
                key={ch.num}
                id={`pchap-card-${idx}`}
                className={`proc-chapter reveal-item${idx % 2 === 1 ? ' is-alt' : ''}`}
              >
                <div className="proc-chapter-rail">
                  <div className="step-num" id={`pchap-num-${idx}`}>
                    {idx + 1}
                  </div>
                  <div className="step-icon-box" id={`pchap-icon-${idx}`} aria-hidden="true" />
                </div>

                <div className="proc-chapter-body">
                  <p className="kicker" style={{ marginBottom: '6px' }}>
                    CHAPTER {ch.num}
                  </p>
                  <h2 className="proc-chapter-title">{ch.title}</h2>
                  <p className="proc-chapter-tagline">{ch.tagline}</p>
                  <p className="proc-chapter-story">{ch.story}</p>

                  <div className="proc-two-col">
                    <div>
                      <span className="oss-stat-lbl">What you get</span>
                      <ul className="exp-bullets" style={{ marginTop: '8px' }}>
                        {ch.deliverables.map((d) => (
                          <li key={d}>{d}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <span className="oss-stat-lbl">On my desk</span>
                      <ul className="skills" style={{ marginTop: '10px' }}>
                        {ch.tools.map((t) => (
                          <li key={t}>{t}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Tilted taped margin sticky note */}
                <aside className={`sticky-note${idx % 2 === 0 ? ' tilt-r' : ' tilt-l'}`}>
                  <span className="sticky-label">margin note</span>
                  <p>{ch.note}</p>
                </aside>
              </article>
            ))}
          </div>
        </section>

        {/* Real Build Journey Timeline */}
        <section className="band">
          <div className="oss-head">
            <p className="kicker reveal-item" data-reveal-group="journey">
              SO FAR, IN INK
            </p>
            <WriteText id="journey-heading" className="write-target oss-heading" text="My build journey." />
          </div>

          <div className="journey-list">
            {JOURNEY_MILESTONES.map((m, idx) => (
              <div className="journey-row reveal-item" id={`jm-row-${idx}`} key={m.title}>
                <span className="oss-tick-slot" id={`jm-tick-${idx}`} aria-hidden="true" />
                <span className="journey-year">{m.year}</span>
                <div>
                  <h3 className="journey-title">
                    {m.href ? (
                      <Link to={m.href}>{m.title} ↗</Link>
                    ) : (
                      m.title
                    )}
                  </h3>
                  <p className="journey-detail">{m.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="band contact" style={{ paddingTop: '24px' }}>
          <p className="kicker">READY TO START AT CHAPTER 01?</p>
          <div className="contact-cta-row">
            <Link className="btn btn-solid btn-lg" id="proc-cta-btn" to="/contact">
              bring me an idea ↗
            </Link>
            <img
              id="proc-wax-seal"
              className="wax-seal"
              src="/assets/props/seal.png"
              alt=""
              aria-hidden="true"
              draggable={false}
            />
          </div>
          <div className="contact-links">
            <Link to="/projects">see what shipped</Link>
            <Link to="/resume">view résumé</Link>
            <Link to="/experience">experience</Link>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
