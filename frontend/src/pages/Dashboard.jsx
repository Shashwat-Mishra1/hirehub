import { useEffect, useState } from 'react';
import {
  Chart as ChartJS, ArcElement, BarElement, CategoryScale, LinearScale,
  LineElement, PointElement, Tooltip, Legend,
} from 'chart.js';
import { Doughnut, Bar, Line } from 'react-chartjs-2';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../utils/errors';

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, LineElement, PointElement, Tooltip, Legend);

const COLORS = ['#1d4ed8', '#16a34a', '#f59e0b', '#dc2626', '#7c3aed', '#0891b2'];
const wholeNumbers = { scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } };

const Tile = ({ label, value }) => (
  <div className="tile"><span className="tile-value">{value ?? 0}</span><span className="muted">{label}</span></div>
);

function MapDoughnut({ title, map }) {
  const entries = Object.entries(map || {});
  return (
    <div className="chart-box">
      <h3>{title}</h3>
      {entries.length === 0 ? <p className="muted">No data yet</p> : (
        <Doughnut data={{
          labels: entries.map(([k]) => k),
          datasets: [{ data: entries.map(([, v]) => v), backgroundColor: COLORS }],
        }} />
      )}
    </div>
  );
}

function Trend({ trend }) {
  return (
    <div className="chart-box">
      <h3>Applications per month</h3>
      {!trend || trend.length === 0 ? <p className="muted">No data yet</p> : (
        <Line options={wholeNumbers} data={{
          labels: trend.map((t) => t._id),
          datasets: [{ label: 'Applications', data: trend.map((t) => t.count), borderColor: '#1d4ed8', backgroundColor: '#1d4ed8' }],
        }} />
      )}
    </div>
  );
}

function TopJobs({ topJobs }) {
  return (
    <div className="chart-box">
      <h3>Top jobs by applicants</h3>
      {!topJobs || topJobs.length === 0 ? <p className="muted">No data yet</p> : (
        <Bar options={wholeNumbers} data={{
          labels: topJobs.map((j) => j.title),
          datasets: [{ label: 'Applicants', data: topJobs.map((j) => j.applicants), backgroundColor: '#16a34a' }],
        }} />
      )}
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/dashboard/stats')
      .then((res) => setStats(res.data.data))
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!stats) return <p className="muted">Loading dashboard...</p>;

  return (
    <div>
      <h1>Welcome, {user.name}</h1>
      <p className="muted">Your {user.role} dashboard</p>

      <div className="tiles">
        {user.role === 'candidate' && <Tile label="Applications" value={stats.totalApplications} />}
        {user.role === 'recruiter' && (
          <>
            <Tile label="Total jobs" value={stats.totalJobs} />
            <Tile label="Open jobs" value={stats.openJobs} />
            <Tile label="Closed jobs" value={stats.closedJobs} />
            <Tile label="Applications" value={stats.totalApplications} />
          </>
        )}
        {user.role === 'admin' && (
          <>
            <Tile label="Users" value={stats.totalUsers} />
            <Tile label="Jobs" value={stats.totalJobs} />
            <Tile label="Open jobs" value={stats.openJobs} />
            <Tile label="Applications" value={stats.totalApplications} />
          </>
        )}
      </div>

      <div className="charts">
        <MapDoughnut title="Applications by status" map={stats.byStatus} />
        <Trend trend={stats.trend} />
        {user.role === 'recruiter' && <TopJobs topJobs={stats.topJobs} />}
        {user.role === 'admin' && <MapDoughnut title="Users by role" map={stats.usersByRole} />}
      </div>
    </div>
  );
}