import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Play, X } from 'lucide-react';

const FILTERS = [
  { key: 'all', label: 'All work' },
  { key: 'video', label: 'Video ads' },
  { key: 'poster', label: 'Posters' },
];

function optimizeCloudinaryVideo(url, preview = false) {
  if (!url || !url.includes('res.cloudinary.com') || !url.includes('/video/upload/')) {
    return url;
  }
  if (url.includes('/video/upload/q_auto') || url.includes('/video/upload/f_auto')) {
    return url;
  }
  const transform = preview ? 'f_auto,q_auto:eco,w_720' : 'f_auto,q_auto';
  return url.replace('/video/upload/', `/video/upload/${transform}/`);
}

function optimizeCloudinaryImage(url, width) {
  if (!url || !url.includes('res.cloudinary.com') || !url.includes('/image/upload/')) {
    return url;
  }
  if (width && !url.includes('w_')) {
    return url.replace('/image/upload/f_auto,q_auto/', `/image/upload/f_auto,q_auto,w_${width}/`);
  }
  return url;
}

function WorkCard({ item, index, lightboxOpen, onOpen }) {
  const cardRef = useRef(null);
  const videoRef = useRef(null);
  const [inView, setInView] = useState(false);

  const previewVideo = useMemo(
    () => optimizeCloudinaryVideo(item.video, true),
    [item.video]
  );
  const gridImage = useMemo(
    () => optimizeCloudinaryImage(item.image, 720),
    [item.image]
  );

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting;
        setInView(visible);
        const vid = videoRef.current;
        if (!vid) return;
        if (visible && !lightboxOpen) {
          vid.play().catch(() => {});
        } else {
          vid.pause();
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [lightboxOpen]);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (lightboxOpen) {
      vid.pause();
    } else if (inView) {
      vid.play().catch(() => {});
    }
  }, [lightboxOpen, inView]);

  return (
    <button
      ref={cardRef}
      type="button"
      className={`work-card ${inView ? 'is-in-view' : ''}`}
      style={{ transitionDelay: `${(index % 3) * 70}ms` }}
      onClick={() => onOpen(item.id)}
    >
      <div className="work-card__media">
        {item.type === 'video' && previewVideo ? (
          <video
            ref={videoRef}
            src={previewVideo}
            poster={gridImage || undefined}
            muted
            loop
            playsInline
            preload="metadata"
          />
        ) : gridImage ? (
          <img
            src={gridImage}
            alt={`${item.title} — ${item.client}`}
            loading="lazy"
          />
        ) : null}

        <span className="work-card__badge">
          {item.type === 'video' ? (
            <>
              <Play size={11} fill="currentColor" />
              {/vsl/i.test(`${item.title} ${item.client} ${item.desc}`)
                ? `META VSL · ${item.duration || 'Video'}`
                : item.duration || 'Video'}
            </>
          ) : (
            'Poster'
          )}
        </span>

        {item.type === 'video' && (
          <span className="work-card__play" aria-hidden="true">
            <Play size={18} fill="currentColor" />
            <span>Play</span>
            <span className="work-card__play-sub">w/ sound</span>
          </span>
        )}
      </div>

      <div className="work-card__body">
        <div className="work-card__meta">
          <span>{String(index + 1).padStart(2, '0')}</span>
          <span>{item.year || '2026'}</span>
        </div>
        <div className="work-card__title">{item.title}</div>
        <div className="work-card__client">{item.client}</div>
      </div>
    </button>
  );
}

function WorkLightbox({ item, onClose, onPrev, onNext, onRequestSimilar }) {
  useEffect(() => {
    document.body.classList.add('no-scroll');
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.classList.remove('no-scroll');
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose, onPrev, onNext]);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="lightbox">
        <button
          type="button"
          className="lightbox__close"
          onClick={onClose}
          aria-label="Close lightbox"
        >
          <X size={18} />
        </button>

        <div className="lightbox__media">
          {item.video ? (
            <video
              key={item.id}
              src={optimizeCloudinaryVideo(item.video, false)}
              poster={optimizeCloudinaryImage(item.image, 1080) || undefined}
              controls
              autoPlay
              playsInline
              preload="auto"
            />
          ) : (
            <img
              src={optimizeCloudinaryImage(item.image, 1200)}
              alt={`${item.title} — ${item.client}`}
            />
          )}
        </div>

        <div className="lightbox__info">
          <p className="eyebrow" style={{ marginBottom: 4 }}>
            <span className="eyebrow__tag">
              {item.type === 'video' ? `Video · ${item.duration || 'Ad'}` : 'Poster'}
            </span>
            <span>{item.year}</span>
          </p>

          <h3 className="display" style={{ fontSize: '1.8rem', margin: 0 }}>
            {item.title}
          </h3>
          <p style={{ margin: 0, color: 'var(--ink-light-muted)', fontSize: '0.9rem' }}>
            {item.client}
          </p>
          <p style={{ margin: 0, color: 'rgba(255,255,255,0.82)', fontSize: '0.94rem' }}>
            {item.desc}
          </p>

          {item.tags?.length > 0 && (
            <ul className="tag-list tag-list--light">
              {item.tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          )}

          <div
            style={{
              marginTop: 'auto',
              paddingTop: 18,
              display: 'flex',
              flexWrap: 'wrap',
              gap: 10,
            }}
          >
            <button
              type="button"
              className="hk-btn hk-btn--ghost-dark hk-btn--sm"
              onClick={onPrev}
            >
              <ChevronLeft size={16} /> Prev
            </button>
            <button
              type="button"
              className="hk-btn hk-btn--ghost-dark hk-btn--sm"
              onClick={onNext}
            >
              Next <ChevronRight size={16} />
            </button>
            <button
              type="button"
              className="hk-btn hk-btn--primary hk-btn--sm"
              onClick={() => {
                onClose();
                onRequestSimilar(item.title);
              }}
            >
              Want one like this?
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function WorkGallery({
  works,
  onRequestSimilar,
  onSelectProject,
  activeId,
  setActiveId,
}) {
  const [filter, setFilter] = useState('all');
  const [showAll, setShowAll] = useState(false);

  const featuredWorks = useMemo(() => {
    const starred = works.filter((w) => w.featured);
    return starred.length > 0 ? starred.slice(0, 6) : works.slice(0, 6);
  }, [works]);

  const visibleWorks = useMemo(() => {
    if (filter !== 'all') return works.filter((w) => w.type === filter);
    return showAll ? works : featuredWorks;
  }, [filter, works, showAll, featuredWorks]);

  const lightboxPool = useMemo(() => {
    if (visibleWorks.some((w) => w.id === activeId)) return visibleWorks;
    return works;
  }, [visibleWorks, works, activeId]);

  const handleOpenProject = (id) => {
    setActiveId(id);
    const found = works.find((w) => w.id === id);
    if (found) onSelectProject?.(found);
  };

  const activeIndex = lightboxPool.findIndex((w) => w.id === activeId);
  const stepItem = (dir) => {
    if (activeIndex < 0) return;
    const next = (activeIndex + dir + lightboxPool.length) % lightboxPool.length;
    setActiveId(lightboxPool[next].id);
  };

  return (
    <section className="sec sec--dark" id="work">
      <div className="container">
        <div className="sec-head">
          <div>
            <p className="eyebrow">[ SELECTED WORK ]</p>
            <h2 className="sec-title display">
              Ads &amp; VSLs <span className="text-violet">we shipped.</span>
            </h2>
          </div>
          <p className="sec-lead">
            Every ad and VSL here was scripted, generated, edited, and sound-designed
            for paid social. Videos play muted as you scroll — click any piece to
            watch with sound.
          </p>
        </div>

        <div className="filters" role="group" aria-label="Filter projects">
          {FILTERS.map((f) => {
            const count =
              f.key === 'all'
                ? works.length
                : works.filter((w) => w.type === f.key).length;
            return (
              <button
                key={f.key}
                type="button"
                className={`chip ${filter === f.key ? 'is-active' : ''}`}
                aria-pressed={filter === f.key}
                onClick={() => setFilter(f.key)}
              >
                <span>{f.label}</span>
                <span className="chip__count">
                  {String(count).padStart(2, '0')}
                </span>
              </button>
            );
          })}
        </div>

        <div className="work-grid">
          {visibleWorks.map((item, idx) => (
            <WorkCard
              key={item.id}
              item={item}
              index={idx}
              lightboxOpen={activeIndex >= 0}
              onOpen={handleOpenProject}
            />
          ))}
        </div>

        {filter === 'all' && works.length > featuredWorks.length && (
          <div className="work-gallery__more">
            <button
              type="button"
              className="hk-btn hk-btn--ghost-dark"
              onClick={() => setShowAll((prev) => !prev)}
            >
              {showAll
                ? `Show featured top ${featuredWorks.length} ↑`
                : `Show all ${works.length} projects ↓`}
            </button>
          </div>
        )}
      </div>

      {activeIndex >= 0 && (
        <WorkLightbox
          item={lightboxPool[activeIndex]}
          onClose={() => setActiveId(null)}
          onPrev={() => stepItem(-1)}
          onNext={() => stepItem(1)}
          onRequestSimilar={onRequestSimilar}
        />
      )}
    </section>
  );
}
