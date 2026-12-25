import { useState } from "react";
import { ArrowLeft, Link2, Trash2 } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getApiError } from "../api/axios";
import LoadingSkeleton from "../components/common/LoadingSkeleton";
import { Button, PageHeader } from "../components/common/UI";
import DeleteModal from "../components/files/DeleteModal";
import { FileIcon } from "../components/files/FileRow";
import ShareModal from "../components/files/ShareModal";
import { PixelIcon } from "../components/landing/LandingVisuals";
import { useFile } from "../hooks/useFiles";
import { formatDate } from "../utils/formatDate";
import { formatFileSize } from "../utils/formatFileSize";

export default function FileDetails() {
  const { fileId } = useParams();
  const navigate = useNavigate();
  const [action, setAction] = useState<"share" | "delete" | null>(null);
  const { data: file, isLoading, error } = useFile(fileId);

  return (
    <main className="page-shell workspace-page">
      <Link to="/dashboard" className="back-link">
        <ArrowLeft size={18} /> Back to my files
      </Link>
      <PageHeader eyebrow="Private storage" title="file details." />
      {isLoading ? (
        <LoadingSkeleton rows={4} />
      ) : error ? (
        <div className="error-notice" role="alert">
          {getApiError(error, "Could not load file details.")}
        </div>
      ) : (
        file && (
          <div className="workspace-grid">
            <section className="detail-panel surface">
              <div className="file-identity">
                <FileIcon file={file} />
                <h2 className="file-name">{file.original_filename}</h2>
              </div>
              <dl>
                {[
                  ["Type", file.extension.toUpperCase()],
                  ["Size", formatFileSize(file.size_bytes)],
                  ["Uploaded", formatDate(file.created_at)],
                  ["Content type", file.content_type || "Unknown"],
                  ["Stored as", file.stored_filename],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              <Button variant="danger" onClick={() => setAction("delete")}>
                <Trash2 size={17} /> Delete file
              </Button>
            </section>
            <section className="access-panel surface">
              <PixelIcon kind="key" />
              <h2>share or download.</h2>
              <p>Create a temporary link to download this file or send it to someone else.</p>
              <Button onClick={() => setAction("share")}>
                <Link2 size={19} /> Create share link
              </Button>
            </section>
            {action === "share" && <ShareModal file={file} onClose={() => setAction(null)} />}
            {action === "delete" && (
              <DeleteModal
                file={file}
                onClose={() => setAction(null)}
                onDeleted={() => navigate("/dashboard", { replace: true })}
              />
            )}
          </div>
        )
      )}
    </main>
  );
}
