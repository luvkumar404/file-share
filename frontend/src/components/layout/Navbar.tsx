import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { LogOut, Menu, X } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import Brand from "./Brand";
import { Button } from "../common/UI";

export default function Navbar() {
  const { isAuthenticated, logout, user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <header className="site-header">
      <div className="site-header-inner page-shell">
        <Brand />
        <Button
          type="button"
          variant="secondary"
          className="mobile-menu-button icon-button"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          aria-controls="main-navigation"
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={21} /> : <Menu size={21} />}
        </Button>
        <nav
          id="main-navigation"
          className={`site-navigation ${open ? "is-open" : ""}`}
          aria-label="Main navigation"
          onClick={() => setOpen(false)}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setOpen(false);
              event.currentTarget.parentElement
                ?.querySelector<HTMLButtonElement>(".mobile-menu-button")
                ?.focus();
            }
          }}
        >
          {isAuthenticated ? (
            <>
              <NavLink to="/dashboard" className="nav-text">
                Dashboard
              </NavLink>
              <span className="user-email">{user?.email}</span>
              <Button type="button" variant="secondary" onClick={handleLogout}>
                <LogOut size={17} />
                Logout
              </Button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-secondary">
                Login
              </Link>
              <Link to="/register" className="btn-primary">
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
