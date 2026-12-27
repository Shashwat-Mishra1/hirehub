import { useCallback, useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import useDebounce from '../hooks/useDebounce';
import Pagination from '../components/Pagination';
import StatusBadge from '../components/StatusBadge';
import { getErrorMessage } from '../utils/errors';

export default function AdminUsers() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [searchText, setSearchText] = useState('');
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const search = useDebounce(searchText);

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    const params = { page, limit: 8 };
    if (search) params.search = search;
    if (role) params.role = role;
    api.get('/users', { params })
      .then((res) => {
        setUsers(res.data.data);
        setPagination(res.data.pagination);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [page, search, role]);

  useEffect(() => { load(); }, [load]);

  const update = async (id, changes) => {
    try {
      const res = await api.patch(`/users/${id}`, changes);
      setUsers(users.map((u) => (u._id === id ? res.data.data : u)));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const remove = async (u) => {
    if (!window.confirm(`Delete ${u.name} and all their jobs and applications?`)) return;
    try {
      await api.delete(`/users/${u._id}`);
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div>
      <h1>User management</h1>
      <div className="filters admin-filters">
        <input placeholder="Search name or email" value={searchText} onChange={(e) => { setSearchText(e.target.value); setPage(1); }} />
        <select value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }}>
          <option value="">All roles</option>
          <option value="candidate">Candidates</option>
          <option value="recruiter">Recruiters</option>
          <option value="admin">Admins</option>
        </select>
      </div>

      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">Loading...</p>}
      {!loading && users.length === 0 && <p className="empty">No users found.</p>}

      {!loading && users.map((u) => {
        const isMe = u._id === me._id;
        return (
          <div key={u._id} className="list-row">
            <div>
              <h3>{u.name} {isMe && <span className="muted">(you)</span>}</h3>
              <p className="muted">{u.email}</p>
            </div>
            <div className="row-actions">
              <StatusBadge status={u.isActive === false ? 'closed' : 'open'} />
              <select value={u.role} disabled={isMe} onChange={(e) => update(u._id, { role: e.target.value })}>
                <option value="candidate">candidate</option>
                <option value="recruiter">recruiter</option>
                <option value="admin">admin</option>
              </select>
              <button className="secondary" disabled={isMe} onClick={() => update(u._id, { isActive: u.isActive === false })}>
                {u.isActive === false ? 'Activate' : 'Deactivate'}
              </button>
              <button className="secondary" disabled={isMe} onClick={() => remove(u)}>Delete</button>
            </div>
          </div>
        );
      })}
      <Pagination page={pagination.page} pages={pagination.pages} onChange={setPage} />
    </div>
  );
}