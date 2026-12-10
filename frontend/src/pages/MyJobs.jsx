import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import StatusBadge from '../components/StatusBadge';
import { getErrorMessage } from '../utils/errors';

export default function MyJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/jobs/mine')
      .then((res) => setJobs(res.data.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const remove = async (id) => {
    if (!window.confirm('Delete this job?')) return;
    try {
      await api.delete(`/jobs/${id}`);
      setJobs(jobs.filter((j) => j._id !== id));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div>
      <div className="page-head">
        <h1>My jobs</h1>
        <Link className="button-link" to="/recruiter/jobs/new">+ Post a job</Link>
      </div>
      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">Loading...</p>}
      {!loading && jobs.length === 0 && <p className="empty">You have not posted any jobs yet.</p>}

      {jobs.map((job) => (
        <div key={job._id} className="list-row">
          <div>
            <h3><Link to={`/jobs/${job._id}`}>{job.title}</Link></h3>
            <p className="muted">{job.company} · {job.location}</p>
          </div>
          <div className="row-actions">
            <StatusBadge status={job.status} />
            <Link to={`/recruiter/jobs/${job._id}/applicants`}>Applicants</Link>
            <Link to={`/recruiter/jobs/${job._id}/edit`}>Edit</Link>
            <button className="secondary" onClick={() => remove(job._id)}>Delete</button>
          </div>
        </div>
      ))}
    </div>
  );
}