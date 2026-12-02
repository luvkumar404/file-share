import { ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

export default function Brand() {
  return (
    <Link to="/" className="site-brand">
      <span className="site-brand-icon">
        <ShieldCheck size={21} aria-hidden="true" />
      </span>
      <span>SecureShare</span>
    </Link>
  );
}
