import { useEffect, useState } from 'react';
import { ArrowUpRight, CheckCircle2, X } from 'lucide-react';
import { submitLeadRequest } from '../lib/contentService.js';

const NEED_OPTIONS = ['Video ad', 'Poster', 'Both', 'Not sure yet'];

export function DemoRequestModal({ reference, onClose }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    brand: '',
    link: '',
    need: 'Video ad',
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
              style={{ color: 'var(--sage)', margin: '0 auto 14px' }}
            />
            <h3 className="display" id="demo-modal-title" style={{ fontSize: '1.9rem', margin: '0 0 8px' }}>
              Got it, <span className="serif-italic">thank you.</span>
            </h3>
            <p style={{ color: 'var(--ink-dark-muted)', margin: '0 0 20px' }}>
              We’ve captured your demo request for <strong>{form.brand || 'your brand'}</strong> and will follow up at{' '}
              <strong>{form.email || 'your email'}</strong>.
            </p>
            <button type="button" className="btn btn--dark" onClick={onClose}>
              Done
            </button>
          </div>
        ) : (
          <>
            <p className="eyebrow eyebrow--dark" style={{ marginBottom: 8 }}>
              <span className="eyebrow__tag">Demo</span>{' '}
              {reference ? `Like “${reference}”` : 'See it for your brand'}
            </p>
            <h3 className="display" id="demo-modal-title" style={{ fontSize: '2rem', margin: '0 0 8px' }}>
              Request a <span className="serif-italic">demo</span>
            </h3>
            <p style={{ color: 'var(--ink-dark-muted)', margin: '0 0 20px', fontSize: '0.94rem' }}>
              Tell us about your brand and what you’d like to see.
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
                <legend>Demo of</legend>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {NEED_OPTIONS.slice(0, 3).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      className={`chip chip--light ${form.need === opt ? 'is-active' : ''}`}
                      onClick={() => setForm((p) => ({ ...p, need: opt }))}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </fieldset>

              <label className="field">
                <span>Anything we should know?</span>
                <textarea
                  rows={3}
                  value={form.message}
                  onChange={update('message')}
                />
              </label>

              <label className="hp" aria-hidden="true">
                Leave empty
                <input tabIndex={-1} value={form.trap} onChange={update('trap')} />
              </label>

              <button type="submit" className="btn btn--dark" style={{ width: '100%' }}>
                Request demo
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export default function AboutAndContact({ studio, about, onOpenDemo }) {
  const [contact, setContact] = useState({
    name: '',
    email: '',
    need: 'Video ad',
    message: '',
    trap: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const update = (key) => (e) =>
    setContact((prev) => ({ ...prev, [key]: e.target.value }));

  return (
    <>
      <section className="section section--dark" id="about">
        <div className="container about-grid">
          <div>
            <p className="eyebrow">
              <span className="eyebrow__tag">04</span> The Founder
            </p>
            <h2 className="section-title display" style={{ marginBottom: 20 }}>
              One studio. <span className="serif-italic">Zero</span> fluff.
            </h2>
            <p className="about-intro">{about.intro}</p>
          </div>

          <div
            className={`team-grid ${about.team.length === 1 ? 'team-grid--single' : ''}`}
          >
            {about.team.map((member) => (
              <article key={member.name} className="member-card">
                <div className="member-card__photo">
                  {member.photo ? (
                    <img src={member.photo} alt={member.name} loading="lazy" />
                  ) : null}
                </div>
                <div className="member-card__body">
                  <p className="member-card__role">{member.role}</p>
                  <h3 className="member-card__name">{member.name}</h3>
                  <p className="member-card__bio">{member.bio}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--paper" id="contact">
        <div className="container contact-grid">
          <div>
            <p className="eyebrow eyebrow--dark">
              <span className="eyebrow__tag">05</span> Contact
            </p>
            <h2 className="section-title display" style={{ marginBottom: 16 }}>
              Got a brand? Let’s make it{' '}
              <span className="serif-italic">loud.</span>
            </h2>
            <p className="section-lead" style={{ marginBottom: 24 }}>
              Tell us what you’re launching. We usually reply within a day with
              ideas, a timeline, and a quote.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 24 }}>
              <button
                type="button"
                className="btn btn--dark"
                onClick={() => onOpenDemo('')}
              >
                Request a demo
              </button>
              {studio.socials?.map((soc) => (
                <a
                  key={soc.label + soc.href}
                  href={soc.href}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn--outline-dark"
                >
                  <span>{soc.label}</span>
                  <ArrowUpRight size={15} />
                </a>
              ))}
            </div>
          </div>

          <div className="form-card">
            {submitted ? (
              <div style={{ padding: '16px 0' }}>
                <p className="eyebrow eyebrow--dark">Project brief — received</p>
                <h3 className="display" style={{ fontSize: '1.9rem', margin: '0 0 10px' }}>
                  Message <span className="serif-italic">sent.</span>
                </h3>
                <p style={{ color: 'var(--ink-dark-muted)', margin: '0 0 20px' }}>
                  Thanks{contact.name ? `, ${contact.name.split(' ')[0]}` : ''}.
                  We’ll reply to <strong>{contact.email}</strong> shortly.
                </p>
                <button
                  type="button"
                  className="btn btn--outline-dark"
                  onClick={() => {
                    setContact({
                      name: '',
                      email: '',
                      need: 'Video ad',
                      message: '',
                      trap: '',
                    });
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
                <p className="eyebrow eyebrow--dark" style={{ marginBottom: 16 }}>
                  Project Brief — Form 01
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
                        className={`chip chip--light ${contact.need === opt ? 'is-active' : ''}`}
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
                    rows={4}
                    placeholder="Brand, goal, deadline, budget — whatever you know so far."
                    value={contact.message}
                    onChange={update('message')}
                  />
                </label>

                <label className="hp" aria-hidden="true">
                  Leave empty
                  <input tabIndex={-1} value={contact.trap} onChange={update('trap')} />
                </label>

                <button type="submit" className="btn btn--dark" style={{ width: '100%' }}>
                  Send message
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="container footer__inner">
          <span>
            © {new Date().getFullYear()} {studio.name}
          </span>
          <span>{studio.tagline}</span>
          <span>{studio.location}</span>
          <a href="#top" style={{ color: 'var(--orange-bright)' }}>
            Back to top ↑
          </a>
        </div>
      </footer>
    </>
  );
}
