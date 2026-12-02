import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import Navbar from "./Navbar";

export default function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell">
      <Navbar />
      {children}
      <footer className="site-footer">
        <div className="page-shell">
          <p>
            SecureShare <span>· Private files. Shared with care.</span>
          </p>
          <nav aria-label="Footer navigation">
            <Link to="/">Home</Link>
            <Link to="/dashboard">Your files</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
