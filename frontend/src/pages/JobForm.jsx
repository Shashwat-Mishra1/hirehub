import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../utils/errors';

const empty = {
  title: '', company: '', location: '', type: 'full-time', category: '', skills: '',
  experienceMin: '', salaryMin: '', salaryMax: '', deadline: '', status: 'open', description: '',
};

export default function JobForm() {
  const { id } = useParams();                    // present when editing
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form, setForm] = useState({ ...empty, company: user.company || '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    api.get(`/jobs/${id}`)
      .then((res) => {
        const j = res.data.data;
        setForm({
          title: j.title, company: j.company, location: j.location, type: j.type,
          category: j.category || '', skills: j.skills.join(', '),
          experienceMin: j.experienceMin ?? '', salaryMin: j.salaryMin ?? '', salaryMax: j.salaryMax ?? '',
          deadline: j.deadline ? j.deadline.slice(0, 10) : '', status: j.status, description: j.description,
        });
      })
      .catch((err) => setError(getErrorMessage(err)));
  }, [id, isEdit]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.title.trim() || !form.company.trim() || !form.location.trim() || !form.description.trim()) {
      return setError('Title, company, location and description are required');
    }
    if (form.salaryMin !== '' && form.salaryMax !== '' && Number(form.salaryMax) < Number(form.salaryMin)) {
      return setError('Maximum salary cannot be less than minimum salary');
    }

    const payload = {
      title: form.title.trim(),
      company: form.company.trim(),
      location: form.location.trim(),
      type: form.type,
      status: form.status,
      description: form.description.trim(),
      skills: form.skills.split(',').map((s) => s.trim()).filter(Boolean),
    };
    if (form.category.trim()) payload.category = form.category.trim();
    if (form.experienceMin !== '') payload.experienceMin = Number(form.experienceMin);
    if (form.salaryMin !== '') payload.salaryMin = Number(form.salaryMin);
    if (form.salaryMax !== '') payload.salaryMax = Number(form.salaryMax);
    if (form.deadline) payload.deadline = form.deadline;

    setSubmitting(true);
    try {
      if (isEdit) await api.put(`/jobs/${id}`, payload);
      else await api.post('/jobs', payload);
      navigate('/recruiter/jobs');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="card wide" onSubmit={handleSubmit} noValidate>
      <h1>{isEdit ? 'Edit job' : 'Post a job'}</h1>
      {error && <p className="error">{error}</p>}

      <label>Job title<input name="title" value={form.title} onChange={handleChange} /></label>
      <div className="form-grid">
        <label>Company<input name="company" value={form.company} onChange={handleChange} /></label>
        <label>Location<input name="location" value={form.location} onChange={handleChange} /></label>
        <label>Type
          <select name="type" value={form.type} onChange={handleChange}>
            {['full-time', 'part-time', 'internship', 'contract', 'remote'].map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </label>
        <label>Category<input name="category" value={form.category} onChange={handleChange} placeholder="Engineering" /></label>
        <label>Min experience (years)<input type="number" min="0" name="experienceMin" value={form.experienceMin} onChange={handleChange} /></label>
        <label>Application deadline<input type="date" name="deadline" value={form.deadline} onChange={handleChange} /></label>
        <label>Min salary<input type="number" min="0" name="salaryMin" value={form.salaryMin} onChange={handleChange} /></label>
        <label>Max salary<input type="number" min="0" name="salaryMax" value={form.salaryMax} onChange={handleChange} /></label>
      </div>
      <label>Skills (comma separated)<input name="skills" value={form.skills} onChange={handleChange} placeholder="react, node.js, mongodb" /></label>
      {isEdit && (
        <label>Status
          <select name="status" value={form.status} onChange={handleChange}>
            <option value="open">open</option>
            <option value="closed">closed</option>
          </select>
        </label>
      )}
      <label>Description<textarea name="description" rows="6" value={form.description} onChange={handleChange} /></label>

      <button type="submit" disabled={submitting}>{submitting ? 'Saving...' : isEdit ? 'Save changes' : 'Post job'}</button>
    </form>
  );
}