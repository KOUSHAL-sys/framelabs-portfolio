import { useState } from 'react';
import { ArrowRight } from 'lucide-react';

const CHAT_STEPS = [
  {
    step: '01 Brief',
    tag: 'STEP 01 / 06 · BRIEF',
    who: 'Brand × Frame Labs',
    messages: [
      { from: 'client', text: 'We need a high-converting Meta VSL + 3 scroll-stopping hooks for our new launch.' },
      { from: 'lab', text: 'Got it. Send your product page & best customer reviews — we’ll map 3 hook angles today.' },
    ],
  },
  {
    step: '02 Hook Angles',
    tag: 'STEP 02 / 06 · HOOKS',
    who: '3 Hook Concepts',
    messages: [
      { from: 'lab', text: 'Attached: FrameLabs_Hooks_v1.pdf — Problem Callout, Curiosity Open, and Direct Offer.' },
      { from: 'client', text: 'Angle 1 & 2 hit hard. Let’s produce all three hooks for testing.' },
    ],
  },
  {
    step: '03 AI Generation',
    tag: 'STEP 03 / 06 · PRODUCTION',
    who: 'Visuals & Voice',
    messages: [
      { from: 'lab', text: 'Generating photoreal B-roll, macro product shots, and AI UGC pacing in 4K.' },
      { from: 'lab', text: 'First visual pass is ready — moving into Premiere & After Effects.' },
    ],
  },
  {
    step: '04 VSL Edit & Sound',
    tag: 'STEP 04 / 06 · EDIT',
    who: 'Cut & Sound Mix',
    messages: [
      { from: 'lab', text: 'Uploaded 0:45 & 2:10 VSL cuts with dynamic captions, SFX hits, and colour grade.' },
      { from: 'client', text: 'Pacing on the first 3 seconds is insane. Approved!' },
    ],
  },
  {
    step: '05 Test Variants',
    tag: 'STEP 05 / 06 · TEST',
    who: 'Hook A / B / C',
    messages: [
      { from: 'lab', text: 'All 3 hook variants exported in 9:16, 4:5, and 16:9 for Meta Ads Manager.' },
      { from: 'client', text: 'Hook A is already pulling 44% thumb-stop and winning our ad set.' },
    ],
  },
  {
    step: '06 Scale Winners',
    tag: 'STEP 06 / 06 · SCALE',
    who: 'Next Batch',
    messages: [
      { from: 'lab', text: 'Taking the winning Hook A structure and spinning 4 fresh iterations for next week.' },
      { from: 'client', text: 'Let’s lock in next month’s batch 🔥🔥🔥' },
    ],
  },
];

export default function ServicesAndProcess({ services, onOpenDemo }) {
  const [activeSvc, setActiveSvc] = useState(0);
  const [activeStep, setActiveStep] = useState(0);

  const svc = services[activeSvc] || services[0];
  const chat = CHAT_STEPS[activeStep] || CHAT_STEPS[0];

  return (
    <>
      {/* Interactive Services Showcase */}
      <section className="sec sec--light" id="services">
        <div className="container">
          <div className="sec-head">
            <div>
              <p className="eyebrow eyebrow--dark">[ WHAT WE MAKE ]</p>
              <h2 className="sec-title display">
                Everything your ads need.{' '}
                <span className="text-violet">One lab.</span>
              </h2>
            </div>
            <button
              type="button"
              className="hk-btn hk-btn--primary"
              onClick={() => onOpenDemo('')}
            >
              <span>Book a call</span>
              <span className="hk-btn__chip" aria-hidden="true">
                <ArrowRight size={13} />
              </span>
            </button>
          </div>

          <div className="hk-services-grid">
            <div className="hk-svc-list">
              {services.map((item, idx) => (
                <button
                  key={item.title}
                  type="button"
                  className={`hk-svc-item ${activeSvc === idx ? 'is-active' : ''}`}
                  onClick={() => setActiveSvc(idx)}
                >
                  <span className="hk-svc-item__left">
                    <span className="hk-svc-num">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="hk-svc-title">{item.title}</span>
                  </span>
                  <span className="mono" style={{ fontSize: 12, color: 'var(--violet)' }}>
                    {activeSvc === idx ? 'ACTIVE' : '→'}
                  </span>
                </button>
              ))}
            </div>

            {svc && (
              <div className="hk-svc-card">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 18,
                  }}
                >
                  <span className="mono" style={{ fontSize: 12, color: 'var(--violet-soft)' }}>
                    {String(activeSvc + 1).padStart(2, '0')} /{' '}
                    {String(services.length).padStart(2, '0')}
                  </span>
                  <span className="hk-pill-mini hk-pill-mini--green">AD-READY</span>
                </div>

                <h3 className="display" style={{ fontSize: 28, margin: '0 0 12px' }}>
                  {svc.title}
                </h3>
                <p style={{ margin: 0, color: 'var(--ink-light-secondary)', fontSize: 15.5 }}>
                  {svc.text}
                </p>

                {svc.points?.length > 0 && (
                  <ul className="tag-list">
                    {svc.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                )}

                <div style={{ marginTop: 24, paddingTop: 18, borderTop: '1px solid var(--border-dark)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                  <span className="mono" style={{ fontSize: 12, color: 'var(--ink-light-muted)' }}>
                    16:9 · 9:16 · 4:5 · SOUND MIXED
                  </span>
                  <button
                    type="button"
                    className="hk-btn hk-btn--primary hk-btn--sm"
                    onClick={() => onOpenDemo(svc.title)}
                  >
                    Request {svc.title}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Interactive Chat Process */}
      <section className="sec sec--void" id="process">
        <div className="container">
          <div className="sec-head">
            <div>
              <p className="eyebrow">[ HOW IT WORKS ]</p>
              <h2 className="sec-title display">
                Six steps to a <span className="text-violet">winning ad.</span>
              </h2>
            </div>
            <p className="sec-lead">
              No bloated decks, no endless calls. Click any stage to see how a
              campaign moves from brief to scale.
            </p>
          </div>

          <div className="hk-chat-grid">
            <div>
              {CHAT_STEPS.map((s, idx) => (
                <button
                  key={s.step}
                  type="button"
                  className={`hk-step-pill ${activeStep === idx ? 'is-active' : ''}`}
                  onClick={() => setActiveStep(idx)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ fontFamily: 'var(--font-display)', fontSize: 15 }}>
                      {s.step}
                    </strong>
                    <span className="mono" style={{ fontSize: 11, color: 'var(--violet-soft)' }}>
                      {activeStep === idx ? 'VIEWING' : 'CLICK'}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            <div className="hk-chat-box">
              <div className="hk-chat-head">
                <span>{chat.who} · Active now</span>
                <span className="hk-pill-mini" style={{ background: 'var(--violet)', borderColor: 'var(--violet)' }}>
                  {chat.tag}
                </span>
              </div>
              <div className="hk-chat-body">
                {chat.messages.map((m, i) => (
                  <div
                    key={i}
                    className={`hk-msg ${m.from === 'client' ? 'hk-msg--client' : 'hk-msg--lab'}`}
                  >
                    {m.text}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
