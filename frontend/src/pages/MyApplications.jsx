import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import Pagination from '../components/Pagination';
import StatusBadge from '../components/StatusBadge';
import { formatDate } from '../utils/format';
import { getErrorMessage } from '../utils/errors';

export default function MyApplications() {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    const params = { page, limit: 5 };
    if (status) params.status = status;
    api.get('/applications/mine', { params })
      .then((res) => {
        setItems(res.data.data);
        setPagination(res.data.pagination);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [page, status]);

  useEffect(() => { load(); }, [load]);

  const withdraw = async (id) => {
    if (!window.confirm('Withdraw this application?')) return;
    try {
      await api.delete(`/applications/${id}`);
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div>
      <h1>My applications</h1>
      <div className="filters one-filter">
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All statuses</option>
          {['applied', 'shortlisted', 'interview', 'offered', 'rejected', 'withdrawn'].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">Loading...</p>}
      {!loading && items.length === 0 && (
        <p className="empty">No applications yet. <Link to="/jobs">Browse jobs</Link></p>
      )}

      {!loading && items.map((app) => (
        <div key={app._id} className="list-row">
          <div>
            <h3>{app.job ? <Link to={`/jobs/${app.job._id}`}>{app.job.title}</Link> : 'Job removed'}</h3>
            <p className="muted">
              {app.job && `${app.job.company} · `}Applied on {formatDate(app.createdAt)}
            </p>
          </div>
          <div className="row-actions">
            <StatusBadge status={app.status} />
            {app.status !== 'withdrawn' && app.status !== 'rejected' && (
              <button className="secondary" onClick={() => withdraw(app._id)}>Withdraw</button>
            )}
          </div>
        </div>
      ))}
      <Pagination page={pagination.page} pages={pagination.pages} onChange={setPage} />
    </div>
  );
}