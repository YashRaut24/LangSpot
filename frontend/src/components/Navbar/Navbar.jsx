import { NavLink } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
  return (
    <header className="navbar-wrap">
      <div className="navbar">
        <NavLink to="/" className="navbar-brand">
          <span className="brand-stamp">L</span>
          <span className="brand-name">LangSpot</span>
        </NavLink>

        <nav className="navbar-links">
          <NavLink
            to="/"
            end
            className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
          >
            Detect
          </NavLink>
          <NavLink
            to="/history"
            className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
          >
            History
          </NavLink>
          <NavLink
            to="/stats"
            className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
          >
            Stats
          </NavLink>
          <NavLink
            to="/about"
            className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
          >
            About
          </NavLink>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
