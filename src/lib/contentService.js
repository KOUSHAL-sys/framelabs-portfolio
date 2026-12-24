import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db, REQUESTS, SITE_DOC, WORKS } from './firebase.js';
import { siteContent as defaultSite, worksData as defaultWorks } from '../data/portfolioData.js';

const CLOUDINARY_CLOUD = 'krcx6gvw';
const CLOUDINARY_PRESET = 'frameuploadlabs123';
const MAX_MB = { image: 10, video: 100 };

export function normalizeWork(item = {}) {
  const type = item.type === 'video' ? 'video' : 'poster';
  return {
    id: item.id ?? '',
    title: item.title ?? '',
    client: item.client ?? '',
    type,
    format: ['landscape', 'vertical', 'poster'].includes(item.format)
      ? item.format
      : type === 'video'
        ? 'landscape'
        : 'poster',
    duration: item.duration ?? '',
    year: item.year ?? '',
    tags: Array.isArray(item.tags) ? item.tags : [],
    desc: item.desc ?? '',
    image: item.image ?? '',
    video: item.video ?? '',
    palette:
      Array.isArray(item.palette) && item.palette.length === 3
        ? item.palette
        : ['#ff5416', '#5c1419', '#0b0b0c'],
    art: item.art ?? 'orb',
    order: typeof item.order === 'number' ? item.order : 0,
    featured: !!item.featured,
  };
}

export function normalizeSite(data) {
  const src = data ?? {};
  return {
    studio: {
      ...defaultSite.studio,
      ...src.studio,
      socials: Array.isArray(src.studio?.socials)
        ? src.studio.socials
        : defaultSite.studio.socials,
    },
    services:
      Array.isArray(src.services) && src.services.length
        ? src.services
        : defaultSite.services,
    process:
      Array.isArray(src.process) && src.process.length
        ? src.process
        : defaultSite.process,
    about: {
      intro: src.about?.intro ?? defaultSite.about.intro,
      team:
        Array.isArray(src.about?.team) && src.about.team.length
          ? src.about.team
          : defaultSite.about.team,
    },
  };
}

export async function fetchPortfolioData() {
  const [siteSnap, worksSnap] = await Promise.all([
    getDoc(doc(db, ...SITE_DOC)),
    getDocs(query(collection(db, WORKS), orderBy('order'))),
  ]);
  const initialized = siteSnap.exists();
  return {
    initialized,
    site: normalizeSite(initialized ? siteSnap.data() : null),
    works: initialized
      ? worksSnap.docs.map((d) => normalizeWork({ ...d.data(), id: d.id }))
      : defaultWorks.map(normalizeWork),
  };
}

export async function seedDefaultsToFirestore() {
  const batch = writeBatch(db);
  const normalizedSite = normalizeSite(null);
  batch.set(doc(db, ...SITE_DOC), normalizedSite);
  const seededWorks = defaultWorks.map((w) => {
    const item = normalizeWork(w);
    const { id, ...payload } = item;
    batch.set(doc(db, WORKS, id), payload);
    return item;
  });
  await batch.commit();
  return { site: normalizedSite, works: seededWorks };
}

export async function saveSiteContent(site) {
  await setDoc(doc(db, ...SITE_DOC), site);
}

const slugify = (str) =>
  str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);

export async function saveWorkItem(item) {
  const id =
    item.id ||
    `${slugify(item.title || 'project')}-${Math.random().toString(36).slice(2, 6)}`;
  const { id: _ignore, ...payload } = normalizeWork({ ...item, id });
  await setDoc(doc(db, WORKS, id), payload);
  return { ...payload, id };
}

export async function deleteWorkItem(id) {
  await deleteDoc(doc(db, WORKS, id));
}

export async function toggleWorkFeatured(id, featured) {
  await updateDoc(doc(db, WORKS, id), { featured: !!featured });
}

export async function swapWorkOrder(a, b) {
  const batch = writeBatch(db);
  batch.update(doc(db, WORKS, a.id), { order: b.order });
  batch.update(doc(db, WORKS, b.id), { order: a.order });
  await batch.commit();
}

export async function submitLeadRequest(payload) {
  const clip = (val, max) => String(val ?? '').trim().slice(0, max);
  await addDoc(collection(db, REQUESTS), {
    kind: payload.kind === 'demo' ? 'demo' : 'message',
    name: clip(payload.name, 120),
    email: clip(payload.email, 200),
    brand: clip(payload.brand, 200),
    link: clip(payload.link, 300),
    need: clip(payload.need, 60),
    message: clip(payload.message, 4000),
    ref: clip(payload.ref, 200),
    handled: false,
    createdAt: serverTimestamp(),
  });
}

export async function fetchRequests() {
  const snap = await getDocs(
    query(collection(db, REQUESTS), orderBy('createdAt', 'desc'))
  );
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      kind: data.kind === 'demo' ? 'demo' : 'message',
      name: data.name ?? '',
      email: data.email ?? '',
      brand: data.brand ?? '',
      link: data.link ?? '',
      need: data.need ?? '',
      message: data.message ?? '',
      ref: data.ref ?? '',
      handled: !!data.handled,
      createdAt: data.createdAt?.toDate?.() ?? null,
    };
  });
}

export async function setRequestHandled(id, handled) {
  await updateDoc(doc(db, REQUESTS, id), { handled });
}

export async function deleteRequestItem(id) {
  await deleteDoc(doc(db, REQUESTS, id));
}

export const VISITS = 'visits';
export const EXCLUDE_ANALYTICS_KEY = 'fl_exclude_analytics';

export function isAnalyticsExcluded() {
  try {
    return localStorage.getItem(EXCLUDE_ANALYTICS_KEY) === '1';
  } catch {
    return false;
  }
}

export function setAnalyticsExcluded(excluded) {
  try {
    if (excluded) localStorage.setItem(EXCLUDE_ANALYTICS_KEY, '1');
    else localStorage.removeItem(EXCLUDE_ANALYTICS_KEY);
  } catch {}
}

function detectClientInfo() {
  const ua = navigator.userAgent || '';
  const w = window.innerWidth || 0;
  const device = w < 680 ? 'Mobile' : w < 1024 ? 'Tablet' : 'Desktop';

  let browser = 'Other';
  if (/Instagram/i.test(ua)) browser = 'Instagram App';
  else if (/Edg\//i.test(ua)) browser = 'Edge';
  else if (/Chrome\//i.test(ua) && !/Edg\//i.test(ua)) browser = 'Chrome';
  else if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) browser = 'Safari';
  else if (/Firefox\//i.test(ua)) browser = 'Firefox';

  let os = 'Other';
  if (/iPhone|iPad|iPod/i.test(ua)) os = 'iOS';
  else if (/Android/i.test(ua)) os = 'Android';
  else if (/Windows/i.test(ua)) os = 'Windows';
  else if (/Mac OS X/i.test(ua)) os = 'macOS';
  else if (/Linux/i.test(ua)) os = 'Linux';

  let tz = '';
  try {
    tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  } catch {}

  const params = new URLSearchParams(window.location.search);
  return {
    device,
    browser,
    os,
    screen: `${window.innerWidth}x${window.innerHeight}`,
    timezone: tz.slice(0, 80),
    language: (navigator.language || '').slice(0, 20),
    utmSource: (params.get('utm_source') || '').slice(0, 80),
    utmMedium: (params.get('utm_medium') || '').slice(0, 80),
    utmCampaign: (params.get('utm_campaign') || '').slice(0, 80),
  };
}

export function getSessionId() {
  try {
    let id = sessionStorage.getItem('fl_session_id');
    if (!id) {
      id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
      sessionStorage.setItem('fl_session_id', id);
    }
    return id;
  } catch {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }
}

const GEO_CACHE_KEY = 'fl_geo_cache_v2';
let geoLookupPromise = null;

function cleanRegionName(raw) {
  const val = String(raw || '').trim();
  if (!val) return '';
  if (/^National Capital Territory of Delhi$/i.test(val)) return 'Delhi';
  return val;
}

function formatStateCountry(region, country, city) {
  const r = cleanRegionName(region);
  const c = String(country || '').trim();
  const ci = String(city || '').trim();
  const primary = r || ci;
  if (primary && c && primary.toLowerCase() !== c.toLowerCase()) {
    return `${primary} / ${c}`.slice(0, 120);
  }
  return (primary || c).slice(0, 120);
}

async function fetchJsonWithTimeout(url, timeoutMs = 3000) {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const res = await fetch(url, { signal: controller?.signal });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function resolveVisitorLocation() {
  try {
    const cached = sessionStorage.getItem(GEO_CACHE_KEY);
    if (cached) return JSON.parse(cached);
  } catch {}

  if (!geoLookupPromise) {
    geoLookupPromise = (async () => {
      let geo = null;

      // Primary: ipwho.is
      const primary = await fetchJsonWithTimeout('https://ipwho.is/', 3000);
      if (primary && primary.success !== false && (primary.region || primary.country || primary.city)) {
        const region = cleanRegionName(primary.region);
        const country = String(primary.country || '').slice(0, 60);
        const city = String(primary.city || '').slice(0, 60);
        geo = {
          city,
          region: region.slice(0, 60),
          country,
          countryCode: String(primary.country_code || '').slice(0, 8),
          isp: String(primary.connection?.isp || primary.connection?.org || '').slice(0, 80),
          location: formatStateCountry(region, country, city),
        };
      }

      // Parallel fallback: get.geojs.io + free.freeipapi.com
      if (!geo) {
        const [geojs, freeip] = await Promise.all([
          fetchJsonWithTimeout('https://get.geojs.io/v1/ip/geo.json', 3000),
          fetchJsonWithTimeout('https://free.freeipapi.com/api/json', 3000),
        ]);

        if (geojs && (geojs.region || geojs.country || geojs.city)) {
          const region = cleanRegionName(geojs.region);
          const country = String(geojs.country || '').slice(0, 60);
          const city = String(geojs.city || '').slice(0, 60);
          geo = {
            city,
            region: region.slice(0, 60),
            country,
            countryCode: String(geojs.country_code || '').slice(0, 8),
            isp: String(geojs.organization_name || geojs.organization || '').slice(0, 80),
            location: formatStateCountry(region, country, city),
          };
        } else if (freeip && (freeip.regionName || freeip.countryName || freeip.cityName)) {
          const region = cleanRegionName(freeip.regionName);
          const country = String(freeip.countryName || '').slice(0, 60);
          const city = String(freeip.cityName || '').slice(0, 60);
          geo = {
            city,
            region: region.slice(0, 60),
            country,
            countryCode: String(freeip.countryCode || '').slice(0, 8),
            isp: String(freeip.asnOrganization || '').slice(0, 80),
            location: formatStateCountry(region, country, city),
          };
        }
      }

      if (geo) {
        try {
          sessionStorage.setItem(GEO_CACHE_KEY, JSON.stringify(geo));
        } catch {}
      }
      return geo;
    })();
  }

  return geoLookupPromise;
}

export async function recordVisit(eventType = 'pageview', label = '') {
  if (typeof window === 'undefined') return;
  if (isAnalyticsExcluded()) return;
  if (eventType === 'pageview') {
    const key = 'fl_visit_recorded';
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, '1');
  }
  const info = detectClientInfo();
  const geo = await resolveVisitorLocation().catch(() => null);
  await addDoc(collection(db, VISITS), {
    eventType,
    sessionId: getSessionId(),
    label: String(label || '').slice(0, 140),
    path: window.location.pathname || '/',
    referrer: (document.referrer || '').slice(0, 300),
    ...info,
    ...(geo || {}),
    createdAt: serverTimestamp(),
  });
}

export function startDurationTracking() {
  if (typeof window === 'undefined' || isAnalyticsExcluded()) return () => {};
  const sessionId = getSessionId();
  let accumulatedMs = 0;
  let visibleSince = document.visibilityState === 'visible' ? Date.now() : null;
  let lastSentSec = 0;

  const getActiveSec = () => {
    const running = visibleSince ? Date.now() - visibleSince : 0;
    return Math.round((accumulatedMs + running) / 1000);
  };

  const flushDuration = () => {
    if (isAnalyticsExcluded()) return;
    const sec = getActiveSec();
    if (sec < 3 || sec - lastSentSec < 3) return;
    lastSentSec = sec;
    addDoc(collection(db, VISITS), {
      eventType: 'session_duration',
      sessionId,
      durationSec: Math.min(sec, 7200),
      path: window.location.pathname || '/',
      createdAt: serverTimestamp(),
    }).catch(() => {});
  };

  const onVisibility = () => {
    if (document.visibilityState === 'hidden') {
      if (visibleSince) {
        accumulatedMs += Date.now() - visibleSince;
        visibleSince = null;
      }
      flushDuration();
    } else if (!visibleSince) {
      visibleSince = Date.now();
    }
  };

  const onPageHide = () => {
    if (visibleSince) {
      accumulatedMs += Date.now() - visibleSince;
      visibleSince = null;
    }
    flushDuration();
  };

  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('pagehide', onPageHide);
  return () => {
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('pagehide', onPageHide);
  };
}

function topEntries(map, limit = 6) {
  return Object.entries(map)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit);
}

function localDateKey(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export async function fetchVisitStats() {
  const snap = await getDocs(
    query(collection(db, VISITS), orderBy('createdAt', 'desc'))
  );
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const sevenDaysAgo = new Date(startOfToday.getTime() - 6 * 86400000);
  const thirtyDaysAgo = new Date(startOfToday.getTime() - 29 * 86400000);

  // Build 14-day bucket map in local timezone
  const dayBuckets = [];
  const dayMap = {};
  for (let i = 13; i >= 0; i--) {
    const d = new Date(startOfToday.getTime() - i * 86400000);
    const key = localDateKey(d);
    const label = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    const entry = { key, label, count: 0 };
    dayBuckets.push(entry);
    dayMap[key] = entry;
  }

  let total = 0;
  let today = 0;
  let last7Days = 0;
  let last30Days = 0;
  let projectOpens = 0;
  let demoOpens = 0;

  const referrerCounts = {};
  const deviceCounts = {};
  const browserCounts = {};
  const osCounts = {};
  const locationCounts = {};
  const countryCounts = {};
  const timezoneCounts = {};
  const projectCounts = {};
  const utmCounts = {};
  const sessionDurations = {};
  const recentEvents = [];

  // First pass: collect max duration per sessionId
  snap.docs.forEach((d) => {
    const data = d.data();
    if (data.eventType === 'session_duration' && data.sessionId) {
      const sec = Number(data.durationSec) || 0;
      if (sec > (sessionDurations[data.sessionId] || 0)) {
        sessionDurations[data.sessionId] = sec;
      }
    }
  });

  snap.docs.forEach((d) => {
    const data = d.data();
    const dt = data.createdAt?.toDate?.() ?? null;
    const eventType = data.eventType || 'pageview';

    if (eventType === 'session_duration') return;

    let host = 'Direct';
    if (data.referrer) {
      try {
        host = new URL(data.referrer).hostname.replace(/^www\./, '');
      } catch {
        host = data.referrer;
      }
    }

    const resolvedLocation =
      data.region || data.country || data.city
        ? formatStateCountry(data.region, data.country, data.city)
        : data.location || '';

    if (recentEvents.length < 40) {
      recentEvents.push({
        id: d.id,
        eventType,
        sessionId: data.sessionId || '',
        durationSec:
          eventType === 'pageview' && data.sessionId
            ? sessionDurations[data.sessionId] || 0
            : 0,
        label: data.label || '',
        host,
        device: data.device || 'Desktop',
        browser: data.browser || 'Unknown',
        os: data.os || 'Unknown',
        screen: data.screen || '',
        location: resolvedLocation,
        city: data.city || '',
        region: data.region || '',
        country: data.country || '',
        isp: data.isp || '',
        timezone: data.timezone || '',
        utmSource: data.utmSource || '',
        createdAt: dt,
      });
    }

    if (eventType === 'project_open') {
      projectOpens += 1;
      if (data.label) {
        projectCounts[data.label] = (projectCounts[data.label] || 0) + 1;
      }
      return;
    }

    if (eventType === 'demo_open') {
      demoOpens += 1;
      return;
    }

    // Pageview metrics
    total += 1;
    if (dt) {
      if (dt >= startOfToday) today += 1;
      if (dt >= sevenDaysAgo) last7Days += 1;
      if (dt >= thirtyDaysAgo) last30Days += 1;
      const dayKey = localDateKey(dt);
      if (dayMap[dayKey]) dayMap[dayKey].count += 1;
    }

    referrerCounts[host] = (referrerCounts[host] || 0) + 1;
    const dev = data.device || 'Unknown';
    deviceCounts[dev] = (deviceCounts[dev] || 0) + 1;
    const br = data.browser || 'Unknown';
    browserCounts[br] = (browserCounts[br] || 0) + 1;
    const os = data.os || 'Unknown';
    osCounts[os] = (osCounts[os] || 0) + 1;
    if (resolvedLocation) {
      locationCounts[resolvedLocation] = (locationCounts[resolvedLocation] || 0) + 1;
    }
    if (data.country) {
      countryCounts[data.country] = (countryCounts[data.country] || 0) + 1;
    }
    if (data.timezone) {
      timezoneCounts[data.timezone] = (timezoneCounts[data.timezone] || 0) + 1;
    }
    if (data.utmSource) {
      const utmKey = data.utmCampaign
        ? `${data.utmSource} / ${data.utmCampaign}`
        : data.utmSource;
      utmCounts[utmKey] = (utmCounts[utmKey] || 0) + 1;
    }
  });

  const durationValues = Object.values(sessionDurations).filter((v) => v > 0);
  const avgDurationSec = durationValues.length
    ? Math.round(durationValues.reduce((a, b) => a + b, 0) / durationValues.length)
    : 0;
  const maxDurationSec = durationValues.length ? Math.max(...durationValues) : 0;

  return {
    total,
    today,
    last7Days,
    last30Days,
    projectOpens,
    demoOpens,
    avgDurationSec,
    maxDurationSec,
    trackedDurationCount: durationValues.length,
    dailySeries: dayBuckets,
    topReferrers: topEntries(referrerCounts, 6),
    devices: topEntries(deviceCounts, 5),
    browsers: topEntries(browserCounts, 5),
    oses: topEntries(osCounts, 5),
    locations: topEntries(locationCounts, 8),
    countries: topEntries(countryCounts, 6),
    timezones: topEntries(timezoneCounts, 6),
    topProjects: topEntries(projectCounts, 6),
    utmCampaigns: topEntries(utmCounts, 6),
    recentEvents,
  };
}

export function uploadToCloudinary(file, onProgress) {
  return new Promise((resolve, reject) => {
    const kind = file.type.startsWith('video/') ? 'video' : 'image';
    const limitMb = MAX_MB[kind];
    if (file.size > limitMb * 1024 * 1024) {
      reject(new Error(`File exceeds ${limitMb} MB limit for ${kind}s.`));
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', CLOUDINARY_PRESET);

    const xhr = new XMLHttpRequest();
    xhr.open(
      'POST',
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD}/${kind}/upload`
    );
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress?.(e.loaded / e.total);
    };
    xhr.onerror = () => reject(new Error('Network error while uploading.'));
    xhr.onload = () => {
      let res = {};
      try {
        res = JSON.parse(xhr.responseText);
      } catch {}
      if (xhr.status >= 200 && xhr.status < 300 && res.secure_url) {
        resolve(
          kind === 'image'
            ? res.secure_url.replace('/upload/', '/upload/f_auto,q_auto/')
            : res.secure_url
        );
      } else {
        reject(new Error(res.error?.message || `Upload failed (${xhr.status})`));
      }
    };
    xhr.send(formData);
  });
}
