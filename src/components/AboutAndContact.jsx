import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, CheckCircle2, Heart, RefreshCw, X } from 'lucide-react';
import { submitLeadRequest } from '../lib/contentService.js';

const NEED_OPTIONS = ['Video ad', 'Meta VSL', 'Poster', 'Both'];

const TEST_RUNS = [
  [
    { id: 'A', hook: '“Stop scrolling if you run Meta ads”', stop: '44%', ctr: '2.9%', winner: false },
    { id: 'B', hook: '“3 reasons your current VSL drops off at 0:04”', stop: '52%', ctr: '3.6%', winner: true },
    { id: 'C', hook: '“How we cut CPA with AI-assisted creatives”', stop: '38%', ctr: '2.4%', winner: false },
  ],
  [
    { id: 'A', hook: '“I tested 12 skincare hooks so you don’t have to”', stop: '49%', ctr: '3.4%', winner: true },
    { id: 'B', hook: '“POV: your brand actually stands out in the feed”', stop: '41%', ctr: '2.8%', winner: false },
    { id: 'C', hook: '“Watch what happens in the first 3 seconds”', stop: '35%', ctr: '2.1%', winner: false },
  ],
];

const COMMENTS = [
  { id: 1, author: 'Growth Lead · DTC Brand', text: 'The 3-second hook rewrite alone lifted our thumb-stop rate immediately. Best VSL pacing we’ve tested.', likes: 248 },
  { id: 2, author: 'Founder · Service Campaign', text: 'Frame Labs delivered 3 hook variants + full 2-minute VSL faster than our old agency sent a moodboard.', likes: 192 },
  { id: 3, author: 'Performance Marketer', text: 'Sound design, captions, and visual hooks feel native to Reels and Meta feeds—zero stiff agency vibe.', likes: 164 },
];

const FAQS = [
  {
    q: 'What makes Frame Labs different from a regular video editor?',
    a: 'We don’t just cut clips—we combine AI visual generation, direct-response VSL scripting, 3-second hook engineering, and sound design built specifically for Meta and paid social.',
  },
  {
    q: 'How fast do we get our first ads or VSLs?',
    a: 'Most initial concepts, hooks, and first cuts ship within a few days so your media buyer can test and iterate quickly.',
  },
  {
    q: 'Do you produce both short-form ads and longer Meta VSLs?',
    a: 'Yes—everything from 15s–45s Reels & TikTok ads to 2–5+ minute direct-response Meta VSLs and campaign key-visual posters.',
  },
  {
    q: 'Can we test multiple hooks on the same video?',
    a: 'Yes! We routinely deliver 1 core body with 3+ distinct opening hooks so you can find the winning thumb-stop without reshooting everything.',
  },
];

export function DemoRequestModal({ reference, onClose }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    brand: '',
    link: '',
    need: 'Meta VSL',
    message: '',
    trap: '',
  });
  const [sent, setSent] = useState(false);

  useEffect(() => {
    document.body.classList.add('no-scroll');
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('no-scroll');
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const update = (key) => (e) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.trap) {
      try {
        await submitLeadRequest({ ...form, kind: 'demo', ref: reference });
      } catch (err) {
        console.warn('Could not submit demo request to Firestore:', err);
      }
    }
    setSent(true);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-modal-title"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="demo-modal">
        <button
          type="button"
          className="lightbox__close"
          onClick={onClose}
          aria-label="Close demo request modal"
        >
          <X size={18} />
        </button>

        {sent ? (
          <div style={{ textAlign: 'center', padding: '24px 8px' }}>
            <CheckCircle2
              size={40}
              style={{ color: 'var(--green)', margin: '0 auto 14px' }}
            />
            <h3 className="display" id="demo-modal-title" style={{ fontSize: '26px', margin: '0 0 8px' }}>
              Request received.
            </h3>
            <p style={{ color: 'var(--ink-light-secondary)', margin: '0 0 20px' }}>
              We’ve captured your demo request for <strong>{form.brand || 'your brand'}</strong> and will reply to{' '}
              <strong>{form.email || 'your email'}</strong>.
            </p>
            <button type="button" className="hk-btn hk-btn--primary" onClick={onClose}>
              Done
            </button>
          </div>
        ) : (
          <>
            <p className="eyebrow" style={{ marginBottom: 8 }}>
              [ STRATEGY &amp; DEMO ] {reference ? `· Like “${reference}”` : ''}
            </p>
            <h3 className="display" id="demo-modal-title" style={{ fontSize: '28px', margin: '0 0 8px' }}>
              Book a strategy call
            </h3>
            <p style={{ color: 'var(--ink-light-muted)', margin: '0 0 20px', fontSize: 14 }}>
              Tell us about your brand and get 3 custom hook ideas for your product.
            </p>

            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <label className="field">
                  <span>Your name</span>
                  <input required value={form.name} onChange={update('name')} />
                </label>
                <label className="field">
                  <span>Email</span>
                  <input required type="email" value={form.email} onChange={update('email')} />
                </label>
              </div>
              <div className="form-row">
                <label className="field">
                  <span>Brand / company</span>
                  <input required value={form.brand} onChange={update('brand')} />
                </label>
                <label className="field">
                  <span>Website or Instagram</span>
                  <input
                    placeholder="yourbrand.com"
                    value={form.link}
                    onChange={update('link')}
                  />
                </label>
              </div>

              <fieldset className="field">
                <legend>What are you looking for?</legend>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {NEED_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      className={`chip ${form.need === opt ? 'is-active' : ''}`}
                      onClick={() => setForm((p) => ({ ...p, need: opt }))}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </fieldset>

              <label className="field">
                <span>Anything we should know?</span>
                <textarea rows={3} value={form.message} onChange={update('message')} />
              </label>

              <label className="hp" aria-hidden="true">
                Leave empty
                <input tabIndex={-1} value={form.trap} onChange={update('trap')} />
              </label>

              <button type="submit" className="hk-btn hk-btn--primary" style={{ width: '100%' }}>
                Request demo &amp; hook ideas
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export default function AboutAndContact({ studio, about, onOpenDemo }) {
  const [testRunIdx, setTestRunIdx] = useState(0);
  const [likedIds, setLikedIds] = useState({});
  const [openFaq, setOpenFaq] = useState(0);

  const [contact, setContact] = useState({
    name: '',
    email: '',
    need: 'Meta VSL',
    message: '',
    trap: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const update = (key) => (e) =>
    setContact((prev) => ({ ...prev, [key]: e.target.value }));

  const currentTest = TEST_RUNS[testRunIdx];

  return (
    <>
      {/* Creative Testing Simulator */}
      <section className="sec sec--grid-bg" id="testing">
        <div className="container">
          <div className="sec-head">
            <div>
              <p className="eyebrow eyebrow--dark">[ CREATIVE TESTING ]</p>
              <h2 className="sec-title display">
                Three hooks go in.{' '}
                <span className="text-violet">One wins.</span>
              </h2>
            </div>
            <button
              type="button"
              className="hk-btn hk-btn--primary"
              onClick={() => setTestRunIdx((i) => (i + 1) % TEST_RUNS.length)}
            >
              <RefreshCw size={14} />
              <span>Run the test again</span>
            </button>
          </div>

          <div className="hk-test-box">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <strong className="mono" style={{ fontSize: 12, color: 'var(--violet)' }}>
                TEST FINISHED · BATCH #{testRunIdx + 1} · 100%
              </strong>
              <span className="mono" style={{ fontSize: 12, color: 'var(--ink-dark-muted)' }}>
                LAUNCH → MEASURE → LEARN → ITERATE
              </span>
            </div>

            <div className="hk-test-cards">
              {currentTest.map((t) => (
                <div key={t.id} className={`hk-test-card ${t.winner ? 'is-win' : ''}`}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span className="mono" style={{ fontSize: 12, fontWeight: 700 }}>
                      HOOK {t.id}
                    </span>
                    {t.winner && (
                      <span className="hk-pill-mini hk-pill-mini--green" style={{ color: '#0f1113' }}>
                        Winner
                      </span>
                    )}
                  </div>
                  <p style={{ fontWeight: 700, fontSize: 14, margin: '0 0 12px' }}>
                    {t.hook}
                  </p>
                  <div className="mono" style={{ fontSize: 12, color: 'var(--ink-dark-muted)' }}>
                    Thumb-stop: <strong>{t.stop}</strong> · CTR: <strong>{t.ctr}</strong>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Reviews Comment Drawer + Founder */}
      <section className="sec sec--dark" id="about">
        <div className="container hk-reviews-grid">
          <div>
            <p className="eyebrow">[ THE FOUNDER &amp; REVIEWS ]</p>
            <h2 className="sec-title display" style={{ marginBottom: 18 }}>
              The comments <span className="text-violet">sell it.</span>
            </h2>
            <p className="sec-lead" style={{ marginBottom: 24 }}>
              {about.intro}
            </p>

            {about.team.map((member) => (
              <div
                key={member.name}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  padding: 16,
                  borderRadius: 16,
                  background: 'var(--dark-card)',
                  border: '1px solid var(--border-dark)',
                }}
              >
                {member.photo && (
                  <img
                    src={member.photo}
                    alt={member.name}
                    style={{ width: 68, height: 68, borderRadius: 12, objectFit: 'cover' }}
                  />
                )}
                <div>
                  <div className="mono" style={{ fontSize: 11, color: 'var(--violet-soft)' }}>
                    {member.role}
                  </div>
                  <strong style={{ fontSize: 18 }}>{member.name}</strong>
                  <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--ink-light-muted)' }}>
                    {member.bio}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="hk-drawer-comments">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 10, borderBottom: '1px solid var(--border-dark)' }}>
              <strong>Client &amp; Ad Feedback</strong>
              <span className="mono" style={{ fontSize: 11, color: 'var(--violet-soft)' }}>
                VERIFIED RESULTS
              </span>
            </div>

            {COMMENTS.map((c) => {
              const liked = !!likedIds[c.id];
              return (
                <div key={c.id} className="hk-comment">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <strong style={{ fontSize: 13.5 }}>{c.author}</strong>
                    <button
                      type="button"
                      onClick={() => setLikedIds((p) => ({ ...p, [c.id]: !p[c.id] }))}
                      style={{
                        background: 'transparent',
                        border: 0,
                        color: liked ? 'var(--red)' : 'var(--ink-light-muted)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        cursor: 'pointer',
                        fontSize: 12,
                      }}
                    >
                      <Heart size={13} fill={liked ? 'currentColor' : 'none'} />
                      <span>{c.likes + (liked ? 1 : 0)}</span>
                    </button>
                  </div>
                  <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-light-secondary)' }}>
                    {c.text}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* IG-Sticker FAQ */}
      <section className="sec sec--grid-bg" id="faq">
        <div className="container hk-faq-grid">
          <div>
            <p className="eyebrow eyebrow--dark">[ FAQ ]</p>
            <h2 className="sec-title display" style={{ marginBottom: 16 }}>
              You asked. <span className="text-violet">We answered.</span>
            </h2>
            <p className="sec-lead" style={{ marginBottom: 24 }}>
              Still curious? Send us your product link and we’ll reply with three
              custom hook ideas within a day.
            </p>
            <button
              type="button"
              className="hk-btn hk-btn--primary"
              onClick={() => onOpenDemo('')}
            >
              <span>DM / Request hooks</span>
              <span className="hk-btn__chip" aria-hidden="true">
                <ArrowRight size={13} />
              </span>
            </button>
          </div>

          <div>
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <button
                  key={item.q}
                  type="button"
                  className="hk-faq-sticker"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                >
                  <div className="hk-faq-sticker__top">
                    <span>{item.q}</span>
                    <span>{isOpen ? '−' : '+'}</span>
                  </div>
                  {isOpen && <div className="hk-faq-sticker__body">{item.a}</div>}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Closing Camera Viewfinder CTA & Contact Form */}
      <section className="sec sec--void" id="contact">
        <div className="container">
          <div className="hk-viewfinder" style={{ marginBottom: 48 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28, fontFamily: 'var(--font-mono)', fontSize: 12 }}>
              <span>
                <i className="hk-rec-dot" />
                REC · READY WHEN YOU ARE
              </span>
              <span style={{ color: 'var(--green)' }}>4K · 24 FPS · 9:16</span>
            </div>

            <div className="hk-contact-grid">
              <div>
                <h2 className="sec-title display" style={{ marginBottom: 16 }}>
                  Your next winning ad is{' '}
                  <span className="text-violet">three seconds away.</span>
                </h2>
                <p className="sec-lead" style={{ marginBottom: 24 }}>
                  Book a strategy call or send your brief. You leave with three
                  custom hook ideas for your brand, whether you hire us or not.
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                  <button
                    type="button"
                    className="hk-btn hk-btn--primary"
                    onClick={() => onOpenDemo('')}
                  >
                    <span>Book a strategy call</span>
                    <span className="hk-btn__chip" aria-hidden="true">
                      <ArrowRight size={13} />
                    </span>
                  </button>
                  <a href="mailto:koushal@frame-labs.in" className="hk-btn hk-btn--ghost-dark">
                    <span>koushal@frame-labs.in</span>
                    <ArrowUpRight size={14} />
                  </a>
                  {studio.socials?.map((soc) => (
                    <a
                      key={soc.label + soc.href}
                      href={soc.href}
                      target="_blank"
                      rel="noreferrer"
                      className="hk-btn hk-btn--ghost-dark"
                    >
                      <span>{soc.label}</span>
                      <ArrowUpRight size={14} />
                    </a>
                  ))}
                </div>
              </div>

              <div className="form-card">
                {submitted ? (
                  <div style={{ padding: '16px 0' }}>
                    <p className="eyebrow">[ BRIEF RECEIVED ]</p>
                    <h3 className="display" style={{ fontSize: 28, margin: '0 0 10px' }}>
                      Message sent.
                    </h3>
                    <p style={{ color: 'var(--ink-light-secondary)', margin: '0 0 20px' }}>
                      Thanks{contact.name ? `, ${contact.name.split(' ')[0]}` : ''}.
                      We’ll reply to <strong>{contact.email}</strong> shortly.
                    </p>
                    <button
                      type="button"
                      className="hk-btn hk-btn--ghost-dark"
                      onClick={() => {
                        setContact({ name: '', email: '', need: 'Meta VSL', message: '', trap: '' });
                        setSubmitted(false);
                      }}
                    >
                      Send another
                    </button>
                  </div>
                ) : (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!contact.trap) {
                        try {
                          await submitLeadRequest({ ...contact, kind: 'message' });
                        } catch (err) {
                          console.warn('Could not submit message to Firestore:', err);
                        }
                      }
                      setSubmitted(true);
                    }}
                  >
                    <p className="eyebrow" style={{ marginBottom: 14 }}>
                      [ PROJECT BRIEF ]
                    </p>
                    <div className="form-row">
                      <label className="field">
                        <span>Your name</span>
                        <input
                          required
                          placeholder="Jane Doe"
                          value={contact.name}
                          onChange={update('name')}
                        />
                      </label>
                      <label className="field">
                        <span>Email</span>
                        <input
                          required
                          type="email"
                          placeholder="jane@brand.com"
                          value={contact.email}
                          onChange={update('email')}
                        />
                      </label>
                    </div>
                    <fieldset className="field">
                      <legend>What do you need?</legend>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {NEED_OPTIONS.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            className={`chip ${contact.need === opt ? 'is-active' : ''}`}
                            onClick={() => setContact((p) => ({ ...p, need: opt }))}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </fieldset>
                    <label className="field">
                      <span>About the project</span>
                      <textarea
                        required
                        rows={3}
                        placeholder="Brand, product link, goal, timeline — whatever you know so far."
                        value={contact.message}
                        onChange={update('message')}
                      />
                    </label>
                    <label className="hp" aria-hidden="true">
                      Leave empty
                      <input tabIndex={-1} value={contact.trap} onChange={update('trap')} />
                    </label>
                    <button type="submit" className="hk-btn hk-btn--primary" style={{ width: '100%' }}>
                      Send brief
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="hk-footer">
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, fontSize: 13 }}>
            <span>© {new Date().getFullYear()} {studio.name} · {studio.location}</span>
            <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap' }}>
              <a href="#work">Work</a>
              <a href="#hook-lab">Hook Lab</a>
              <a href="#services">Services</a>
              <a href="#process">Process</a>
              <a href="#faq">FAQ</a>
              <a href="#top" style={{ color: 'var(--violet-soft)' }}>Back to top ↑</a>
            </div>
          </div>
          <p className="hk-footer__wordmark metallic">{studio.name.toUpperCase()}</p>
        </div>
      </footer>
    </>
  );
}
