import { useEffect, useRef } from 'react';

const pad2 = (n) => String(n).padStart(2, '0');

export default function ShowreelSection({ showreelUrl, fallbackVideo }) {
  const tcRef = useRef(null);
  const src = showreelUrl || fallbackVideo || '';

  useEffect(() => {
    const start = performance.now();
    const id = setInterval(() => {
      if (!tcRef.current) return;
      const elapsed = (performance.now() - start) / 1000;
      const frames = Math.floor((elapsed % 1) * 24);
      const secs = Math.floor(elapsed) % 60;
      const mins = Math.floor(elapsed / 60) % 60;
      tcRef.current.textContent = `00:${pad2(mins)}:${pad2(secs)}:${pad2(frames)}`;
    }, 1000 / 12);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="section section--dark" id="showreel" aria-label="Showreel">
      <div className="container">
        <div className="section-header" style={{ marginBottom: 28 }}>
          <div>
            <p className="eyebrow">
              <span className="eyebrow__tag">Showreel</span> Lab Reel — Selected Frames
            </p>
            <h2 className="section-title display">
              In motion, <span className="serif-italic">at 24 fps</span>
            </h2>
          </div>
          <p className="section-lead">
            A continuous cut of our commercial experiments, product films, and
            AI-directed motion studies.
          </p>
        </div>

        <div className="reel-stage">
          {src ? (
            <video src={src} autoPlay loop muted playsInline preload="metadata" />
          ) : null}
          <div className="reel-hud" aria-hidden="true">
            <div className="reel-hud__row">
              <span>
                <i className="rec-dot" />
                REC
              </span>
              <span ref={tcRef}>00:00:00:00</span>
            </div>
            <div className="reel-hud__row">
              <span>FRAME LABS — MASTER CUT</span>
              <span>24 FPS · 4K</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
