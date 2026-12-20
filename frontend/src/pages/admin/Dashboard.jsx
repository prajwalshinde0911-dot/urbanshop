import { useEffect, useState } from 'react';
import { getSummary } from '../../api/admin';

function Bars({ data, labelKey, valueKey }) {
  if (!data || data.length === 0) return <p className="muted">No data yet. It fills in as visitors use the site.</p>;
  const max = Math.max(...data.map((d) => d[valueKey]), 1);
  return (
    <div>
      {data.map((d, i) => (
        <div key={i} className="bar-row">
          <span className="bar-label" title={d[labelKey]}>{d[labelKey]}</span>
          <div className="bar-track">
            <div className="bar-fill" style={{ width: `${(d[valueKey] / max) * 100}%` }} />
          </div>
          <span className="bar-value">{d[valueKey]}</span>
        </div>
      ))}
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    getSummary().then(setData).catch(() => setError(true));
  }, []);

  if (error) return <p className="empty-state">Could not load analytics.</p>;
  if (!data) return <p className="loading-state">Loading dashboard...</p>;

  const stats = [
    { label: 'Registered users', value: data.total_users },
    { label: 'Page views', value: data.page_views },
    { label: 'Product views', value: data.product_views },
    { label: 'Reseller clicks', value: data.reseller_clicks, highlight: true },
  ];

  return (
    <div>
      <div className="admin-head">
        <h1>Dashboard</h1>
        <span className="muted">{data.total_events} tracked events in total</span>
      </div>

      <div className="stat-grid">
        {stats.map((s) => (
          <div key={s.label} className={`stat-card ${s.highlight ? 'highlight' : ''}`}>
            <p className="stat-label">{s.label}</p>
            <p className="stat-value">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="panel-grid">
        <div className="panel key">
          <h3>Reseller link clicks per product</h3>
          <Bars data={data.clicks_per_product} labelKey="title" valueKey="clicks" />
        </div>
        <div className="panel">
          <h3>Most viewed products</h3>
          <Bars data={data.most_viewed_products} labelKey="title" valueKey="views" />
        </div>
        <div className="panel">
          <h3>Visitors / page views over time</h3>
          <Bars data={data.views_over_time.slice(-14)} labelKey="date" valueKey="count" />
        </div>
        <div className="panel">
          <h3>New signups over time</h3>
          <Bars data={data.signups_over_time.slice(-14)} labelKey="date" valueKey="count" />
        </div>
        <div className="panel">
          <h3>Top categories by interest</h3>
          <Bars data={data.top_categories} labelKey="name" valueKey="count" />
        </div>
        <div className="panel">
          <h3>Top locations by interest</h3>
          <Bars data={data.top_locations} labelKey="name" valueKey="count" />
        </div>
      </div>
    </div>
  );
}