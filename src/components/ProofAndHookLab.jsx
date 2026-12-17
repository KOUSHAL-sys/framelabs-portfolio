import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';

const BRAND_PILLS = [
  { name: 'ESO Repair', stat: 'Meta VSLs' },
  { name: 'Saunastack', stat: 'DTC Video' },
  { name: 'CraftHub', stat: 'Paid Social' },
  { name: 'Poppi', stat: 'Spec Campaign' },
  { name: 'Weleda', stat: 'Key Visual' },
  { name: 'The Ordinary', stat: 'Beauty Ad' },
  { name: 'LANEIGE', stat: 'AI UGC' },
  { name: 'Paw Labs', stat: 'VSL Creative' },
  { name: 'YSL Beauty', stat: 'Brand Film' },
];

const HOOK_VARIANTS = [
  {
    id: 'A',
    label: 'Hook A · Problem Callout',
    quote: '“Stop wasting ad spend on generic visuals like this”',
    rate: 44,
    winner: true,
  },
  {
    id: 'B',
    label: 'Hook B · Curiosity Open',
    quote: '“We tested 12 AI hooks so your media buyer doesn’t have to”',
    rate: 29,
    winner: false,
  },
  {
    id: 'C',
    label: 'Hook C · Direct Offer',
    quote: '“How one 3-second hook lifted thumb-stop rate across Meta”',
    rate: 37,
    winner: false,
  },
];

export default function ProofAndHookLab() {
  const [ms, setMs] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setMs((prev) => (prev + 40 >= 3000 ? 0 : prev + 40));
    }, 40);
    return () => clearInterval(id);
  }, []);

  const secs = Math.floor(ms / 1000);
  const centi = String(Math.floor((ms % 1000) / 10)).padStart(2, '0');

  return (
    <>
      {/* Social Proof Marquee & KPI Strip */}
      <section className="sec sec--light">
        <div className="container">
          <div className="sec-head">
            <div>
              <p className="eyebrow eyebrow--dark">[ BUILT FOR PERFORMANCE ]</p>
              <h2 className="sec-title display">
                Creatives that <span className="text-violet">stopped the scroll.</span>
              </h2>
            </div>
            <p className="sec-lead">
              From fast-growing DTC brands to service businesses scaling paid
              social on Meta, Reels, and Shorts.
            </p>
          </div>

          <div className="hk-marquee" aria-hidden="true">
            <div className="hk-marquee__track">
              {[...BRAND_PILLS, ...BRAND_PILLS].map((b, i) => (
                <div key={`${b.name}-${i}`} className="hk-brand-pill">
                  <strong>{b.name}</strong>
                  <span>{b.stat}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="hk-kpi-strip">
            <div className="hk-kpi-box">
              <span className="hk-kpi-box__tag">01 / HOOK WINDOW</span>
              <strong>3 sec</strong>
              <span>Engineered to stop thumbs on Meta, Reels &amp; Shorts</span>
            </div>
            <div className="hk-kpi-box hk-kpi-box--accent">
              <span className="hk-kpi-box__tag">02 / MULTI-FORMAT</span>
              <strong>All Ratios</strong>
              <span>Delivered in 16:9, 9:16 &amp; 4:5 — ready for every placement</span>
            </div>
            <div className="hk-kpi-box">
              <span className="hk-kpi-box__tag hk-kpi-box__tag--green">03 / MASTER QUALITY</span>
              <strong>4K · 24 FPS</strong>
              <span>AI generation + Premiere &amp; After Effects post-production</span>
            </div>
          </div>
        </div>
      </section>

      {/* The Hook Lab */}
      <section className="sec sec--void" id="hook-lab">
        <div className="container hk-lab-grid">
          <div>
            <p className="eyebrow">[ THE HOOK LAB ]</p>
            <h2 className="sec-title display">
              You have <span className="text-violet">three seconds.</span>
            </h2>
            <p className="sec-lead" style={{ marginTop: 16 }}>
              That’s how long a buyer waits before scrolling past your ad. So we
              never ship a single cut — we build one core concept with three
              distinct hooks so you can test and scale the winner.
            </p>

            <div className="hk-stopwatch">
              <div>
                <div className="mono" style={{ fontSize: 10, color: 'var(--ink-light-muted)' }}>
                  HOOK WINDOW
                </div>
                <div className="hk-stopwatch__digits metallic">
                  0:0{secs}.{centi}
                </div>
              </div>
              <span className="hk-pill-mini hk-pill-mini--green">LIVE WINDOW</span>
            </div>

            <div>
              <a href="#testing" className="hk-btn hk-btn--primary">
                <span>See how we test</span>
                <span className="hk-btn__chip" aria-hidden="true">
                  <ArrowRight size={13} />
                </span>
              </a>
            </div>
          </div>

          <div className="hk-hooks-row">
            {HOOK_VARIANTS.map((h) => (
              <article
                key={h.id}
                className={`hk-hook-card ${h.winner ? 'is-winner' : ''}`}
              >
                <div className="hk-hook-card__head">
                  <span>{h.label}</span>
                  {h.winner && (
                    <span className="hk-pill-mini hk-pill-mini--green">Winner</span>
                  )}
                </div>
                <div className="hk-hook-card__quote">{h.quote}</div>
                <div className="hk-meter">
                  <i style={{ width: `${h.rate * 2}%` }} />
                </div>
                <div className="mono" style={{ fontSize: 11, color: 'var(--ink-light-muted)' }}>
                  {h.rate}% thumb-stop
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
