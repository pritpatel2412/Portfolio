import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { PageSEO } from '../components/PageSEO';
import { GuestbookWall } from '../components/GuestbookWall';
import { Footer } from '../components/Footer';
import { InkBottle } from '../components/InkBottle';
import { ScrollInkCanvas, type TimelineBuilder } from '../components/ScrollInkCanvas';
import { WriteText } from '../components/WriteText';
import { makeUnderlineD, measureTextLines } from '../lib/inkMath';

export function GuestbookPage() {
  const build = useCallback((b: TimelineBuilder) => {
    const h = document.getElementById('guestbook-page-heading');
    if (h) {
      const chars = (h as HTMLElement & { _chars?: HTMLSpanElement[] })._chars ?? [];
      const first = measureTextLines(chars)[0];
      if (first) b.setCursor({ x: first.left - 16, y: first.midY });
      const res = b.pushWrite(h, { group: 'guestbook-hero' });
      const last = res.lines[res.lines.length - 1];
      if (last) {
        b.pushMove({ x: last.left, y: last.midY + last.height * 0.44 });
        b.pushInk('ink', makeUnderlineD(last.left, last.right, last.midY + last.height * 0.48, 2), 2.8);
      }
    }
  }, []);

  return (
    <>
      <PageSEO
        title="Time Capsule & Ink Guestbook — Prit Patel"
        description="Sign a sticky note with a fountain pen, embroidery needle, neon torch, paper plane, lantern, drafting stylus, chalk, or red pencil and pin it to the wall."
        path="/guestbook"
      />
      <ScrollInkCanvas build={build} autoDrawAtTop />
      <InkBottle floating />

      <main id="top">
        <section className="page-hero" style={{ paddingBottom: '20px' }}>
          <Link className="back-link" to="/">
            ← back to notebook
          </Link>
          <p className="kicker">TIME CAPSULE · REAL TOOL SIGNATURES</p>
          <WriteText
            as="h1"
            id="guestbook-page-heading"
            className="write-target page-title"
            text="Sign the desk wall."
          />
          <p className="page-lead reveal-item is-in" data-reveal-group="guestbook-hero">
            Your doodle renders in whichever world tool you picked — fountain pen nib, embroidery stitch, glowing neon, skywriting smoke, firefly dust, CAD line, chalk, or red pencil. Every pinned note remembers its original tool and replays live.
          </p>
        </section>

        <section className="band" style={{ paddingTop: '12px' }}>
          <GuestbookWall />
        </section>
      </main>

      <Footer />
    </>
  );
}
