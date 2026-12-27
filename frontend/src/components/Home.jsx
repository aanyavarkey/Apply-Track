
import { useNavigate } from 'react-router-dom';

function Home() {
  const navigate = useNavigate();

  return (
    <div className="home-page" id="home">

      <section className="hero">
        <div className="hero-content">
          <span className="hero-tag">YOUR CAREER JOURNEY STARTS HERE</span>

          <h1>
            Organize Your <span>Internship Journey</span>
          </h1>

          <p>
            Keep track of every opportunity, manage your applications,
            and stay one step closer to your dream career with Apply Track.
          </p>

          <div className="hero-buttons">
            <button onClick={() => navigate('/register')}>
              Get Started
            </button>

            <button
              className="secondary-btn"
              onClick={() => navigate('/login')}
            >
              Login
            </button>
          </div>
        </div>
      </section>

      <section className="features" id="features">
        <div className="features-heading">
          <span>WHAT YOU CAN DO</span>
          <h2>Everything in One Place</h2>
          <p>
            Make your internship search simpler, smarter, and more organized.
          </p>
        </div>

        <div className="feature-list">

          <div className="feature-card">
            <h3>Track Applications</h3>
            <p>
              Manage all your internship applications from one organized
              dashboard.
            </p>
          </div>

          <div className="feature-card">
            <h3>Monitor Progress</h3>
            <p>
              Keep track of application statuses, interviews, and selections.
            </p>
          </div>

          <div className="feature-card">
            <h3>Never Miss Updates</h3>
            <p>
              Stay aware of follow-ups and important application deadlines.
            </p>
          </div>

        </div>
      </section>

      <footer className="footer">
        <p>© 2026 Apply Track. Made for your career journey.</p>
      </footer>

    </div>
  );
}

export default Home;
