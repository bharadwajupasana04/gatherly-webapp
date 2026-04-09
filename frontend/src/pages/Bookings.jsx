import { useState, useEffect } from 'react';
import api from '../api';

const HALL_DATA = {
  'Grand Party Hall': { desc: 'Premium event space for huge parties', capacity: 300, price: 500, type: 'Party Hall' },
  'Riverside Convention Center': { desc: 'Corporate events and conventions', capacity: 1000, price: 1200, type: 'Convention Center' },
  'Cozy Host Studio': { desc: 'Small intimate events and meetings', capacity: 20, price: 50, type: 'Host Studio' },
  'Digital Workshop Room': { desc: 'Features massive screens and high speed internet', capacity: 50, price: 100, type: 'Meeting Room' },
  'Tennis Court A': { desc: 'Outdoor hard court for sports', capacity: 4, price: 20, type: 'Sports Facility' }
};

const Bookings = () => {
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [availableHalls, setAvailableHalls] = useState([]);
  const [myBookings, setMyBookings] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);

  const fetchMyBookings = async () => {
    try {
      const { data } = await api.get('/bookings/mybookings');
      setMyBookings(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchMyBookings();
  }, []);

  const handleSearch = async () => {
    if (!date || !startTime || !endTime) return alert("Please select date and time bounds");
    try {
      const { data } = await api.get(`/bookings/available-resources?date=${date}&startTime=${startTime}&endTime=${endTime}`);
      setAvailableHalls(data);
      setHasSearched(true);
    } catch (err) {
      console.error(err);
      alert('Error fetching availability');
    }
  };

  const handleBook = async (resource) => {
    try {
      await api.post('/bookings', {
        resource,
        date,
        startTime,
        endTime
      });
      alert(`Successfully booked ${resource}!`);
      handleSearch(); // refresh
      fetchMyBookings();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to book');
    }
  };

  return (
    <div className="page bookings-page">
      <div className="page-header">
        <h2>Book a Resource</h2>
      </div>
      <div className="booking-container">
        
        {/* Search Sidebar */}
        <div className="booking-sidebar">
          <h3>Find Available Halls</h3>
          <p style={{fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1rem'}}>
            Select a date and time to see which party halls and hosts are available.
          </p>
          
          <label style={{fontSize: '0.85rem', color: 'var(--text-secondary)'}}>Date</label>
          <input type="date" className="form-select" value={date} onChange={e => setDate(e.target.value)} />
          
          <br /><br />
          <div style={{display:'flex', gap: '1rem'}}>
            <div>
              <label style={{fontSize: '0.85rem', color: 'var(--text-secondary)'}}>Start Time</label>
              <input type="time" className="form-select" value={startTime} onChange={e => setStartTime(e.target.value)} />
            </div>
            <div>
              <label style={{fontSize: '0.85rem', color: 'var(--text-secondary)'}}>End Time</label>
              <input type="time" className="form-select" value={endTime} onChange={e => setEndTime(e.target.value)} />
            </div>
          </div>

          <button className="btn-primary full-width" style={{ marginTop: '2rem' }} onClick={handleSearch}>
            Search Availability
          </button>
        </div>

        {/* Main Content */}
        <div className="booking-main">
          <h3>Available Party Halls & Hosts</h3>
          
          {!hasSearched ? (
             <p style={{ color: 'var(--text-secondary)' }}>Use the search panel to find available locations.</p>
          ) : availableHalls.length === 0 ? (
             <p style={{ color: 'var(--secondary-color)' }}>No resources available for this time slot. Please try another time.</p>
          ) : (
            <div className="events-grid" style={{ marginTop: '1.5rem' }}>
              {availableHalls.map(hallName => {
                const info = HALL_DATA[hallName];
                return (
                  <div className="event-card" key={hallName}>
                     <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--primary-color)' }}>{info?.type || 'Space'}</h4>
                     <h3 style={{ margin: '0 0 1rem 0' }}>{hallName}</h3>
                     <p style={{ fontSize: '0.9rem', marginBottom: '1rem' }}>{info?.desc}</p>
                     
                     <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                        <span>👥 Up to {info?.capacity} people</span>
                        <span>💰 ${info?.price}/hr</span>
                     </div>

                     <button className="btn-secondary full-width" onClick={() => handleBook(hallName)}>
                       Book Now
                     </button>
                  </div>
                );
              })}
            </div>
          )}

          <h3 style={{ marginTop: '3rem' }}>My Bookings</h3>
          {myBookings.length > 0 ? (
            <div style={{ marginTop: '1rem', background: 'rgba(15, 23, 42, 0.5)', borderRadius: '0.5rem', padding: '1rem' }}>
              {myBookings.map((b) => (
                <div key={b._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid var(--border-color)' }}>
                  <span>{b.resource}</span>
                  <span style={{ color: 'var(--primary-color)' }}>{new Date(b.date).toLocaleDateString()} ({b.startTime} - {b.endTime})</span>
                </div>
              ))}
            </div>
          ) : <p style={{ color: 'var(--text-secondary)' }}>No previous bookings.</p>}
        </div>
      </div>
    </div>
  );
};

export default Bookings;
