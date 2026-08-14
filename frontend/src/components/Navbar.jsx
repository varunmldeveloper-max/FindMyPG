import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const linkClass = ({ isActive }) =>
  `rounded-full px-3 py-1.5 text-sm ${isActive ? "bg-ink text-paper" : "hover:bg-sand"}`;

export function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-20 border-b border-sand/80 bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link to="/" className="flex items-baseline gap-2">
          <span className="font-display text-2xl font-bold text-leaf-dark">FindMyPG</span>
          <span className="hidden text-xs text-ink/60 sm:inline">Bangalore</span>
        </Link>
        <nav className="flex flex-wrap items-center gap-1">
          <NavLink to="/search" className={linkClass}>
            Search PGs
          </NavLink>
          {user?.role === "seeker" && (
            <NavLink to="/saved" className={linkClass}>
              Saved
            </NavLink>
          )}
          {user?.role === "manager" && (
            <NavLink to="/manager" className={linkClass}>
              My listings
            </NavLink>
          )}
          {user?.role === "admin" && (
            <NavLink to="/admin" className={linkClass}>
              Admin
            </NavLink>
          )}
          {user ? (
            <button
              type="button"
              onClick={logout}
              className="ml-2 rounded-full border border-ink/15 px-3 py-1.5 text-sm hover:bg-sand"
            >
              Sign out
            </button>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>
                Sign in
              </NavLink>
              <Link
                to="/register"
                className="ml-1 rounded-full bg-leaf px-3 py-1.5 text-sm text-white hover:bg-leaf-dark"
              >
                Create account
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
