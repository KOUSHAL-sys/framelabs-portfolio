import { useEffect, useRef, useState } from 'react';
import { Play, Volume2, VolumeX } from 'lucide-react';

const PILLARS = [
  { num: '#01', label: 'AI Video Ads' },
  { num: '#02', label: 'Campaign Posters' },
  { num: '#03', label: 'Reels & Shorts' },
  { num: '#04', label: 'Creative Direction' },
];

export default function Hero({ studio, featuredWork, onOpenDemo, onWatchFeatured }) {
  const [muted, setMuted] = useState(true);
  const [revealed, setRevealed] = useState(false);
  const wrapRef = useRef(null);
  const stickyRef = useRef(null);
  const previewVideo = studio.showreel || featuredWork?.video || '';

  useEffect(() => {
    let raf = 0;
    const updateProgress = () => {
      raf = 0;
      const wrap = wrapRef.current;
      const sticky = stickyRef.current;
      if (!wrap || !sticky) return;
      const rect = wrap.getBoundingClientRect();
      const scrollable = Math.max(1, wrap.offsetHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, -rect.top / scrollable));
      sticky.style.setProperty('--p', p.toFixed(4));
      setRevealed(p > 0.65);
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section className="hero-scroll-wrap" id="top" ref={wrapRef}>
      <div className="hero-sticky" ref={stickyRef}>
        {previewVideo ? (
          <video
            className="hero-bg-video"
            src={previewVideo}
            autoPlay
            loop
            muted={muted}
            playsInline
            preload="metadata"
          />
        ) : null}

        <div className="hero-gradient" aria-hidden="true" />

        <div
          className={`container hero-content ${revealed ? 'is-revealed' : ''}`}
        >
          <div className="hero-main">
            <div>
              <div className="status-pill">
                <span className="status-pill__dot" aria-hidden="true" />
                <span>
                  {studio.available ? 'Open for projects' : 'Currently booked'} ·{' '}
                  {studio.location}
                </span>
              </div>

              <h1 className="hero__title display">
                Ads crafted to{' '}
                <span className="serif-italic">stop the scroll</span>.
              </h1>
            </div>

            <div className="hero__side">
              <p className="hero__subhead">
                Great ads should feel unmistakable.
              </p>
              <p className="hero__lead">
                <strong>{studio.name}</strong> is an independent creative studio
                producing {studio.tagline.toLowerCase()} for brands that refuse
                to blend in.
              </p>
              <div className="hero__actions">
                <button
                  type="button"
                  className="btn btn--orange"
                  onClick={() => onWatchFeatured?.()}
                >
                  <Play size={15} fill="currentColor" />
                  <span>Watch featured work</span>
                </button>
                <a className="btn btn--outline-light" href="#work">
                  <span>Browse all work ↓</span>
                </a>
              </div>
            </div>
          </div>

          <div className="hero__pillars">
            {PILLARS.map((item) => (
              <div key={item.num}>
                <span className="pillar-num">{item.num}</span>
                <span className="pillar-label">{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="hero-reel-hud">
          <div className="container hero-reel-hud__inner">
            <span className="hero-reel__badge">
              {revealed ? 'LAB REEL · FULL VIEW' : 'SCROLL TO REVEAL REEL ↓'}
            </span>
            {previewVideo && (
              <button
                type="button"
                className="hero-reel__mute"
                onClick={() => setMuted((m) => !m)}
                aria-label={muted ? 'Unmute background reel' : 'Mute background reel'}
              >
                {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
                <span>{muted ? 'Muted' : 'Sound on'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
