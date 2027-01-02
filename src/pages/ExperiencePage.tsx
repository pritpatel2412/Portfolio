import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { EXPERIENCE, MAIL_HREF, ME, OSS, OSS_STATS } from '../data/portfolio';
import {
  docRect,
  makeHeartD,
  makeThreadD,
  makeTickD,
  makeUnderlineD,
  makeWobblyLoopD,
  measureTextLines,
  smoothPathFromPts,
  type Point,
} from '../lib/inkMath';
import { WriteText } from '../components/WriteText';
import { InkBottle } from '../components/InkBottle';
import { ScrollInkCanvas, type TimelineBuilder } from '../components/ScrollInkCanvas';
import { Footer } from '../components/Footer';
import { PageSEO } from '../components/PageSEO';

export function ExperiencePage() {
  const build = useCallback((b: TimelineBuilder) => {
    const h = document.getElementById('exp-heading');
    if (h) {
      const chars = (h as HTMLElement & { _chars?: HTMLSpanElement[] })._chars ?? [];
      const first = measureTextLines(chars)[0];
      if (first) b.setCursor({ x: first.left - 18, y: first.midY });
      const res = b.pushWrite(h, { group: 'exp-hero' });
      const last = res.lines[res.lines.length - 1];
      if (last) {
        b.pushMove({ x: last.left, y: last.midY + last.height * 0.45 });
        b.pushInk('ink', makeUnderlineD(last.left, last.right, last.midY + last.height * 0.5, 6), 2.8);
      }
    }

    // Continuous vertical ink spine circling each experience node
    EXPERIENCE.forEach((_, idx) => {
      const node = document.getElementById(`exp-node-${idx}`);
      if (!node) return;
      const nr = docRect(node);
      const rad = Math.min(nr.width, nr.height) * 0.56;
      b.pushInk('thread', makeThreadD(b.cursor, { x: nr.cx - rad * 0.25, y: nr.cy - rad * 0.95 }, 19 + idx * 17), 2.4);
      b.pushInk('ink', makeWobblyLoopD(nr.cx, nr.cy, rad, rad * 0.95, 1.12, 43 + idx * 7), 2.6, {
        revealId: `exp-card-${idx}`,
      });
    });

    // OSS ledger ticks
    const ossH = document.getElementById('exp-oss-heading');
    if (ossH) {
      const oChars = (ossH as HTMLElement & { _chars?: HTMLSpanElement[] })._chars ?? [];
      const oFirst = measureTextLines(oChars)[0];
      if (oFirst) b.pushInk('thread', makeThreadD(b.cursor, { x: oFirst.left - 10, y: oFirst.midY }, 71), 2.4);
      const res = b.pushWrite(ossH, { group: 'exp-oss' });
      const last = res.lines[res.lines.length - 1];
      if (last) {
        b.pushMove({ x: last.left, y: last.midY + last.height * 0.45 });
        b.pushInk('ink', makeUnderlineD(last.left, last.right, last.midY + last.height * 0.5, 9), 2.6);
      }
    }
    OSS.forEach((_, idx) => {
      const slot = document.getElementById(`exp-oss-tick-${idx}`);
      if (!slot) return;
      const sr = docRect(slot);
      b.pushMove({ x: sr.cx - 8, y: sr.cy });
      b.pushInk('ink', makeTickD(sr.cx, sr.cy, 15), 2.6, { revealId: `exp-oss-row-${idx}` });
    });

    // Ending CTA arrow + circle + heart + wax seal
    const cBtn = document.getElementById('exp-contact-btn');
    if (cBtn) {
      const br = docRect(cBtn);
      const arrowPts: Point[] = [
        [b.cursor.x + 8, b.cursor.y + 8],
        [br.cx + 90, (b.cursor.y + br.top) * 0.5],
        [br.cx, br.top - 12],
      ];
      b.pushInk('thread', smoothPathFromPts(arrowPts), 2.4);
      const [ahx, ahy] = arrowPts[2];
      b.pushInk('ink', `M ${ahx - 8} ${ahy - 9} L ${ahx} ${ahy} L ${ahx + 9} ${ahy - 7}`, 2.4);
      b.pushMove({ x: br.cx - br.width * 0.1, y: br.cy - br.height * 0.85 });
      b.pushInk('ink', makeWobblyLoopD(br.cx, br.cy, br.width * 0.62, br.height * 0.92, 1.12, 88), 2.7);
      const isNarrow = b.docW <= 680;
      const hx = isNarrow ? br.cx - 40 : br.right + 62;
      const hy = isNarrow ? br.bottom + 46 : br.cy + 2;
      b.pushMove({ x: hx, y: hy + 8 });
      b.pushInk('ink', makeHeartD(hx, hy, 15), 2.6, { isHeart: true, sealId: 'exp-wax-seal' });
    }
  }, []);

  return (
    <>
      <PageSEO
        title="Work Experience & Open Source — Prit Patel"
        description="StayChat AI, Elevance Skills, Horizon Tech X, CHARUSAT University (9.71 GPA), and 34 merged upstream OSS PRs across cognee, OpenMausBot (14), LEANN, MoviePilot, parsedatetime (3), aiometadata, crossnote, agent-trace (7) & kernel-ai-assistant (3)."
        path="/experience"
      />
      <ScrollInkCanvas build={build} autoDrawAtTop />
      <InkBottle floating />

      <main id="top">
        <section className="page-hero">
          <Link className="back-link" to="/">
            ← back to notebook
          </Link>
          <p className="kicker">WORK EXPERIENCE &amp; EDUCATION</p>
          <WriteText as="h1" id="exp-heading" className="write-target page-title" text="Where I've built." />
          <p className="page-lead reveal-item is-in" data-reveal-group="exp-hero">
            From WhatsApp-native hotel booking agents and local GAN pipelines to autonomous security orchestration and open-source fixes across 96k+ stars.
          </p>
        </section>

        <section className="band" style={{ paddingTop: '8px' }}>
          <div className="exp-timeline">
            {EXPERIENCE.map((item, idx) => (
              <div className="exp-item" key={item.id}>
                <div className="exp-node" id={`exp-node-${idx}`}>
                  {idx + 1}
                </div>
                <div className="exp-card reveal-item" id={`exp-card-${idx}`}>
                  <span className="exp-period">
                    {item.type} · {item.period}
                  </span>
                  <h2 className="exp-role">{item.role}</h2>
                  <p className="exp-company">{item.company}</p>
                  <p style={{ margin: '0 0 10px', lineHeight: 1.65, color: 'var(--text)' }}>{item.summary}</p>
                  <ul className="exp-bullets">
                    {item.highlights.map((hl) => (
                      <li key={hl}>{hl}</li>
                    ))}
                  </ul>
                  <ul className="skills">
                    {item.stack.map((st) => (
                      <li key={st}>{st}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="band" id="exp-oss">
          <div className="oss-head">
            <p className="kicker reveal-item" data-reveal-group="exp-oss">
              UPSTREAM HIGHLIGHTS
            </p>
            <WriteText id="exp-oss-heading" className="write-target oss-heading" text="Open-source footprint." />
          </div>
          <div className="oss-stats reveal-item" data-reveal-group="exp-oss">
            {OSS_STATS.map((st) => (
              <div key={st.label}>
                <div className="oss-stat-val">
                  {st.val}
                  {st.em && <em>{st.em}</em>}
                </div>
                <div className="oss-stat-lbl">{st.label}</div>
              </div>
            ))}
          </div>
          <div className="oss-list">
            {OSS.map((item, idx) => (
              <a
                key={item.url}
                className="oss-row reveal-item"
                id={`exp-oss-row-${idx}`}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="oss-tick-slot" id={`exp-oss-tick-${idx}`} aria-hidden="true" />
                <span className="oss-repo">{item.repo}</span>
                <span className="oss-stars">{item.stars}</span>
                <span className="oss-desc">{item.desc}</span>
                <span className="oss-pr">{item.badge} ↗</span>
              </a>
            ))}
          </div>
        </section>

        <section className="band contact" style={{ paddingTop: '24px' }}>
          <div className="contact-cta-row">
            <a className="btn btn-solid btn-lg" id="exp-contact-btn" href={MAIL_HREF}>
              hire {ME.name} ↗
            </a>
            <img
              id="exp-wax-seal"
              className="wax-seal"
              src="/assets/props/seal.png"
              alt=""
              aria-hidden="true"
              draggable={false}
            />
          </div>
          <div className="contact-links">
            <a href={MAIL_HREF}>{ME.email}</a>
            <a href={ME.github} target="_blank" rel="noopener noreferrer">
              github.com/pritpatel2412
            </a>
            <a href={ME.linkedin} target="_blank" rel="noopener noreferrer">
              linkedin
            </a>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
