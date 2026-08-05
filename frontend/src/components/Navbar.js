import { Link, NavLink } from 'react-router-dom'
import icon1 from '../assets/icons/icon1.png'
import icon9 from '../assets/icons/icon9.png'
import icon2 from '../assets/icons/icon2.png'
import icon3 from '../assets/icons/icon3.png'
import icon4 from '../assets/icons/icon4.png'
import icon5 from '../assets/icons/icon5.png'
import icon6 from '../assets/icons/icon6.png'
import icon8 from '../assets/icons/icon8.png'
import '../styles/navbar.css'

function navLinkClass(extraClass = '') {
  return ({ isActive }) =>
    ['top-nav-link', extraClass, isActive ? 'top-nav-link--active' : ''].filter(Boolean).join(' ')
}

function Navbar({ user, onLogout, theme, onToggleTheme }) {
  if (!user) {
    return null
  }

  const isAdmin = user.role === 'admin'

  return (
    <header className="top-nav">
      <div className="top-nav-inner">
        <Link className="top-nav-brand" to="/home" aria-label="Quiz Game Home">
          <img src={icon2} alt="" className="top-nav-brand-icon" />
          <span>QUIZ GAME</span>
        </Link>
        <nav className="top-nav-menu" aria-label="Main navigation">
          <NavLink className={navLinkClass()} to="/home" end>
            <img src={icon3} alt="" className="top-nav-link-icon" />
            <span>Dashboard</span>
          </NavLink>
          <NavLink className={navLinkClass()} to="/attempts">
            <img src={icon4} alt="" className="top-nav-link-icon" />
            <span>History</span>
          </NavLink>
          <NavLink className={navLinkClass()} to="/leaderboard">
            <img src={icon5} alt="" className="top-nav-link-icon" />
            <span>Leaderboard</span>
          </NavLink>
          {isAdmin && (
            <NavLink className={navLinkClass('top-nav-link--admin')} to="/admin">
              <img src={icon8} alt="" className="top-nav-link-icon" />
              <span>Admin panel</span>
            </NavLink>
          )}
        </nav>
        <div className="top-nav-actions">
          <button
            type="button"
            className="top-nav-icon-btn"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            onClick={onToggleTheme}
          >
            <img src={theme === 'dark' ? icon9 : icon1} alt="" className="top-nav-theme-icon" />
          </button>
          <button type="button" className="top-nav-icon-btn" aria-label="user profile">
            <img src={icon6} alt={user.username} className="top-nav-user-icon" />
          </button>
          <button className="top-nav-logout" type="button" onClick={onLogout}>
            Logout
          </button>
        </div>
      </div>
    </header>
  )
}

export default Navbar
