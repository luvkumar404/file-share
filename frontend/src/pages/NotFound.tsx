import { Link } from "react-router-dom";
import { PageHeader } from "../components/common/UI";
import { LineIllustration } from "../components/landing/LandingVisuals";

export default function NotFound() {
  return (
    <main className="page-shell flex min-h-[calc(100vh-4rem)] items-center justify-center py-10">
      <section className="empty-page max-w-md text-center">
        <LineIllustration kind="share" />
        <PageHeader eyebrow="404" title="Page not" accent="found" />
        <p className="mt-2 text-sm leading-6 text-slate-500">
          The page you are looking for does not exist or may have moved.
        </p>
        <Link to="/" className="btn-primary mt-5">
          Go home
        </Link>
      </section>
    </main>
  );
}
