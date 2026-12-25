import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowUpRight, LogOut } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import Brand from "./Brand";
import { Button } from "../common/UI";

export default function Navbar() {
  const { isAuthenticated, logout, user } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (
    <header className="site-header">
      <div className="page-shell site-header-inner">
        <Brand />
        <nav className="site-navigation" aria-label="Main navigation">
          {isAuthenticated ? (
            <>
              <span className="user-email">{user?.email}</span>
              <Link key="files" to="/dashboard" className="nav-text">
                My files
              </Link>
              <Button
                aria-label="Log out"
                variant="secondary"
                onClick={() => {
                  logout();
                  navigate("/");
                }}
              >
                <LogOut size={17} />
                <span className="logout-label">Log out</span>
              </Button>
            </>
          ) : (
            <>
              {pathname !== "/login" && (
                <Link to="/login" className="nav-text">
                  Log in
                </Link>
              )}
              {pathname !== "/register" && (
                <Link to="/register" className="btn-primary">
                  <span className="wide-label">Create account</span>
                  <span className="short-label">Sign up</span>
                  <ArrowUpRight size={18} />
                </Link>
              )}
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
