import { Link } from "react-router-dom";
import { PageHeader } from "../components/common/UI";
import { PixelIcon } from "../components/landing/LandingVisuals";

export default function NotFound() {
  return (
    <main className="page-shell center-page">
      <section className="surface single-panel">
        <PixelIcon kind="timer" />
        <PageHeader
          eyebrow="Error 404"
          title="page not found."
          description="Check the address or return to the home page."
        />
        <Link to="/" className="btn-primary">
          Go home
        </Link>
      </section>
    </main>
  );
}
