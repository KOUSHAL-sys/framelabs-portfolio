import { useState } from 'react';
import { EyeOff, RefreshCw } from 'lucide-react';
import {
  isAnalyticsExcluded,
  setAnalyticsExcluded,
} from '../lib/contentService.js';

function formatDuration(sec) {
  if (!sec || sec <= 0) return '—';
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return s > 0 ? `${m}m ${s}s` : `${m}m`;
}

function BreakdownCard({ title, items, totalBase, emptyText = 'No data yet' }) {
  const maxVal = items.length ? Math.max(...items.map(([, c]) => c), 1) : 1;
  return (
    <div className="analytics-card">
      <h3 className="analytics-card__title">{title}</h3>
      {items.length === 0 ? (
        <p className="analytics-empty">{emptyText}</p>
      ) : (
        <ul className="analytics-bars">
          {items.map(([label, count]) => {
            const pct = Math.round((count / Math.max(totalBase || maxVal, 1)) * 100);
            const width = Math.max(6, Math.round((count / maxVal) * 100));
            return (
              <li key={label} className="analytics-bar-row">
                <div className="analytics-bar-row__meta">
                  <span title={label}>{label}</span>
                  <span>
                    {count}
                    {totalBase ? ` (${pct}%)` : ''}
                  </span>
                </div>
                <div className="analytics-bar-track">
                  <div
                    className="analytics-bar-fill"
                    style={{ width: `${width}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default function AnalyticsDashboard({ stats, requestsCount, onRefresh }) {
  const [eventFilter, setEventFilter] = useState('all');
  const [refreshing, setRefreshing] = useState(false);
  const [excluded, setExcluded] = useState(isAnalyticsExcluded);

  const toggleExclude = () => {
    const next = !excluded;
    setAnalyticsExcluded(next);
    setExcluded(next);
  };

  if (!stats) {
    return (
      <section className="admin-panel">
        <p style={{ margin: 0, color: 'var(--ink-light-muted)' }}>
          Loading analytics…
        </p>
      </section>
    );
  }

  const maxDay = Math.max(...stats.dailySeries.map((d) => d.count), 1);
  const convRate = stats.total
    ? ((requestsCount / stats.total) * 100).toFixed(1)
    : '0.0';

  const filteredEvents =
    eventFilter === 'all'
      ? stats.recentEvents
      : stats.recentEvents.filter((e) => e.eventType === eventFilter);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className="analytics-wrap">
      <div className="analytics-head">
        <div>
          <h2 className="display" style={{ margin: 0 }}>
            Analytics Overview
          </h2>
          <p style={{ margin: '4px 0 0', color: 'var(--ink-light-muted)', fontSize: '0.88rem' }}>
            Traffic, sources, devices, visitor locations (State / Country), and project engagement on frame-labs.in
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn btn--sm ${excluded ? 'btn--orange' : 'btn--outline-light'}`}
            onClick={toggleExclude}
          >
            <EyeOff size={14} />
            <span>
              {excluded ? 'My device excluded' : 'Exclude my device'}
            </span>
          </button>
          <button
            type="button"
            className="btn btn--outline-light btn--sm"
            disabled={refreshing}
            onClick={handleRefresh}
          >
            <RefreshCw size={14} />
            <span>{refreshing ? 'Refreshing…' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="analytics-kpis">
        <div className="admin-stat">
          <span>Total visits</span>
          <strong>{stats.total}</strong>
          <small>Unique sessions</small>
        </div>
        <div className="admin-stat">
          <span>Today</span>
          <strong>{stats.today}</strong>
          <small>Last 7 days: {stats.last7Days}</small>
        </div>
        <div className="admin-stat">
          <span>Last 30 days</span>
          <strong>{stats.last30Days}</strong>
          <small>Active window</small>
        </div>
        <div className="admin-stat">
          <span>Project opens</span>
          <strong>{stats.projectOpens}</strong>
          <small>Demo clicks: {stats.demoOpens}</small>
        </div>
        <div className="admin-stat">
          <span>Avg. time on site</span>
          <strong>{formatDuration(stats.avgDurationSec)}</strong>
          <small>
            {stats.maxDurationSec
              ? `Longest: ${formatDuration(stats.maxDurationSec)}`
              : 'Tracking new visits'}
          </small>
        </div>
        <div className="admin-stat">
          <span>Lead conversion</span>
          <strong>{convRate}%</strong>
          <small>{requestsCount} total requests</small>
        </div>
      </div>

      {/* 14-Day Daily Traffic Chart */}
      <div className="analytics-card">
        <div className="analytics-card__head">
          <h3 className="analytics-card__title" style={{ margin: 0 }}>
            Daily Visits (Last 14 Days)
          </h3>
          <span style={{ fontSize: '0.78rem', color: 'var(--ink-light-muted)' }}>
            Peak: {maxDay} {maxDay === 1 ? 'visit' : 'visits'}
          </span>
        </div>
        <div className="analytics-chart" role="img" aria-label="14-day daily visits chart">
          {stats.dailySeries.map((day) => {
            const h = Math.max(4, Math.round((day.count / maxDay) * 100));
            return (
              <div key={day.key} className="analytics-col" title={`${day.label}: ${day.count} visits`}>
                <span className="analytics-col__val">{day.count || ''}</span>
                <div className="analytics-col__track">
                  <div
                    className="analytics-col__bar"
                    style={{ height: `${day.count ? h : 3}%`, opacity: day.count ? 1 : 0.2 }}
                  />
                </div>
                <span className="analytics-col__lbl">{day.label.split(' ')[1]}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Breakdowns Grid */}
      <div className="analytics-grid">
        <BreakdownCard
          title="Visitor Locations (State / Country)"
          items={stats.locations}
          totalBase={stats.total}
          emptyText="No post-update visits with state data yet"
        />
        <BreakdownCard
          title="Countries"
          items={stats.countries}
          totalBase={stats.total}
          emptyText="No post-update visits with country data yet"
        />
        <BreakdownCard
          title="Traffic Sources (Referrers)"
          items={stats.topReferrers}
          totalBase={stats.total}
        />
        <BreakdownCard
          title="Most Viewed Projects"
          items={stats.topProjects}
          totalBase={stats.projectOpens}
          emptyText="No project clicks recorded yet"
        />
        <BreakdownCard
          title="Devices"
          items={stats.devices}
          totalBase={stats.total}
        />
        <BreakdownCard
          title="Browsers"
          items={stats.browsers}
          totalBase={stats.total}
        />
        <BreakdownCard
          title="Operating Systems"
          items={stats.oses}
          totalBase={stats.total}
        />
        <BreakdownCard
          title="Visitor Timezones (Legacy & Fallback)"
          items={stats.timezones}
          totalBase={stats.total}
        />
      </div>

      {stats.utmCampaigns.length > 0 && (
        <BreakdownCard
          title="UTM Sources & Campaigns"
          items={stats.utmCampaigns}
          totalBase={stats.total}
        />
      )}

      {/* Recent Activity Log */}
      <div className="analytics-card">
        <div className="analytics-card__head">
          <h3 className="analytics-card__title" style={{ margin: 0 }}>
            Recent Activity ({filteredEvents.length})
          </h3>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {[
              ['all', 'All'],
              ['pageview', 'Pageviews'],
              ['project_open', 'Project clicks'],
              ['demo_open', 'Demo opens'],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`chip ${eventFilter === key ? 'is-active' : ''}`}
                style={{ padding: '5px 12px', fontSize: '0.78rem' }}
                onClick={() => setEventFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {filteredEvents.length === 0 ? (
          <p className="analytics-empty">No events in this filter yet.</p>
        ) : (
          <div className="analytics-table-wrap">
            <table className="analytics-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Event</th>
                  <th>Detail / Source</th>
                  <th>Time Stayed</th>
                  <th>Device &amp; Browser</th>
                  <th>Location</th>
                </tr>
              </thead>
              <tbody>
                {filteredEvents.map((ev) => {
                  const fallbackTz =
                    ev.timezone === 'Asia/Calcutta' || ev.timezone === 'Asia/Kolkata'
                      ? 'India · old visit (no state)'
                      : ev.timezone || '—';
                  const subDetails = [
                    ev.city && ev.city.toLowerCase() !== (ev.region || '').toLowerCase()
                      ? ev.city
                      : '',
                    ev.isp,
                  ]
                    .filter(Boolean)
                    .join(' · ');
                  return (
                    <tr key={ev.id}>
                      <td>
                        {ev.createdAt
                          ? ev.createdAt.toLocaleString(undefined, {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : '—'}
                      </td>
                      <td>
                        <span className={`ev-badge ev-badge--${ev.eventType}`}>
                          {ev.eventType === 'pageview'
                            ? 'Visit'
                            : ev.eventType === 'project_open'
                              ? 'Project'
                              : 'Demo'}
                        </span>
                      </td>
                      <td>
                        {ev.label ? (
                          <strong>{ev.label}</strong>
                        ) : (
                          <span>
                            {ev.host}
                            {ev.utmSource ? ` · utm:${ev.utmSource}` : ''}
                          </span>
                        )}
                      </td>
                      <td>
                        {ev.eventType === 'pageview'
                          ? formatDuration(ev.durationSec)
                          : '—'}
                      </td>
                      <td>
                        {ev.device} · {ev.browser} ({ev.os})
                        {ev.screen ? ` · ${ev.screen}` : ''}
                      </td>
                      <td title={ev.timezone || undefined}>
                        {ev.location ? (
                          <div>
                            <strong>{ev.location}</strong>
                            {subDetails && (
                              <div style={{ fontSize: '0.74rem', color: 'var(--ink-light-muted)' }}>
                                {subDetails}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span style={{ color: 'var(--ink-light-muted)' }}>{fallbackTz}</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
