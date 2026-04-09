import { Link, useNavigate } from 'react-router-dom';
import './Navbar.css';

const Navbar = () => {
  const navigate = useNavigate();
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login'; // Force full unmount to clear state
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ 
            background: 'linear-gradient(to right, var(--primary-color), var(--secondary-color))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            fontWeight: 900,
            fontSize: '2.5rem',
            letterSpacing: '-1.5px'
          }}>✨ Gatherly</span>
        </Link>
      </div>
      <ul className="navbar-links">
        <li><Link to="/">Home</Link></li>
        <li><Link to="/events">Events</Link></li>
        <li><Link to="/bookings">Bookings</Link></li>
        <li><Link to="/dashboard">Dashboard</Link></li>
        {user ? (
          <li style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginLeft: '1rem' }}>
            <span style={{ fontWeight: 600, color: 'var(--primary-color)' }}>Hey, {user.name?.split(' ')[0]}!</span>
            <button onClick={handleLogout} className="btn-secondary" style={{ padding: '0.4rem 1rem' }}>Logout</button>
          </li>
        ) : (
          <li><Link to="/login" className="btn-primary">Login</Link></li>
        )}
      </ul>
    </nav>
  );
};

export default Navbar;
