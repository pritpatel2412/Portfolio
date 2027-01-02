import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ME } from '../data/portfolio';
import { makeTickD, makeUnderlineD, measureTextLines, docRect } from '../lib/inkMath';
import { WriteText } from '../components/WriteText';
import { InkBottle } from '../components/InkBottle';
import { ScrollInkCanvas, type TimelineBuilder } from '../components/ScrollInkCanvas';
import { Footer } from '../components/Footer';
import { PageSEO } from '../components/PageSEO';

const QUICK_HIGHLIGHTS = [
  'AI Developer Intern at StayChat AI — WhatsApp hotel-booking agents & deterministic Python guardrails',
  'Elevance Skills Data Science Intern — Stable Diffusion 1.5/2.1 Gradio app & self-attention conditional GAN',
  'Final-year B.Tech CSE at CHARUSAT University (9.71 / 10 CGPA · 100 / 100 in Maths)',
  '34 merged upstream OSS PRs across cognee, OpenMausBot (14), LEANN, MoviePilot, parsedatetime (3), aiometadata, crossnote, agent-trace (7) & kernel-ai-assistant (3)',
  '400+ LeetCode problems solved · IBM Cybersecurity & DevOps Essentials',
];

export function ResumePage() {
  const build = useCallback((b: TimelineBuilder) => {
    const h = document.getElementById('resume-heading');
    if (h) {
      const chars = (h as HTMLElement & { _chars?: HTMLSpanElement[] })._chars ?? [];
      const first = measureTextLines(chars)[0];
      if (first) b.setCursor({ x: first.left - 16, y: first.midY });
      const res = b.pushWrite(h, { group: 'resume-hero' });
      const last = res.lines[res.lines.length - 1];
      if (last) {
        b.pushMove({ x: last.left, y: last.midY + last.height * 0.44 });
        b.pushInk('ink', makeUnderlineD(last.left, last.right, last.midY + last.height * 0.48, 4), 2.8);
      }
    }

    QUICK_HIGHLIGHTS.forEach((_, idx) => {
      const slot = document.getElementById(`res-tick-${idx}`);
      if (!slot) return;
      const sr = docRect(slot);
      b.pushMove({ x: sr.cx - 7, y: sr.cy });
      b.pushInk('ink', makeTickD(sr.cx, sr.cy, 13), 2.5, { revealId: `res-hl-${idx}` });
    });
  }, []);

  return (
    <>
      <PageSEO
        title="Résumé — Prit Patel (PDF & Google Drive)"
        description="View or download Prit Patel's résumé (AI Developer Intern at StayChat AI, B.Tech CSE CHARUSAT 9.71 GPA, 34 merged upstream OSS PRs)."
        path="/resume"
      />
      <ScrollInkCanvas build={build} autoDrawAtTop />
      <InkBottle floating />

      <main id="top">
        <section className="page-hero resume-layout">
          {/* Left column: Summary, download & Google Drive actions */}
          <div className="resume-left">
            <Link className="back-link" to="/">
              ← back to notebook
            </Link>
            <p className="kicker">CURRICULUM VITAE · 2026</p>
            <WriteText as="h1" id="resume-heading" className="write-target page-title" text="My résumé." />
            <p className="page-lead reveal-item is-in" data-reveal-group="resume-hero">
              One crisp page covering my AI agent work, security &amp; full-stack builds, open-source PRs, and academics — grab the PDF directly or open it on Google Drive.
            </p>

            <div className="resume-actions">
              <a
                className="btn btn-solid btn-lg"
                href={ME.resumePdf}
                download="Prit_Resume.pdf"
              >
                Download PDF ↓
              </a>
              <a
                className="btn btn-ghost btn-lg"
                href={ME.resumeDrive}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open on Google Drive ↗
              </a>
            </div>

            <div className="resume-highlights">
              <p className="kicker" style={{ marginBottom: '12px' }}>
                AT A GLANCE
              </p>
              {QUICK_HIGHLIGHTS.map((item, idx) => (
                <div className="resume-hl-row reveal-item" id={`res-hl-${idx}`} key={item}>
                  <span className="oss-tick-slot" id={`res-tick-${idx}`} aria-hidden="true" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div style={{ marginTop: '28px', display: 'flex', flexWrap: 'wrap', gap: '16px 24px' }}>
              <Link className="section-link" to="/contact">
                Let&apos;s talk about a role ↗
              </Link>
              <Link className="section-link" to="/experience">
                Full experience timeline ↗
              </Link>
            </div>
          </div>

          {/* Right column: Taped live embedded PDF sheet */}
          <div className="resume-right">
            <div className="resume-sheet">
              <div className="resume-sheet-bar">
                <span className="resume-sheet-title">Prit_Resume.pdf</span>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <a href={ME.resumePdf} target="_blank" rel="noopener noreferrer">
                    full view ↗
                  </a>
                  <a href={ME.resumeDrive} target="_blank" rel="noopener noreferrer">
                    drive ↗
                  </a>
                </div>
              </div>
              <iframe
                className="resume-iframe"
                src={`${ME.resumePdf}#view=FitH&toolbar=1`}
                title="Prit Patel Resume PDF"
              />
              <div className="resume-fallback">
                <span>PDF not showing on this device?</span>
                <a href={ME.resumeDrive} target="_blank" rel="noopener noreferrer">
                  Open on Google Drive ↗
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
