import { useState, useEffect } from 'react';
import api from '../api';

const Events = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Form state
  const [showForm, setShowForm] = useState(false);
  const [expandedEventId, setExpandedEventId] = useState(null);

  const toggleExpand = (id) => {
    setExpandedEventId(expandedEventId === id ? null : id);
  };
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [capacity, setCapacity] = useState(50);
  const [price, setPrice] = useState(0);
  const [poster, setPoster] = useState('');

  // Payment state
  const [paymentEvent, setPaymentEvent] = useState(null);
  const [processing, setProcessing] = useState(false);

  const fetchEvents = async () => {
    try {
      const { data } = await api.get('/events');
      setEvents(data);
    } catch (err) {
      setError('Failed to fetch events');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleJoinInit = (evt) => {
    if (evt.price > 0) {
       setPaymentEvent(evt);
    } else {
       processPayment(evt._id);
    }
  };

  const processPayment = async (eventId) => {
    setProcessing(true);
    try {
      if (paymentEvent) await new Promise(r => setTimeout(r, 1500)); // fake delay
      
      await api.post(`/events/${eventId}/join`);
      alert('Successfully booked the event!');
      setPaymentEvent(null);
      fetchEvents();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to join');
    } finally {
      setProcessing(false);
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return alert('Image too large! Must be under 5MB.');
    
    const reader = new FileReader();
    reader.onloadend = () => {
      setPoster(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/events', { title, description, date, capacity, price, poster });
      alert('Event Created Successfully!');
      setShowForm(false);
      setTitle(''); setDescription(''); setDate(''); setCapacity(50); setPrice(0); setPoster('');
      fetchEvents();
    } catch (err) {
      alert(err.response?.data?.message || 'Creation failed');
    }
  };

  return (
    <div className="page events-page">
      <div className="page-header">
        <h2>Community Events</h2>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : 'Create Event'}
        </button>
      </div>

      {showForm && (
        <div style={{ background: 'var(--surface-color)', padding: '1.5rem', borderRadius: '1rem', marginBottom: '2rem', border: '1px solid var(--border-color)' }}>
          <h3>Host a New Event</h3>
          <form onSubmit={handleCreate} style={{ display: 'grid', gap: '1rem', marginTop: '1rem' }}>
            <input className="form-select" placeholder="Event Title" value={title} onChange={e=>setTitle(e.target.value)} required />
            
            <div style={{ background: 'rgba(15, 23, 42, 0.4)', padding: '1rem', borderRadius: '0.5rem', border: '1px dashed var(--border-color)' }}>
              <label style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem' }}>
                Upload Event Poster
              </label>
              <input type="file" accept="image/*" className="form-select" onChange={handleImageUpload} style={{ background: 'transparent', padding: 0, border: 'none' }} />
              {poster && (
                <div style={{ marginTop: '1rem' }}>
                  <img src={poster} alt="Preview" style={{ height: '100px', borderRadius: '0.5rem', objectFit: 'cover' }} />
                </div>
              )}
            </div>

            <textarea className="form-select" placeholder="Full Description" value={description} onChange={e=>setDescription(e.target.value)} required style={{ minHeight: '100px' }} />
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1fr)', gap: '1rem' }}>
              <div>
                 <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Date</label>
                 <input type="date" className="form-select" value={date} onChange={e=>setDate(e.target.value)} required />
              </div>
              <div>
                 <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Max Capacity</label>
                 <input type="number" className="form-select" placeholder="Capacity" value={capacity} onChange={e=>setCapacity(e.target.value)} required />
              </div>
              <div>
                 <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Ticket Price ($)</label>
                 <input type="number" className="form-select" placeholder="Price (0 = Free)" value={price} onChange={e=>setPrice(e.target.value)} required />
              </div>
            </div>
            <button type="submit" className="btn-primary" style={{ width: 'fit-content' }}>Publish Event</button>
          </form>
        </div>
      )}
      
      {loading ? (
        <p>Loading events...</p>
      ) : error ? (
        <p style={{ color: 'red' }}>{error}</p>
      ) : events.length === 0 ? (
        <p>No events found. Be the first to host one!</p>
      ) : (
        <div className="events-grid">
          {events.map((evt) => {
            const isFull = evt.capacity && evt.attendees?.length >= evt.capacity;
            const isExpanded = expandedEventId === evt._id;
            return (
            <div className="event-card" key={evt._id} onClick={() => toggleExpand(evt._id)} style={{ cursor: 'pointer' }}>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                <h3 style={{ margin: 0 }}>{evt.title}</h3>
                <span style={{ 
                  background: 'var(--primary-color)', color: 'white', 
                  padding: '0.2rem 0.6rem', borderRadius: '1rem', 
                  fontWeight: 700, fontSize: '0.85rem', flexShrink: 0 
                }}>
                  {evt.price > 0 ? `$${evt.price}` : 'FREE'}
                </span>
              </div>
              
              <p className="event-date" style={{ marginBottom: isExpanded ? '1rem' : 0 }}>
                {new Date(evt.date).toLocaleDateString()}
              </p>

              {!isExpanded && (
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem', marginBottom: 0 }}>Click to view details...</p>
              )}
              
              {isExpanded && (
                <div style={{ marginTop: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }} onClick={(e) => e.stopPropagation()}>
                  {evt.poster && <img src={evt.poster} alt={evt.title} className="event-image" />}
                  
                  <div style={{ padding: '1rem', background: 'rgba(0,0,0,0.2)', borderRadius: '0.5rem', marginBottom: '1rem' }}>
                    <p style={{ margin: 0, fontSize: '0.95rem', lineHeight: '1.5' }}>{evt.description}</p>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                    <span>👥 Attendees: {evt.attendees?.length || 0} / {evt.capacity || 50}</span>
                  </div>
                  
                  <button 
                    className="btn-secondary full-width" 
                    onClick={(e) => { e.stopPropagation(); handleJoinInit(evt); }}
                    disabled={isFull}
                    style={isFull ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
                  >
                    {isFull ? 'Sold Out' : (evt.price > 0 ? 'Buy Ticket' : 'Join Event')}
                  </button>
                </div>
              )}
            </div>
          )})}
        </div>
      )}

      {/* Payment Gateway Modal */}
      {paymentEvent && (
        <div className="modal-overlay">
          <div className="payment-modal">
            <h3>Complete Your Booking</h3>
            <p style={{ marginBottom: '0.5rem' }}><strong>Event:</strong> {paymentEvent.title}</p>
            <p style={{ marginBottom: '1.5rem', fontSize: '1.2rem', color: 'var(--primary-color)' }}>
               <strong>Total Due:</strong> ${paymentEvent.price}
            </p>
            
            <div style={{ background: 'rgba(15, 23, 42, 0.4)', padding: '1rem', borderRadius: '0.5rem', marginBottom: '1.5rem' }}>
              <input type="text" className="form-select" placeholder="Card Number (XXXX-XXXX-XXXX-XXXX)" style={{ marginBottom: '0.5rem' }} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <input type="text" className="form-select" placeholder="MM/YY" />
                <input type="text" className="form-select" placeholder="CVC" />
              </div>
              <input type="text" className="form-select" placeholder="Name on Card" style={{ marginTop: '0.5rem' }} />
            </div>

            <div style={{ display: 'flex', gap: '1rem' }}>
              <button 
                className="btn-primary full-width" 
                onClick={() => processPayment(paymentEvent._id)}
                disabled={processing}
                style={{ flex: 2 }}
              >
                {processing ? 'Processing...' : `Pay $${paymentEvent.price}`}
              </button>
              <button 
                className="btn-secondary" 
                onClick={() => setPaymentEvent(null)} 
                disabled={processing}
                style={{ flex: 1 }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Events;
