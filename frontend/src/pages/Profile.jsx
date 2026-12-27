import { useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { avatarUrl } from '../utils/format';
import { getErrorMessage } from '../utils/errors';

const Message = ({ msg }) =>
  msg.text ? <p className={msg.type === 'ok' ? 'success' : 'error'}>{msg.text}</p> : null;

export default function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ name: user.name, headline: user.headline || '', company: user.company || '' });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [profileMsg, setProfileMsg] = useState({});
  const [avatarMsg, setAvatarMsg] = useState({});
  const [pwMsg, setPwMsg] = useState({});

  const saveProfile = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setProfileMsg({ type: 'err', text: 'Name is required' });
    try {
      const res = await api.put('/users/profile', form);
      setUser(res.data.data);
      setProfileMsg({ type: 'ok', text: 'Profile updated' });
    } catch (err) {
      setProfileMsg({ type: 'err', text: getErrorMessage(err) });
    }
  };

  const uploadAvatar = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!/\.(jpe?g|png|webp)$/i.test(file.name)) return setAvatarMsg({ type: 'err', text: 'Use a JPG, PNG or WEBP image' });
    if (file.size > 2 * 1024 * 1024) return setAvatarMsg({ type: 'err', text: 'Image must be smaller than 2 MB' });

    const data = new FormData();
    data.append('avatar', file);
    try {
      const res = await api.put('/users/avatar', data);
      setUser(res.data.data);
      setAvatarMsg({ type: 'ok', text: 'Picture updated' });
    } catch (err) {
      setAvatarMsg({ type: 'err', text: getErrorMessage(err) });
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (pw.newPassword.length < 8 || !/[A-Za-z]/.test(pw.newPassword) || !/\d/.test(pw.newPassword)) {
      return setPwMsg({ type: 'err', text: 'New password needs 8+ characters, a letter and a number' });
    }
    try {
      await api.put('/auth/change-password', pw);
      setPw({ currentPassword: '', newPassword: '' });
      setPwMsg({ type: 'ok', text: 'Password changed' });
    } catch (err) {
      setPwMsg({ type: 'err', text: getErrorMessage(err) });
    }
  };

  return (
    <div className="card wide">
      <h1>My profile</h1>
      <p className="muted">{user.email} · {user.role}</p>

      <div className="avatar-row">
        {user.avatar
          ? <img className="avatar" src={avatarUrl(user.avatar)} alt="Your profile" />
          : <div className="avatar placeholder">{user.name[0].toUpperCase()}</div>}
        <label>Change picture (JPG, PNG, WEBP, max 2 MB)
          <input type="file" accept=".jpg,.jpeg,.png,.webp" onChange={uploadAvatar} />
        </label>
      </div>
      <Message msg={avatarMsg} />

      <h2>Details</h2>
      <Message msg={profileMsg} />
      <form onSubmit={saveProfile} noValidate>
        <label>Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <label>Headline<input value={form.headline} onChange={(e) => setForm({ ...form, headline: e.target.value })} placeholder="Final-year B.Tech CSE student" /></label>
        <label>Company<input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} /></label>
        <button type="submit">Save profile</button>
      </form>

      <h2>Change password</h2>
      <Message msg={pwMsg} />
      <form onSubmit={changePassword} noValidate>
        <label>Current password
          <input type="password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} autoComplete="current-password" />
        </label>
        <label>New password
          <input type="password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} autoComplete="new-password" />
        </label>
        <button type="submit">Change password</button>
      </form>
    </div>
  );
}