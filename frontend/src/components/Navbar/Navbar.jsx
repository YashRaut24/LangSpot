import { NavLink } from "react-router-dom";
import "./Navbar.css";

function Navbar({ theme, onToggleTheme }) {
  const isDark = theme === "dark";

  return (
    <header className="navbar-wrap">
      <div className="navbar">
        <NavLink to="/" className="navbar-brand">
          <span className="brand-stamp">L</span>
          <span className="brand-name">LangSpot</span>
        </NavLink>

        <div className="navbar-right">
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
              to="/batch"
              className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
            >
              Batch
            </NavLink>
            <NavLink
              to="/game"
              className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
            >
              Quiz
            </NavLink>
            <NavLink
              to="/about"
              className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
            >
              About
            </NavLink>
          </nav>

          <button
            type="button"
            className="theme-toggle"
            onClick={onToggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            title={isDark ? "Light mode" : "Dark mode"}
          >
            {isDark ? (
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
              </svg>
            ) : (
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
