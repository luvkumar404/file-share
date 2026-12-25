import { Link } from "react-router-dom";

export default function Brand() {
  return (
    <Link to="/" className="site-brand">
      <img src="/folder.svg" alt="" width="40" height="32" />
      SecureShare
    </Link>
  );
}
