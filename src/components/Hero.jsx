import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Play } from 'lucide-react';
import { getItemPoster, getPreviewVideoUrl } from '../lib/media.js';

const TUNNEL_OFFSETS = [
  { tx: '-380px', ty: '-220px', rot: '-8deg', left: '16%', top: '20%', delay: '0s' },
  { tx: '380px', ty: '-210px', rot: '7deg', left: '72%', top: '18%', delay: '-3s' },
  { tx: '-420px', ty: '180px', rot: '6deg', left: '12%', top: '58%', delay: '-6s' },
  { tx: '410px', ty: '190px', rot: '-7deg', left: '76%', top: '56%', delay: '-9s' },
  { tx: '-240px', ty: '-280px', rot: '-4deg', left: '34%', top: '12%', delay: '-4.5s' },
  { tx: '260px', ty: '240px', rot: '5deg', left: '62%', top: '64%', delay: '-11s' },
];

export default function Hero({ studio, works = [], onOpenDemo, onWatchWork }) {
  const reelItems = useMemo(() => {
    const featured = works.filter((w) => w.featured);
    const pool = featured.length > 0 ? featured : works;
    return pool.slice(0, 6);
  }, [works]);

  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    if (reelItems.length <= 1) return;
    const id = setInterval(() => {
      setActiveIdx((i) => (i + 1) % reelItems.length);
    }, 5500);
    return () => clearInterval(id);
  }, [reelItems.length]);

  const current = reelItems[activeIdx] || works[0];
  const nextItem = reelItems[(activeIdx + 1) % Math.max(reelItems.length, 1)];
  const isVsl = current && /vsl/i.test(`${current.title} ${current.client} ${current.desc}`);

  const currentPoster = getItemPoster(current, 540);
  const currentPreview = getPreviewVideoUrl(current?.video, 420);
  const nextPreview = nextItem?.type === 'video' ? getPreviewVideoUrl(nextItem.video, 420) : '';

  return (
    <section className="hk-hero" id="top">
      {/* 3D Perspective Tunnel using lightweight Cloudinary .jpg thumbnails */}
      <div className="hk-tunnel" aria-hidden="true">
        {TUNNEL_OFFSETS.map((pos, idx) => {
          const item = reelItems[idx % Math.max(reelItems.length, 1)];
          const thumb = getItemPoster(item, 360);
          if (!item || !thumb) return null;
          return (
            <div
              key={`${item.id}-${idx}`}
              className="hk-tunnel__card"
              style={{
                left: pos.left,
                top: pos.top,
                '--tx': pos.tx,
                '--ty': pos.ty,
                '--rot': pos.rot,
                animationDelay: pos.delay,
              }}
            >
              <img src={thumb} alt="" loading="eager" />
            </div>
          );
        })}
      </div>

      {/* Balanced 2-Column Hero: Left = FRAME LABS + Phone | Right = Headline + Copy + CTAs */}
      <div className="container hk-hero__layout">
        <div className="hk-hero__stage">
          <div className="hk-hero__wordmark" aria-hidden="true">
            <span className="metallic">FRAME</span>
            <span className="metallic">LABS</span>
          </div>

          {current && (
            <div
              className="hk-phone"
              role="button"
              tabIndex={0}
              aria-label={`Watch ${current.title} with sound`}
              onClick={() => onWatchWork?.(current)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onWatchWork?.(current);
                }
              }}
            >
              <div className="hk-phone__screen">
                {current.type === 'video' && currentPreview ? (
                  <video
                    key={current.id}
                    src={currentPreview}
                    poster={currentPoster || undefined}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="auto"
                  />
                ) : currentPoster ? (
                  <img src={currentPoster} alt={current.title} />
                ) : null}

                {/* Warm next 6s preview clip in background so slide transitions are instant */}
                {nextPreview && nextPreview !== currentPreview && (
                  <video
                    key={`preload-${nextItem.id}`}
                    src={nextPreview}
                    muted
                    playsInline
                    preload="auto"
                    aria-hidden="true"
                    style={{ position: 'absolute', width: 1, height: 1, opacity: 0, pointerEvents: 'none' }}
                  />
                )}

                <div className="hk-phone__hud">
                  <div className="hk-phone__top">
                    <span className="hk-pill-mini">
                      {isVsl ? 'META VSL' : current.type === 'video' ? 'AI VIDEO AD' : 'POSTER'}
                    </span>
                    <span className="hk-pill-mini hk-pill-mini--green">
                      {current.duration || current.year || '2026'}
                    </span>
                  </div>

                  <div>
                    <p className="hk-phone__kara">“{current.title}”</p>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: 11,
                        fontFamily: 'var(--font-mono)',
                        marginBottom: 8,
                        color: 'var(--violet-soft)',
                      }}
                    >
                      <span>0{activeIdx + 1} / 0{reelItems.length}</span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        <Play size={10} fill="currentColor" /> Tap w/ sound
                      </span>
                    </div>
                    <div className="hk-phone__bars">
                      {reelItems.map((it, idx) => (
                        <div
                          key={it.id}
                          className={`hk-phone__bar ${
                            idx < activeIdx ? 'is-done' : idx === activeIdx ? 'is-active' : ''
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="hk-hero__copy">
          <p className="eyebrow">[ AI VIDEO ADS · META VSLS · POSTERS ]</p>
          <h1 className="hk-hero__h1 display">
            We drive <span className="text-green">sales</span> with ads &amp; VSLs{' '}
            <span className="text-violet">built to stop thumbs.</span>
          </h1>

          <p className="hk-hero__lead">
            {studio.name} helps brands turn attention into clients and consistent
            sales. We write the hooks, generate and edit high-converting AI
            video ads &amp; Meta VSLs, and ship winning variants every week.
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
            <a className="hk-btn hk-btn--ghost-dark" href="#work">
              <Play size={14} fill="currentColor" />
              <span>See the ads</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
