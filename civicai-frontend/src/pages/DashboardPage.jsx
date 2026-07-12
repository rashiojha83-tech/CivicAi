import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell
} from 'recharts';
import './DashboardPage.css';

/* ─── Mock data ────────────────────────────────────────── */
const TOTAL      = 24;
const PENDING    = 15;
const RESOLVED   = 9;

const CATEGORY_DATA = [
  { name: 'Pothole',         count: 9 },
  { name: 'Garbage',         count: 6 },
  { name: 'Water Leakage',   count: 5 },
  { name: 'Streetlight',     count: 4 },
];

const BAR_COLORS = ['#1a56db', '#0ea5e9', '#6366f1', '#8b5cf6'];

const RECENT = [
  { id: '#CIV-024', type: 'Pothole',       severity: 'High',   dept: 'Roads Dept.',    status: 'Pending'  },
  { id: '#CIV-023', type: 'Garbage',       severity: 'Medium', dept: 'Sanitation',     status: 'Pending'  },
  { id: '#CIV-022', type: 'Water Leakage', severity: 'High',   dept: 'Water Authority',status: 'Resolved' },
  { id: '#CIV-021', type: 'Streetlight',   severity: 'Low',    dept: 'Electricity Dept.',status:'Pending' },
  { id: '#CIV-020', type: 'Pothole',       severity: 'Medium', dept: 'Roads Dept.',    status: 'Resolved' },
];

const SEVERITY_BADGE = {
  Low:    'badge-low',
  Medium: 'badge-medium',
  High:   'badge-high',
};

const STATUS_STYLE = {
  Pending:  { color: '#92400e', background: '#fef9c3' },
  Resolved: { color: '#15803d', background: '#dcfce7' },
};

/* ─── Custom tooltip ────────────────────────────────────── */
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: '#fff', border: '1px solid #e5e7eb',
      borderRadius: 6, padding: '8px 14px', fontSize: 13
    }}>
      <strong>{label}</strong>: {payload[0].value} complaints
    </div>
  );
}

/* ─── Component ─────────────────────────────────────────── */
export default function DashboardPage() {
  return (
    <div className="page">
      <div className="container">

        {/* Header */}
        <div className="dashboard-header">
          <h1 className="section-title">Dashboard</h1>
          <p className="section-sub">Overview of all submitted civic complaints.</p>
        </div>

        {/* Stat cards */}
        <div className="stats-grid">
          <div className="stat-card accent-blue">
            <div className="stat-label">Total Complaints</div>
            <div className="stat-value">{TOTAL}</div>
            <div className="stat-sub">All time</div>
          </div>
          <div className="stat-card accent-amber">
            <div className="stat-label">Pending</div>
            <div className="stat-value">{PENDING}</div>
            <div className="stat-sub">Awaiting resolution</div>
          </div>
          <div className="stat-card accent-green">
            <div className="stat-label">Resolved</div>
            <div className="stat-value">{RESOLVED}</div>
            <div className="stat-sub">Successfully closed</div>
          </div>
          <div className="stat-card accent-blue">
            <div className="stat-label">Resolution Rate</div>
            <div className="stat-value">{Math.round((RESOLVED / TOTAL) * 100)}%</div>
            <div className="stat-sub">Of total complaints</div>
          </div>
        </div>

        {/* Charts */}
        <div className="charts-grid">
          {/* Bar chart */}
          <div className="chart-card">
            <div className="chart-title">Complaints by Category</div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart
                data={CATEGORY_DATA}
                margin={{ top: 4, right: 8, left: -16, bottom: 4 }}
                barCategoryGap="35%"
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 12, fill: '#6b7280' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: '#6b7280' }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f0f4f8' }} />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {CATEGORY_DATA.map((_, i) => (
                    <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Pending / Resolved split */}
          <div className="chart-card">
            <div className="chart-title">Status Breakdown</div>
            <div className="split-rows">
              {[
                { label: 'Pending',  val: PENDING,  cls: 'fill-pending' },
                { label: 'Resolved', val: RESOLVED, cls: 'fill-resolved' },
              ].map(({ label, val, cls }) => (
                <div className="split-row" key={label}>
                  <div className="split-info">
                    <span className="split-name">{label}</span>
                    <span className="split-count">{val}</span>
                  </div>
                  <div className="progress-track">
                    <div
                      className={`progress-fill ${cls}`}
                      style={{ width: `${(val / TOTAL) * 100}%` }}
                    />
                  </div>
                  <div className="split-pct">
                    {((val / TOTAL) * 100).toFixed(1)}% of total
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent complaints table */}
        <div className="table-card">
          <div className="table-header">Recent Complaints</div>
          <table className="issue-table" aria-label="Recent complaints">
            <thead>
              <tr>
                <th>ID</th>
                <th>Issue Type</th>
                <th>Severity</th>
                <th>Department</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {RECENT.map((row) => (
                <tr key={row.id}>
                  <td style={{ fontFamily: 'monospace', color: '#6b7280', fontSize: '0.875rem' }}>
                    {row.id}
                  </td>
                  <td style={{ fontWeight: 500 }}>{row.type}</td>
                  <td>
                    <span className={`badge ${SEVERITY_BADGE[row.severity]}`}>
                      {row.severity}
                    </span>
                  </td>
                  <td className="table-dept">{row.dept}</td>
                  <td>
                    <span className="badge" style={{
                      ...STATUS_STYLE[row.status],
                      fontSize: '0.78rem',
                    }}>
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}
