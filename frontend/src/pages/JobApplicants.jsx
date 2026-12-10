import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/axios';
import Pagination from '../components/Pagination';
import StatusBadge from '../components/StatusBadge';
import { downloadResume } from '../utils/download';
import { formatDate } from '../utils/format';
import { getErrorMessage } from '../utils/errors';

const NEXT = ['shortlisted', 'interview', 'offered', 'rejected'];

export default function JobApplicants() {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/jobs/${id}`).then((res) => setJob(res.data.data)).catch(() => {});
  }, [id]);

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    const params = { page, limit: 5 };
    if (status) params.status = status;
    api.get(`/jobs/${id}/applications`, { params })
      .then((res) => {
        setItems(res.data.data);
        setPagination(res.data.pagination);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id, page, status]);

  useEffect(() => { load(); }, [load]);

  const changeStatus = async (app, newStatus) => {
    if (!newStatus) return;
    try {
      const res = await api.patch(`/applications/${app._id}/status`, { status: newStatus });
      setItems(items.map((a) => (a._id === app._id ? { ...a, status: res.data.data.status } : a)));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const download = async (app) => {
    try {
      await downloadResume(app._id);
    } catch {
      setError('Could not download the resume');
    }
  };

  return (
    <div>
      <Link to="/recruiter/jobs">&larr; My jobs</Link>
      <h1>Applicants{job && `: ${job.title}`}</h1>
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
      {!loading && items.length === 0 && <p className="empty">No applicants found.</p>}

      {!loading && items.map((app) => (
        <div key={app._id} className="list-row">
          <div>
            <h3>{app.candidate ? app.candidate.name : 'Deleted user'}</h3>
            <p className="muted">{app.candidate && app.candidate.email} · Applied {formatDate(app.createdAt)}</p>
            {app.coverLetter && <p className="cover">{app.coverLetter}</p>}
          </div>
          <div className="row-actions">
            <StatusBadge status={app.status} />
            <button className="secondary" onClick={() => download(app)}>Resume</button>
            {app.status !== 'withdrawn' && (
              <select value="" onChange={(e) => changeStatus(app, e.target.value)}>
                <option value="">Change status...</option>
                {NEXT.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            )}
          </div>
        </div>
      ))}
      <Pagination page={pagination.page} pages={pagination.pages} onChange={setPage} />
    </div>
  );
}