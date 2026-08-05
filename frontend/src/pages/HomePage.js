import { Link } from 'react-router-dom'
import icon7 from '../assets/icons/icon7.png'
import '../styles/home-page.css'

function HomePage({ user }) {
  return (
    <section className="page-content home-page">
      <div className="home-shell">
        <header className="home-header">
          <h1>Welcome back, {user?.username || 'Username'}</h1>
          <p>Ready to test your knowledge today?</p>
        </header>

        <article className="home-quiz-card">
          <div className="home-card-lines" aria-hidden="true">
            <svg className="home-card-lines-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
              <line x1="0" y1="0" x2="50" y2="92" />
              <line x1="100" y1="0" x2="50" y2="92" />
            </svg>
          </div>
          <h2>New Quiz Attempt</h2>
          <p>Take on 10 random questions and see how much you know.</p>
          <Link to="/quiz" className="home-start-btn">
            <img src={icon7} alt="" className="home-start-icon" />
            <span>Start Now</span>
          </Link>
        </article>
      </div>
    </section>
  )
}

export default HomePage
