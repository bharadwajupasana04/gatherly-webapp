import { useNavigate } from 'react-router-dom';

const Home = () => {
  const navigate = useNavigate();
  
  return (
    <div className="page home-page">
      <header className="hero">
        <h1>Welcome to Gatherly</h1>
        <p>Book spaces, join events, and connect with your neighborhood seamlessly.</p>
        <div className="hero-actions">
          <button className="btn-primary main-action" onClick={() => navigate('/bookings')}>Book a Space</button>
          <button className="btn-secondary main-action" onClick={() => navigate('/events')}>Explore Events</button>
        </div>
      </header>
    </div>
  );
};

export default Home;
