import { useState, useEffect } from 'react';
import api from '../api';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get('/admin/dashboard');
        setStats(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Access Denied');
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="page dashboard-page">
      <div className="page-header">
        <h2>Dashboard Overview</h2>
      </div>
      
      {error ? (
        <div style={{ padding: '2rem', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--secondary-color)', borderRadius: '1rem' }}>
          <h3>Error Loading Data</h3>
          <p>{error}</p>
        </div>
      ) : stats ? (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value">{stats.totalUsers}</div>
            <div className="stat-label">Total Users</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.totalBookings}</div>
            <div className="stat-label">Total Bookings</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.totalEvents}</div>
            <div className="stat-label">Total Events</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">${stats.totalRevenue}</div>
            <div className="stat-label">Total Revenue</div>
          </div>
        </div>
      ) : (
        <p>Loading dashboard metrics...</p>
      )}
    </div>
  );
};

export default Dashboard;
