import { useCallback, useEffect, useRef, useState } from 'react';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { ArrowDown, ArrowUp, Plus, Star, Trash2, Upload } from 'lucide-react';
import AnalyticsDashboard from '../components/AnalyticsDashboard.jsx';
import { app, db } from '../lib/firebase.js';
import {
  deleteRequestItem,
  deleteWorkItem,
  fetchPortfolioData,
  fetchRequests,
  fetchVisitStats,
  normalizeWork,
  saveSiteContent,
  saveWorkItem,
  seedDefaultsToFirestore,
  setRequestHandled,
  swapWorkOrder,
  toggleWorkFeatured,
  uploadToCloudinary,
} from '../lib/contentService.js';
import '../styles/admin.css';

const auth = getAuth(app);

const TABS = [
  ['projects', 'Projects'],
  ['analytics', 'Analytics'],
  ['requests', 'Requests'],
  ['studio', 'Studio'],
  ['services', 'Services'],
  ['process', 'Process'],
  ['team', 'Team'],
];

async function checkAdminAccess() {
  try {
    await getDoc(doc(db, 'admin', 'access'));
    return true;
  } catch (err) {
    if (err?.code === 'permission-denied') return false;
    throw err;
  }
}

function UploadField({ label, value, onChange, kind = 'image', hint }) {
  const inputRef = useRef(null);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState('');

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    setProgress(0);
    try {
      const url = await uploadToCloudinary(file, setProgress);
      onChange(url);
    } catch (err) {
      setError(err?.message || 'Upload failed.');
    } finally {
      setProgress(null);
    }
  };

  return (
    <div className="admin-field">
      <span className="admin-field__label">{label}</span>
      <div className="admin-upload">
        <div className="admin-upload__preview">
          {value ? (
            kind === 'video' ? (
              <video src={`${value}#t=0.1`} muted playsInline preload="metadata" />
            ) : (
              <img src={value} alt="" />
            )
          ) : (
            <span style={{ opacity: 0.5, fontSize: '0.8rem' }}>
              {kind === 'video' ? '▶' : '+'}
            </span>
          )}
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <input
            type="url"
            placeholder="Paste URL (https://...) or upload file"
            value={value ?? ''}
            onChange={(e) => onChange(e.target.value)}
          />
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="btn btn--outline-light btn--sm"
              disabled={progress !== null}
              onClick={() => inputRef.current?.click()}
            >
              <Upload size={14} />
              {progress === null
                ? value
                  ? 'Replace file'
                  : 'Upload file'
                : `Uploading ${Math.round(progress * 100)}%`}
            </button>
            {value && progress === null && (
              <button
                type="button"
                className="btn btn--outline-light btn--sm"
                onClick={() => onChange('')}
              >
                Remove
              </button>
            )}
          </div>
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={`${kind}/*`}
        hidden
        onChange={handleFile}
      />
      {error ? (
        <p className="admin-error">{error}</p>
      ) : hint ? (
        <small style={{ color: 'var(--ink-light-muted)' }}>{hint}</small>
      ) : null}
    </div>
  );
}

function ProjectEditor({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);

  const patch = (next) => setForm((prev) => ({ ...prev, ...next }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const ok = await onSave(form);
    if (!ok) setSaving(false);
  };

  return (
    <form className="admin-panel" onSubmit={handleSubmit}>
      <div className="admin-panel__head">
        <button type="button" className="btn btn--outline-light btn--sm" onClick={onCancel}>
          ← Back to projects
        </button>
        <h2 className="display" style={{ margin: 0 }}>
          {initial.id ? 'Edit project' : 'New project'}
        </h2>
      </div>

      <div className="admin-grid">
        <label className="admin-field">
          <span className="admin-field__label">Title</span>
          <input
            required
            value={form.title}
            onChange={(e) => patch({ title: e.target.value })}
          />
        </label>
        <label className="admin-field">
          <span className="admin-field__label">Client / category</span>
          <input
            value={form.client}
            onChange={(e) => patch({ client: e.target.value })}
          />
        </label>
        <label className="admin-field">
          <span className="admin-field__label">Type</span>
          <select
            value={form.type}
            onChange={(e) =>
              patch({
                type: e.target.value,
                format: e.target.value === 'poster' ? 'poster' : 'landscape',
              })
            }
          >
            <option value="video">Video ad</option>
            <option value="poster">Poster</option>
          </select>
        </label>
        <label className="admin-field">
          <span className="admin-field__label">Format</span>
          <select
            value={form.format}
            onChange={(e) => patch({ format: e.target.value })}
          >
            <option value="landscape">Landscape — 16:9</option>
            <option value="vertical">Vertical — 9:16</option>
            <option value="poster">Poster — 4:5</option>
          </select>
        </label>
        {form.type === 'video' && (
          <label className="admin-field">
            <span className="admin-field__label">Duration</span>
            <input
              placeholder="0:30"
              value={form.duration}
              onChange={(e) => patch({ duration: e.target.value })}
            />
          </label>
        )}
        <label className="admin-field">
          <span className="admin-field__label">Year</span>
          <input
            placeholder="2026"
            value={form.year}
            onChange={(e) => patch({ year: e.target.value })}
          />
        </label>
      </div>

      <label className="admin-field">
        <span className="admin-field__label">Description</span>
        <textarea
          rows={3}
          value={form.desc}
          onChange={(e) => patch({ desc: e.target.value })}
        />
      </label>

      <label className="admin-field">
        <span className="admin-field__label">Tags (comma separated)</span>
        <input
          value={(form.tags ?? []).join(', ')}
          onChange={(e) =>
            patch({
              tags: e.target.value
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean),
            })
          }
        />
      </label>

      <div className="admin-grid">
        <UploadField
          label={form.type === 'video' ? 'Thumbnail image' : 'Poster image'}
          kind="image"
          value={form.image}
          onChange={(image) => patch({ image })}
        />
        {form.type === 'video' && (
          <UploadField
            label="Video file"
            kind="video"
            value={form.video}
            onChange={(video) => patch({ video })}
          />
        )}
      </div>

      <label
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          marginBottom: 18,
          cursor: 'pointer',
        }}
      >
        <input
          type="checkbox"
          checked={!!form.featured}
          onChange={(e) => patch({ featured: e.target.checked })}
        />
        <span>
          <strong>Feature in Top 6</strong> — shown first on the homepage before
          “Show all”
        </span>
      </label>

      <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 12 }}>
        <button
          type="button"
          className="btn btn--outline-light"
          disabled={saving}
          onClick={onCancel}
        >
          Cancel
        </button>
        <button type="submit" className="btn btn--orange" disabled={saving}>
          {saving ? 'Saving…' : initial.id ? 'Save changes' : 'Add project'}
        </button>
      </div>
    </form>
  );
}

export default function AdminPage() {
  const [user, setUser] = useState(undefined);
  const [access, setAccess] = useState('checking');
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  const [tab, setTab] = useState('projects');
  const [site, setSite] = useState(null);
  const [savedSiteJson, setSavedSiteJson] = useState('');
  const [works, setWorks] = useState(null);
  const [requests, setRequests] = useState([]);
  const [visitStats, setVisitStats] = useState(null);
  const [reqFilter, setReqFilter] = useState('open');
  const [editingWork, setEditingWork] = useState(null);
  const [savingSite, setSavingSite] = useState(false);
  const [toast, setToast] = useState('');

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  }, []);

  useEffect(() => {
    document.title = 'Frame Labs — Admin';
    return onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        setAccess('checking');
        try {
          const ok = await checkAdminAccess();
          setAccess(ok ? 'ok' : 'denied');
        } catch (err) {
          setAuthError(err?.code || err?.message || 'Firebase error');
          setAccess('error');
        }
      }
    });
  }, []);

  useEffect(() => {
    if (!user || access !== 'ok') return;
    fetchPortfolioData()
      .then(async ({ initialized, site: s, works: w }) => {
        if (!initialized) {
          const seeded = await seedDefaultsToFirestore();
          setSite(seeded.site);
          setSavedSiteJson(JSON.stringify(seeded.site));
          setWorks(seeded.works);
          notify('Initialized your Firestore database with portfolio content.');
        } else {
          setSite(s);
          setSavedSiteJson(JSON.stringify(s));
          setWorks(w);
        }
      })
      .catch((err) => notify(`Failed to load content: ${err?.message}`));

    fetchRequests()
      .then(setRequests)
      .catch(() => {});

    fetchVisitStats()
      .then(setVisitStats)
      .catch(() => {});
  }, [user, access, notify]);

  const handleGoogleLogin = async () => {
    setAuthError('');
    setSigningIn(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      await signInWithPopup(auth, provider);
    } catch (err) {
      if (!['auth/popup-closed-by-user', 'auth/cancelled-popup-request'].includes(err?.code)) {
        setAuthError(err?.message || err?.code || 'Sign-in failed');
      }
    } finally {
      setSigningIn(false);
    }
  };

  if (user === undefined || (user && access === 'checking')) {
    return (
      <main className="admin-gate">
        <div className="admin-gate__card">
          <p style={{ margin: 0, color: 'var(--ink-light-muted)' }}>
            Checking your sign-in…
          </p>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="admin-gate">
        <div className="admin-gate__card">
          <a href="/" className="hk-logo">
            <span className="hk-logo__mark" aria-hidden="true">F</span>
            <span>Frame Labs</span>
            <span className="mono" style={{ fontSize: 11, color: 'var(--violet-soft)' }}>ADMIN</span>
          </a>
          <h1 className="display" style={{ margin: 0, fontSize: '2rem' }}>
            Sign in
          </h1>
          <p style={{ margin: 0, color: 'var(--ink-light-muted)' }}>
            Sign in with your authorized Google partner account to manage the portfolio.
          </p>
          <button
            type="button"
            className="btn btn--orange"
            disabled={signingIn}
            onClick={handleGoogleLogin}
          >
            {signingIn ? 'Opening Google…' : 'Continue with Google'}
          </button>
          {authError && <p className="admin-error">{authError}</p>}
        </div>
      </main>
    );
  }

  if (access !== 'ok') {
    return (
      <main className="admin-gate">
        <div className="admin-gate__card">
          <h1 className="display" style={{ margin: 0 }}>
            {access === 'denied' ? 'No access' : 'Connection error'}
          </h1>
          <p style={{ margin: 0, color: 'var(--ink-light-muted)' }}>
            {access === 'denied'
              ? `${user.email} is not authorized in Firestore rules to edit this site.`
              : authError}
          </p>
          <button
            type="button"
            className="btn btn--outline-light"
            onClick={() => signOut(auth)}
          >
            Sign out
          </button>
        </div>
      </main>
    );
  }

  const hasUnsavedSite = site !== null && JSON.stringify(site) !== savedSiteJson;
  const openRequests = requests.filter((r) => !r.handled);
  const visibleRequests = reqFilter === 'open' ? openRequests : requests;

  const handleSaveSite = async () => {
    setSavingSite(true);
    try {
      await saveSiteContent(site);
      setSavedSiteJson(JSON.stringify(site));
      notify('Changes saved to Firestore.');
    } catch (err) {
      notify(`Save failed: ${err?.message}`);
    } finally {
      setSavingSite(false);
    }
  };

  const handleSaveWork = async (form) => {
    try {
      const saved = await saveWorkItem(form);
      setWorks((prev) =>
        (prev.some((w) => w.id === saved.id)
          ? prev.map((w) => (w.id === saved.id ? saved : w))
          : [...prev, saved]
        ).sort((a, b) => a.order - b.order)
      );
      setEditingWork(null);
      notify(`Saved “${saved.title}”.`);
      return true;
    } catch (err) {
      notify(`Could not save project: ${err?.message}`);
      return false;
    }
  };

  const handleMoveWork = async (index, dir) => {
    const a = works[index];
    const b = works[index + dir];
    if (!a || !b) return;
    const nextBOrder = a.order === b.order ? a.order + dir : b.order;
    try {
      await swapWorkOrder(a, { ...b, order: nextBOrder });
      setWorks((prev) =>
        prev
          .map((w) =>
            w.id === a.id
              ? { ...w, order: nextBOrder }
              : w.id === b.id
                ? { ...w, order: a.order }
                : w
          )
          .sort((x, y) => x.order - y.order)
      );
    } catch (err) {
      notify(`Reorder failed: ${err?.message}`);
    }
  };

  return (
    <div className="admin-shell">
      <header className="admin-bar">
        <div className="container admin-bar__inner">
          <a href="/" className="hk-logo">
            <span className="hk-logo__mark" aria-hidden="true">F</span>
            <span>Frame Labs</span>
            <span className="mono" style={{ fontSize: 11, color: 'var(--violet-soft)' }}>ADMIN</span>
          </a>

          <div className="admin-user">
            <span style={{ color: 'var(--ink-light-muted)' }}>
              {user.displayName || user.email}
            </span>
            <a href="/" className="btn btn--outline-light btn--sm">
              View site ↗
            </a>
            <button
              type="button"
              className="btn btn--outline-light btn--sm"
              onClick={() => signOut(auth)}
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="container">
        {visitStats && (
          <section className="admin-stats" aria-label="Site visits">
            <div className="admin-stat">
              <span>Total visits</span>
              <strong>{visitStats.total}</strong>
            </div>
            <div className="admin-stat">
              <span>Today</span>
              <strong>{visitStats.today}</strong>
            </div>
            <div className="admin-stat">
              <span>Last 7 days</span>
              <strong>{visitStats.last7Days}</strong>
            </div>
            <div className="admin-stat">
              <span>Top sources</span>
              <small>
                {visitStats.topReferrers.length
                  ? visitStats.topReferrers
                      .map(([host, count]) => `${host} (${count})`)
                      .join(' · ')
                  : 'No visits recorded yet'}
              </small>
            </div>
          </section>
        )}

        <nav className="admin-tabs" aria-label="Admin sections">
          {TABS.map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`admin-tab ${tab === key ? 'is-active' : ''}`}
              onClick={() => setTab(key)}
            >
              <span>{label}</span>
              {key === 'projects' && works && <span>({works.length})</span>}
              {key === 'requests' && openRequests.length > 0 && (
                <span>({openRequests.length})</span>
              )}
            </button>
          ))}
        </nav>

        {!site || !works ? (
          <p style={{ marginTop: 28, color: 'var(--ink-light-muted)' }}>
            Loading content from Firestore…
          </p>
        ) : tab === 'analytics' ? (
          <AnalyticsDashboard
            stats={visitStats}
            requestsCount={requests.length}
            onRefresh={async () => setVisitStats(await fetchVisitStats())}
          />
        ) : tab === 'projects' ? (
          editingWork ? (
            <ProjectEditor
              initial={editingWork}
              onSave={handleSaveWork}
              onCancel={() => setEditingWork(null)}
            />
          ) : (
            <section className="admin-panel">
              <div className="admin-panel__head">
                <div>
                  <h2 className="display" style={{ margin: 0 }}>
                    Projects
                  </h2>
                  <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: 'var(--ink-light-muted)' }}>
                    Featured Top 6: <strong>{works.filter((w) => w.featured).length} / 6</strong>{' '}
                    — click ★ on any project to feature it on the homepage (if none are starred, the first 6 are shown).
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn--orange btn--sm"
                  onClick={() =>
                    setEditingWork(
                      normalizeWork({
                        type: 'video',
                        order: works.length
                          ? Math.min(...works.map((w) => w.order)) - 1
                          : 0,
                      })
                    )
                  }
                >
                  <Plus size={15} /> New project
                </button>
              </div>

              <ul className="admin-list">
                {works.map((item, idx) => (
                  <li key={item.id} className="admin-row">
                    <div className="admin-row__thumb">
                      {item.image ? (
                        <img src={item.image} alt="" />
                      ) : item.video ? (
                        <video src={`${item.video}#t=0.1`} muted playsInline />
                      ) : null}
                    </div>
                    <div className="admin-row__body">
                      <strong>
                        {item.featured && (
                          <span style={{ color: 'var(--orange-bright)', marginRight: 6 }}>
                            ★
                          </span>
                        )}
                        {item.title || 'Untitled'}
                      </strong>
                      <small>
                        {item.type === 'video'
                          ? `Video${item.duration ? ` · ${item.duration}` : ''}`
                          : 'Poster'}
                        {item.client ? ` · ${item.client}` : ''}
                      </small>
                    </div>
                    <div className="admin-row__tools">
                      <button
                        type="button"
                        className={`btn btn--sm ${item.featured ? 'btn--orange' : 'btn--outline-light'}`}
                        onClick={async () => {
                          const next = !item.featured;
                          if (next && works.filter((w) => w.featured).length >= 6) {
                            notify('You already have 6 featured projects. Unstar one first.');
                            return;
                          }
                          try {
                            await toggleWorkFeatured(item.id, next);
                            setWorks((prev) =>
                              prev.map((w) =>
                                w.id === item.id ? { ...w, featured: next } : w
                              )
                            );
                            notify(
                              next
                                ? `Added “${item.title}” to Top 6.`
                                : `Removed “${item.title}” from Top 6.`
                            );
                          } catch (err) {
                            notify(`Could not update featured status: ${err?.message}`);
                          }
                        }}
                        title={item.featured ? 'Remove from Top 6' : 'Add to Top 6'}
                      >
                        <Star size={14} fill={item.featured ? 'currentColor' : 'none'} />
                        <span>{item.featured ? 'Top 6' : 'Feature'}</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn--outline-light btn--sm"
                        disabled={idx === 0}
                        onClick={() => handleMoveWork(idx, -1)}
                        aria-label="Move up"
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn btn--outline-light btn--sm"
                        disabled={idx === works.length - 1}
                        onClick={() => handleMoveWork(idx, 1)}
                        aria-label="Move down"
                      >
                        <ArrowDown size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn btn--outline-light btn--sm"
                        onClick={() => setEditingWork(item)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn--outline-light btn--sm"
                        onClick={async () => {
                          if (!window.confirm(`Delete “${item.title}”?`)) return;
                          try {
                            await deleteWorkItem(item.id);
                            setWorks((prev) => prev.filter((w) => w.id !== item.id));
                            notify(`Deleted “${item.title}”.`);
                          } catch (err) {
                            notify(`Could not delete: ${err?.message}`);
                          }
                        }}
                        aria-label="Delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )
        ) : tab === 'requests' ? (
          <section className="admin-panel">
            <div className="admin-panel__head">
              <h2 className="display" style={{ margin: 0 }}>
                Requests
              </h2>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className={`chip ${reqFilter === 'open' ? 'is-active' : ''}`}
                  onClick={() => setReqFilter('open')}
                >
                  To do ({openRequests.length})
                </button>
                <button
                  type="button"
                  className={`chip ${reqFilter === 'all' ? 'is-active' : ''}`}
                  onClick={() => setReqFilter('all')}
                >
                  All ({requests.length})
                </button>
              </div>
            </div>

            {visibleRequests.length === 0 ? (
              <p style={{ color: 'var(--ink-light-muted)', margin: 0 }}>
                No requests here yet.
              </p>
            ) : (
              <ul className="admin-list">
                {visibleRequests.map((req) => (
                  <li key={req.id} className="admin-row">
                    <div className="admin-row__body">
                      <strong>
                        {req.name} {req.brand ? `· ${req.brand}` : ''} ({req.kind})
                      </strong>
                      <small>
                        {req.email} {req.need ? `· ${req.need}` : ''}
                      </small>
                      {req.message && (
                        <p style={{ margin: '6px 0 0', fontSize: '0.88rem' }}>
                          {req.message}
                        </p>
                      )}
                    </div>
                    <div className="admin-row__tools">
                      <a
                        className="btn btn--orange btn--sm"
                        href={`mailto:${req.email}`}
                      >
                        Reply
                      </a>
                      <button
                        type="button"
                        className="btn btn--outline-light btn--sm"
                        onClick={async () => {
                          await setRequestHandled(req.id, !req.handled);
                          setRequests((prev) =>
                            prev.map((r) =>
                              r.id === req.id ? { ...r, handled: !r.handled } : r
                            )
                          );
                        }}
                      >
                        {req.handled ? 'Reopen' : 'Mark done'}
                      </button>
                      <button
                        type="button"
                        className="btn btn--outline-light btn--sm"
                        onClick={async () => {
                          await deleteRequestItem(req.id);
                          setRequests((prev) => prev.filter((r) => r.id !== req.id));
                        }}
                        aria-label="Delete request"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ) : tab === 'studio' ? (
          <section className="admin-panel">
            <h2 className="display" style={{ marginTop: 0 }}>
              Studio details
            </h2>
            <div className="admin-grid">
              <label className="admin-field">
                <span className="admin-field__label">Studio name</span>
                <input
                  value={site.studio.name}
                  onChange={(e) =>
                    setSite((s) => ({
                      ...s,
                      studio: { ...s.studio, name: e.target.value },
                    }))
                  }
                />
              </label>
              <label className="admin-field">
                <span className="admin-field__label">Tagline</span>
                <input
                  value={site.studio.tagline}
                  onChange={(e) =>
                    setSite((s) => ({
                      ...s,
                      studio: { ...s.studio, tagline: e.target.value },
                    }))
                  }
                />
              </label>
              <label className="admin-field">
                <span className="admin-field__label">Public email (optional)</span>
                <input
                  type="email"
                  value={site.studio.email}
                  onChange={(e) =>
                    setSite((s) => ({
                      ...s,
                      studio: { ...s.studio, email: e.target.value },
                    }))
                  }
                />
              </label>
              <label className="admin-field">
                <span className="admin-field__label">Location line</span>
                <input
                  value={site.studio.location}
                  onChange={(e) =>
                    setSite((s) => ({
                      ...s,
                      studio: { ...s.studio, location: e.target.value },
                    }))
                  }
                />
              </label>
            </div>

            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                marginBottom: 18,
              }}
            >
              <input
                type="checkbox"
                checked={!!site.studio.available}
                onChange={(e) =>
                  setSite((s) => ({
                    ...s,
                    studio: { ...s.studio, available: e.target.checked },
                  }))
                }
              />
              <span>Open for projects</span>
            </label>

            <UploadField
              label="Showreel video"
              kind="video"
              value={site.studio.showreel}
              onChange={(showreel) =>
                setSite((s) => ({ ...s, studio: { ...s.studio, showreel } }))
              }
            />
          </section>
        ) : tab === 'services' ? (
          <section className="admin-panel">
            <div className="admin-panel__head">
              <h2 className="display" style={{ margin: 0 }}>
                Services
              </h2>
              <button
                type="button"
                className="btn btn--orange btn--sm"
                onClick={() =>
                  setSite((s) => ({
                    ...s,
                    services: [...s.services, { title: '', text: '', points: [] }],
                  }))
                }
              >
                <Plus size={15} /> Add service
              </button>
            </div>

            {site.services.map((svc, idx) => (
              <div key={idx} className="admin-card-box">
                <label className="admin-field">
                  <span className="admin-field__label">Title</span>
                  <input
                    value={svc.title}
                    onChange={(e) =>
                      setSite((s) => ({
                        ...s,
                        services: s.services.map((item, i) =>
                          i === idx ? { ...item, title: e.target.value } : item
                        ),
                      }))
                    }
                  />
                </label>
                <label className="admin-field">
                  <span className="admin-field__label">Description</span>
                  <textarea
                    rows={2}
                    value={svc.text}
                    onChange={(e) =>
                      setSite((s) => ({
                        ...s,
                        services: s.services.map((item, i) =>
                          i === idx ? { ...item, text: e.target.value } : item
                        ),
                      }))
                    }
                  />
                </label>
                <label className="admin-field">
                  <span className="admin-field__label">Tags (comma separated)</span>
                  <input
                    value={(svc.points ?? []).join(', ')}
                    onChange={(e) =>
                      setSite((s) => ({
                        ...s,
                        services: s.services.map((item, i) =>
                          i === idx
                            ? {
                                ...item,
                                points: e.target.value
                                  .split(',')
                                  .map((p) => p.trim())
                                  .filter(Boolean),
                              }
                            : item
                        ),
                      }))
                    }
                  />
                </label>
                <button
                  type="button"
                  className="btn btn--outline-light btn--sm"
                  disabled={site.services.length <= 1}
                  onClick={() =>
                    setSite((s) => ({
                      ...s,
                      services: s.services.filter((_, i) => i !== idx),
                    }))
                  }
                >
                  Remove
                </button>
              </div>
            ))}
          </section>
        ) : tab === 'process' ? (
          <section className="admin-panel">
            <div className="admin-panel__head">
              <h2 className="display" style={{ margin: 0 }}>
                Process
              </h2>
              <button
                type="button"
                className="btn btn--orange btn--sm"
                onClick={() =>
                  setSite((s) => ({
                    ...s,
                    process: [...s.process, { title: '', text: '' }],
                  }))
                }
              >
                <Plus size={15} /> Add step
              </button>
            </div>
            {site.process.map((step, idx) => (
              <div key={idx} className="admin-card-box">
                <label className="admin-field">
                  <span className="admin-field__label">Step title</span>
                  <input
                    value={step.title}
                    onChange={(e) =>
                      setSite((s) => ({
                        ...s,
                        process: s.process.map((item, i) =>
                          i === idx ? { ...item, title: e.target.value } : item
                        ),
                      }))
                    }
                  />
                </label>
                <label className="admin-field">
                  <span className="admin-field__label">Description</span>
                  <textarea
                    rows={2}
                    value={step.text}
                    onChange={(e) =>
                      setSite((s) => ({
                        ...s,
                        process: s.process.map((item, i) =>
                          i === idx ? { ...item, text: e.target.value } : item
                        ),
                      }))
                    }
                  />
                </label>
              </div>
            ))}
          </section>
        ) : (
          <section className="admin-panel">
            <h2 className="display" style={{ marginTop: 0 }}>
              About &amp; team
            </h2>
            <label className="admin-field">
              <span className="admin-field__label">Intro paragraph</span>
              <textarea
                rows={3}
                value={site.about.intro}
                onChange={(e) =>
                  setSite((s) => ({
                    ...s,
                    about: { ...s.about, intro: e.target.value },
                  }))
                }
              />
            </label>
            {site.about.team.map((member, idx) => (
              <div key={idx} className="admin-card-box">
                <div className="admin-grid">
                  <label className="admin-field">
                    <span className="admin-field__label">Name</span>
                    <input
                      value={member.name}
                      onChange={(e) =>
                        setSite((s) => ({
                          ...s,
                          about: {
                            ...s.about,
                            team: s.about.team.map((m, i) =>
                              i === idx ? { ...m, name: e.target.value } : m
                            ),
                          },
                        }))
                      }
                    />
                  </label>
                  <label className="admin-field">
                    <span className="admin-field__label">Role</span>
                    <input
                      value={member.role}
                      onChange={(e) =>
                        setSite((s) => ({
                          ...s,
                          about: {
                            ...s.about,
                            team: s.about.team.map((m, i) =>
                              i === idx ? { ...m, role: e.target.value } : m
                            ),
                          },
                        }))
                      }
                    />
                  </label>
                </div>
                <label className="admin-field">
                  <span className="admin-field__label">Bio</span>
                  <textarea
                    rows={2}
                    value={member.bio}
                    onChange={(e) =>
                      setSite((s) => ({
                        ...s,
                        about: {
                          ...s.about,
                          team: s.about.team.map((m, i) =>
                            i === idx ? { ...m, bio: e.target.value } : m
                          ),
                        },
                      }))
                    }
                  />
                </label>
                <UploadField
                  label="Photo"
                  kind="image"
                  value={member.photo}
                  onChange={(photo) =>
                    setSite((s) => ({
                      ...s,
                      about: {
                        ...s.about,
                        team: s.about.team.map((m, i) =>
                          i === idx ? { ...m, photo } : m
                        ),
                      },
                    }))
                  }
                />
              </div>
            ))}
          </section>
        )}
      </div>

      {hasUnsavedSite && (
        <div className="admin-savebar">
          <span style={{ fontSize: '0.88rem' }}>Unsaved changes</span>
          <button
            type="button"
            className="btn btn--outline-light btn--sm"
            disabled={savingSite}
            onClick={() => setSite(JSON.parse(savedSiteJson))}
          >
            Discard
          </button>
          <button
            type="button"
            className="btn btn--orange btn--sm"
            disabled={savingSite}
            onClick={handleSaveSite}
          >
            {savingSite ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      )}

      {toast && <div className="admin-toast">{toast}</div>}
    </div>
  );
}
