import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      <header className="navbar">
        <div className="container nav-inner">
          <Link to="/jobs" className="brand">HireHub</Link>
          <nav className="nav-links">
            {user && <NavLink to="/profile">Profile</NavLink>}
{user && user.role === 'admin' && <NavLink to="/admin/users">Users</NavLink>}
  <NavLink to="/jobs">Jobs</NavLink>
  {user && <NavLink to="/dashboard">Dashboard</NavLink>}
  {user && user.role === 'candidate' && <NavLink to="/my-applications">My applications</NavLink>}
  {user && (user.role === 'recruiter' || user.role === 'admin') && (
    <>
      <NavLink to="/recruiter/jobs">My jobs</NavLink>
      <NavLink to="/recruiter/jobs/new">Post a job</NavLink>
    </>
  )}
</nav>
          <div className="nav-user">
            {user ? (
              <>
                <span>{user.name} ({user.role})</span>
                <button className="secondary" onClick={handleLogout}>Log out</button>
              </>
            ) : (
              <>
                <Link to="/login">Log in</Link>
                <Link to="/register">Register</Link>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="container">
        <Outlet />   {/* the current page appears here */}
      </main>
    </>
  );
}