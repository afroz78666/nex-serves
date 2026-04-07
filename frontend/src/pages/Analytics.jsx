import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const COLORS = ['#6c63ff', '#25d366', '#f59e0b', '#8b83ff'];
const CHANNEL_LABELS = { phone: '📞 Phone', whatsapp: '💬 WhatsApp', email: '📧 Email', web: '🌐 Web' };

function ChartCard({ title, children, style }) {
  return (
    <div className="chart-container" style={style}>
      <div className="chart-title">{title}</div>
      {children}
    </div>
  );
}

function StatBig({ label, value, icon, color }) {
  return (
    <div className="stat-card" style={{ textAlign: 'center' }}>
      <div style={{ fontSize: 32, marginBottom: 8 }}>{icon}</div>
      <div className="stat-value" style={{ color, fontSize: 32 }}>{value}</div>
      <div className="stat-label" style={{ marginTop: 6 }}>{label}</div>
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-default)', borderRadius: 8, padding: '10px 14px', fontSize: 13 }}>
      <p style={{ fontWeight: 700, marginBottom: 6 }}>{label}</p>
      {payload.map((e, i) => (
        <p key={i} style={{ color: e.color }}>{e.name}: {e.name === 'revenue' ? `₹${e.value?.toLocaleString('en-IN')}` : e.value}</p>
      ))}
    </div>
  );
};

export default function Analytics() {
  const [summary, setSummary] = useState(null);
  const [daily, setDaily] = useState([]);
  const [channels, setChannels] = useState([]);
  const [topCustomers, setTopCustomers] = useState([]);
  const [days, setDays] = useState(7);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      axios.get('/api/analytics/summary'),
      axios.get(`/api/analytics/daily?days=${days}`),
      axios.get('/api/analytics/channels'),
      axios.get('/api/analytics/top-customers'),
    ]).then(([s, d, c, tc]) => {
      setSummary(s.data);
      setDaily(d.data);
      setChannels(c.data);
      setTopCustomers(tc.data);
    }).finally(() => setLoading(false));
  }, [days]);

  if (loading) {
    return <div className="page-container"><div className="loading-page"><div className="loading-spinner" /><p>Loading analytics...</p></div></div>;
  }

  const pieData = channels.map(c => ({ name: CHANNEL_LABELS[c.channel] || c.channel, value: c.count }));

  return (
    <div className="page-container">
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h1>📊 Analytics Dashboard</h1>
          <p>Business insights and performance metrics</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {[7, 14, 30].map(d => (
            <button key={d} className={`filter-chip ${days === d ? 'active' : ''}`} onClick={() => setDays(d)}>
              {d} Days
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      {summary && (
        <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(160px,1fr))', marginBottom: 32 }}>
          <StatBig label="Total Orders" value={summary.totalOrders} icon="📦" color="var(--brand-primary)" />
          <StatBig label="Today's Orders" value={summary.todayOrders} icon="📅" color="#8b83ff" />
          <StatBig label="Total Revenue" value={`₹${(summary.totalRevenue/1000).toFixed(0)}K`} icon="💰" color="#f59e0b" />
          <StatBig label="Today Revenue" value={`₹${summary.todayRevenue?.toLocaleString('en-IN')}`} icon="📈" color="#10b981" />
          <StatBig label="Pending Orders" value={summary.pendingOrders} icon="⏳" color="#f97316" />
          <StatBig label="Billed Orders" value={summary.byStatus.billed} icon="🧾" color="#25d366" />
        </div>
      )}

      {/* Charts Row 1 */}
      <div className="grid-2" style={{ marginBottom: 24 }}>
        <ChartCard title={`📦 Daily Orders (Last ${days} Days)`}>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={daily} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="label" tick={{ fill: '#9ba3c0', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#9ba3c0', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="phone" name="Phone" fill="#06b6d4" radius={[4,4,0,0]} />
              <Bar dataKey="whatsapp" name="WhatsApp" fill="#25d366" radius={[4,4,0,0]} />
              <Bar dataKey="email" name="Email" fill="#f59e0b" radius={[4,4,0,0]} />
              <Bar dataKey="web" name="Web" fill="#8b83ff" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="💰 Daily Revenue (₹)">
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={daily} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="label" tick={{ fill: '#9ba3c0', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#9ba3c0', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/1000).toFixed(0)}K`} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="revenue" name="revenue" stroke="#6c63ff" strokeWidth={3} dot={{ fill: '#6c63ff', r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Charts Row 2 */}
      <div className="grid-2" style={{ marginBottom: 24 }}>
        <ChartCard title="📡 Orders by Channel">
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <ResponsiveContainer width="50%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={3}>
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v, n) => [v, n]} contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-default)', borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ flex: 1 }}>
              {channels.map((c, i) => (
                <div key={c.channel} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                  <div style={{ width: 10, height: 10, borderRadius: 3, background: COLORS[i], flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{CHANNEL_LABELS[c.channel]}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{c.count} orders · ₹{c.revenue?.toLocaleString('en-IN')}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </ChartCard>

        <ChartCard title="🏆 Top Customers">
          <div style={{ overflow: 'auto', maxHeight: 240 }}>
            {topCustomers.slice(0, 8).map((c, i) => (
              <div key={c.phone} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                <div style={{
                  width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
                  background: `linear-gradient(135deg, ${COLORS[i % COLORS.length]}, ${COLORS[(i+1) % COLORS.length]})`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700
                }}>
                  {i + 1}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }} className="truncate">{c.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    {c.orders} orders · ₹{c.revenue?.toLocaleString('en-IN')}
                  </div>
                </div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#f59e0b' }}>#{i + 1}</div>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>

      {/* Order Status Breakdown */}
      {summary && (
        <ChartCard title="📋 Order Status Distribution">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
            {[
              { key: 'new', label: 'New', color: '#6c63ff', icon: '🆕' },
              { key: 'in-progress', label: 'In Progress', color: '#f97316', icon: '⚙️' },
              { key: 'completed', label: 'Completed', color: '#10b981', icon: '✅' },
              { key: 'billed', label: 'Billed', color: '#f59e0b', icon: '💰' },
            ].map(s => {
              const count = summary.byStatus[s.key] || 0;
              const pct = summary.totalOrders ? Math.round((count / summary.totalOrders) * 100) : 0;
              return (
                <div key={s.key} style={{ textAlign: 'center', padding: '20px 12px', background: `${s.color}0d`, borderRadius: 12, border: `1px solid ${s.color}22` }}>
                  <div style={{ fontSize: 28, marginBottom: 8 }}>{s.icon}</div>
                  <div style={{ fontSize: 32, fontWeight: 800, color: s.color, fontFamily: 'Outfit' }}>{count}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{s.label}</div>
                  <div style={{ marginTop: 10, height: 4, borderRadius: 2, background: 'var(--border-subtle)', overflow: 'hidden' }}>
                    <div style={{ width: `${pct}%`, height: '100%', background: s.color, borderRadius: 2, transition: 'width 0.8s ease' }} />
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{pct}%</div>
                </div>
              );
            })}
          </div>
        </ChartCard>
      )}
    </div>
  );
}
