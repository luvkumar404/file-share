import { LineIllustration } from "../landing/LandingVisuals";

export default function EmptyState() {
  return (
    <div className="empty-state surface flex min-h-64 flex-col items-center justify-center px-6 py-12 text-center">
      <LineIllustration kind="upload" />
      <h3 className="mt-4 text-lg font-semibold text-slate-950">
        No files uploaded yet
      </h3>
      <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
        Upload a document or image to scan it, store it privately, and create a
        secure share link.
      </p>
      <a href="#file-upload" className="btn-primary mt-6">
        Upload your first file
      </a>
    </div>
  );
}
