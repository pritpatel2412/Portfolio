import { useCallback, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ME } from '../data/portfolio';
import {
  docRect,
  makeHeartD,
  makeTickD,
  makeUnderlineD,
  makeWobblyLoopD,
  measureTextLines,
} from '../lib/inkMath';
import { WriteText } from '../components/WriteText';
import { InkBottle } from '../components/InkBottle';
import { ScrollInkCanvas, type TimelineBuilder } from '../components/ScrollInkCanvas';
import { Footer } from '../components/Footer';
import { PageSEO } from '../components/PageSEO';

const TOPICS = ['Internship / Role', 'AI Agent Project', 'Freelance Build', 'Open Source Collab', 'Just saying hi'];

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState(TOPICS[0]);
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState<'email' | 'note' | null>(null);

  const build = useCallback((b: TimelineBuilder) => {
    const h = document.getElementById('contact-page-heading');
    if (h) {
      const chars = (h as HTMLElement & { _chars?: HTMLSpanElement[] })._chars ?? [];
      const first = measureTextLines(chars)[0];
      if (first) b.setCursor({ x: first.left - 16, y: first.midY });
      const res = b.pushWrite(h, { group: 'contact-hero' });
      const last = res.lines[res.lines.length - 1];
      if (last) {
        b.pushMove({ x: last.left, y: last.midY + last.height * 0.44 });
        b.pushInk('ink', makeUnderlineD(last.left, last.right, last.midY + last.height * 0.48, 2), 2.8);
      }
    }

    ['whatsapp', 'instagram', 'linkedin', 'email'].forEach((id, idx) => {
      const el = document.getElementById(`dm-tick-${id}`);
      if (!el) return;
      const r = docRect(el);
      b.pushMove({ x: r.cx - 8, y: r.cy });
      b.pushInk('ink', makeTickD(r.cx, r.cy, 15), 2.6, { revealId: `dm-card-${idx}` });
    });

    const sendBtn = document.getElementById('contact-submit-btn');
    if (sendBtn) {
      const br = docRect(sendBtn);
      b.pushMove({ x: br.cx - br.width * 0.1, y: br.cy - br.height * 0.85 });
      b.pushInk('ink', makeWobblyLoopD(br.cx, br.cy, br.width * 0.62, br.height * 0.9, 1.12, 57), 2.6);
      const isNarrow = b.docW <= 680;
      const hx = isNarrow ? br.cx - 34 : br.right + 52;
      const hy = isNarrow ? br.bottom + 42 : br.cy + 2;
      b.pushMove({ x: hx, y: hy + 8 });
      b.pushInk('ink', makeHeartD(hx, hy, 14), 2.5, { isHeart: true, sealId: 'contact-page-seal' });
    }
  }, []);

  const buildMailtoUrl = () => {
    const subject = `[${topic}] Hi ${ME.name} — from ${name || 'a visitor'}`;
    const body = [
      message || `Hey ${ME.name}, I'd love to chat about ${topic.toLowerCase()}.`,
      '',
      '---',
      `From: ${name || '—'}`,
      `Reply to: ${email || '—'}`,
    ].join('\n');
    return `mailto:${ME.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSent(true);
    document.getElementById('contact-page-seal')?.classList.add('is-stamped');
    window.location.href = buildMailtoUrl();
  };

  const handleCopy = async (kind: 'email' | 'note') => {
    const text =
      kind === 'email'
        ? ME.email
        : `Hi ${ME.name}, (${topic})\n\n${message || 'Would love to connect!'}\n— ${name || 'Visitor'}${email ? ` (${email})` : ''}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(kind);
      window.setTimeout(() => setCopied(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const whatsappPrefill = `${ME.whatsapp}?text=${encodeURIComponent(
    `Hi Prit! Saw your portfolio — reaching out about: ${topic}.`
  )}`;

  const dmCards = [
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      handle: ME.phone,
      note: 'Fastest way to reach me — tap to start a chat.',
      href: whatsappPrefill,
      accent: '#1f6f54',
    },
    {
      id: 'instagram',
      label: 'Instagram DM',
      handle: ME.instagramHandle,
      note: 'Casual intros, quick ideas, or design chatter.',
      href: ME.instagram,
      accent: '#c2415a',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      handle: 'in/prit-patel-904272307',
      note: 'Roles, internships, collaborations & team intros.',
      href: ME.linkedin,
      accent: '#2343c4',
    },
    {
      id: 'email',
      label: 'Direct Email',
      handle: ME.email,
      note: 'Best for detailed briefs, specs, or attachments.',
      href: `mailto:${ME.email}?subject=${encodeURIComponent(`Hi ${ME.name} 👋`)}`,
      accent: 'var(--ink)',
    },
  ];

  return (
    <>
      <PageSEO
        title="Contact Prit Patel — Email, WhatsApp, Instagram & LinkedIn"
        description="Reach Prit Patel for AI/ML internships, full-stack engineering roles, freelance builds, or open-source collaborations via email, WhatsApp, Instagram, or LinkedIn."
        path="/contact"
      />
      <ScrollInkCanvas build={build} autoDrawAtTop />
      <InkBottle floating />

      <main id="top">
        <section className="page-hero">
          <Link className="back-link" to="/">
            ← back to notebook
          </Link>
          <p className="kicker">SAY HI · {ME.location.toUpperCase()}</p>
          <WriteText
            as="h1"
            id="contact-page-heading"
            className="write-target page-title"
            text="Write me a note."
          />
          <p className="page-lead reveal-item is-in" data-reveal-group="contact-hero">
            Fill out the stationery card below to launch a pre-filled email draft, or skip straight to a DM on WhatsApp, Instagram, or LinkedIn. I usually reply within 24 hours.
          </p>
        </section>

        <section className="band" style={{ paddingTop: '12px' }}>
          <div className="contact-split">
            {/* Left: Handwritten Stationery Email Form */}
            <form className="letter-card" onSubmit={handleSubmit}>
              <div className="letter-header">
                <span className="letter-to">To: {ME.fullName}</span>
                <span className="letter-stamp">{sent ? 'SEALED ✓' : 'AIRMAIL'}</span>
              </div>

              <div className="letter-topics">
                <span className="oss-stat-lbl" style={{ marginTop: 0 }}>
                  What is this about?
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
                  {TOPICS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={`pill filter-btn${topic === t ? ' is-active' : ''}`}
                      onClick={() => setTopic(t)}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="letter-row-2">
                <label className="ink-field">
                  <span>Your name</span>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Alex from Acme"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                  <i className="ink-underline" />
                </label>

                <label className="ink-field">
                  <span>Your email</span>
                  <input
                    type="email"
                    required
                    placeholder="you@domain.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <i className="ink-underline" />
                </label>
              </div>

              <label className="ink-field">
                <span>Your message</span>
                <textarea
                  rows={5}
                  required
                  placeholder="Tell me what you're building, the problem you're stuck on, or just say hey..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
                <i className="ink-underline" />
              </label>

              <div className="letter-footer">
                <div className="contact-cta-row" style={{ margin: 0 }}>
                  <button className="btn btn-solid btn-lg" id="contact-submit-btn" type="submit">
                    {sent ? 'opened mail draft ↗' : 'seal & send ↗'}
                  </button>
                  <img
                    id="contact-page-seal"
                    className={`wax-seal${sent ? ' is-stamped' : ''}`}
                    src="/assets/props/seal.png"
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                  />
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '18px' }}>
                  <button
                    type="button"
                    className="pill filter-btn"
                    onClick={() => handleCopy('note')}
                  >
                    {copied === 'note' ? 'copied message ✓' : 'copy message'}
                  </button>
                  <button
                    type="button"
                    className="pill filter-btn"
                    onClick={() => handleCopy('email')}
                  >
                    {copied === 'email' ? 'copied email ✓' : `copy ${ME.email}`}
                  </button>
                </div>
              </div>

              {sent && (
                <p className="letter-sent-note">
                  Your mail app should open with this draft ready to send. Prefer chat? Tap WhatsApp or Instagram on the right →
                </p>
              )}
            </form>

            {/* Right: Direct DM Cards (WhatsApp, Instagram, LinkedIn, Email) */}
            <div className="dm-column">
              <p className="kicker" style={{ marginBottom: '10px' }}>
                OR DM ME DIRECTLY
              </p>
              {dmCards.map((dm, idx) => (
                <a
                  key={dm.id}
                  id={`dm-card-${idx}`}
                  href={dm.href}
                  target={dm.id === 'email' ? undefined : '_blank'}
                  rel={dm.id === 'email' ? undefined : 'noopener noreferrer'}
                  className="dm-card reveal-item"
                >
                  <span className="oss-tick-slot" id={`dm-tick-${dm.id}`} aria-hidden="true" />
                  <div className="dm-card-body">
                    <div className="dm-card-top">
                      <span className="dm-card-title" style={{ color: dm.accent }}>
                        {dm.label}
                      </span>
                      <span className="dm-arrow" aria-hidden="true">
                        ↗
                      </span>
                    </div>
                    <div className="dm-card-handle">{dm.handle}</div>
                    <p className="dm-card-note">{dm.note}</p>
                  </div>
                </a>
              ))}

              <div className="sticky-note tilt-r" style={{ marginTop: '12px', maxWidth: '100%' }}>
                <span className="sticky-label">availability</span>
                <p>Open to AI/ML internships, full-stack / backend SWE roles, and ambitious open-source collaborations.</p>
              </div>
              <div className="contact-capsule-cta">
                <Link to="/guestbook" className="btn btn-ghost btn-sm">
                  sign the ink guestbook ✎
                </Link>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => window.dispatchEvent(new Event('open-dreams-board'))}
                >
                  dreams board [D]
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
