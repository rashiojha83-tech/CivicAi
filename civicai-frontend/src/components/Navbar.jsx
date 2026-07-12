import { NavLink } from 'react-router-dom';
import './Navbar.css';

export default function Navbar() {
  return (
    <nav className="navbar">
      <div className="navbar-inner container">
        <NavLink to="/" className="navbar-brand">
          <span className="brand-icon" aria-hidden="true">🏛️</span>
          <span className="brand-text">CivicAI</span>
        </NavLink>
        <div className="navbar-links">
          <NavLink
            to="/"
            end
            className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}
          >
            Report Issue
          </NavLink>
          <NavLink
            to="/dashboard"
            className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}
          >
            Dashboard
          </NavLink>
        </div>
      </div>
    </nav>
  );
}
