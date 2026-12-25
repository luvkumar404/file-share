import { useEffect, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { LockKeyhole } from "lucide-react";
import Navbar from "./Navbar";
import { useAuth } from "../../hooks/useAuth";

export default function AppShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="app-shell">
      <Navbar />
      {children}
      <footer className="site-footer">
        <div className="page-shell">
          <p>
            <LockKeyhole size={15} /> SecureShare
          </p>
          <nav aria-label="Footer navigation">
            <Link to="/">Home</Link>
            <Link to={isAuthenticated ? "/dashboard" : "/login"}>
              {isAuthenticated ? "My files" : "Log in"}
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
