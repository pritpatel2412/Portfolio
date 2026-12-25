import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { PageSEO } from '../components/PageSEO';
import { DreamsBoard } from '../components/DreamsBoard';
import { Footer } from '../components/Footer';
import { InkBottle } from '../components/InkBottle';
import { ScrollInkCanvas, type TimelineBuilder } from '../components/ScrollInkCanvas';
import { WriteText } from '../components/WriteText';
import { makeUnderlineD, measureTextLines } from '../lib/inkMath';

export function NowPage() {
  const build = useCallback((b: TimelineBuilder) => {
    const h = document.getElementById('now-page-heading');
    if (h) {
      const chars = (h as HTMLElement & { _chars?: HTMLSpanElement[] })._chars ?? [];
      const first = measureTextLines(chars)[0];
      if (first) b.setCursor({ x: first.left - 16, y: first.midY });
      const res = b.pushWrite(h, { group: 'now-hero' });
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
        title="Now, Dreams & Bucket List — Prit Patel"
        description="Prit Patel's interactive corkboard of current milestones, GSoC & open-source targets, dream teams, countries to visit, startup bets, and 3 AM side-quests."
        path="/now"
      />
      <ScrollInkCanvas build={build} autoDrawAtTop />
      <InkBottle floating />

      <main id="top">
        <section className="page-hero" style={{ paddingBottom: '20px' }}>
          <Link className="back-link" to="/">
            ← back to notebook
          </Link>
          <p className="kicker">SECRET PINBOARD · PRESS D ANYWHERE</p>
          <WriteText
            as="h1"
            id="now-page-heading"
            className="write-target page-title"
            text="Things I'm chasing."
          />
          <p className="page-lead reveal-item is-in" data-reveal-group="now-hero">
            Part /now sheet, part corkboard wall. Click any red push pin to stamp a heart, co-check goals, drag cards to stretch the yarn, or pin an idea of your own.
          </p>
        </section>

        <section className="band" style={{ paddingTop: '10px' }}>
          <DreamsBoard mode="page" />
        </section>
      </main>

      <Footer />
    </>
  );
}
