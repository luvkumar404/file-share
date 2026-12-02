import { Eye, FileText, MoreHorizontal, Share2, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Chip } from "../common/UI";
import { formatDate } from "../../utils/formatDate";
import { formatFileSize } from "../../utils/formatFileSize";
import type { StoredFile } from "../../types";

export interface FileRowProps {
  file: StoredFile;
  onDelete: (id: string) => void;
  onShare: (file: StoredFile) => void;
  isDeleting: boolean;
}

export default function FileRow({
  file,
  onDelete,
  onShare,
  isDeleting,
}: FileRowProps) {
  return (
    <div className="file-row" role="row">
      <div className="file-identity" role="cell">
        <span className="file-icon">
          <FileText size={23} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <Link to={`/files/${file.id}`} className="file-name">
            {file.original_filename}
          </Link>
          <p>
            {file.extension.toUpperCase()} · {formatFileSize(file.size_bytes)}
          </p>
        </div>
      </div>
      <div className="file-date" role="cell">
        <span className="mobile-label">Uploaded </span>
        {formatDate(file.created_at)}
      </div>
      <div role="cell">
        <Chip>Private storage</Chip>
      </div>
      <div className="file-actions" role="cell">
        <details
          className="action-menu"
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget))
              event.currentTarget.open = false;
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.currentTarget.open = false;
              event.currentTarget.querySelector("summary")?.focus();
            }
          }}
        >
          <summary aria-label={`Actions for ${file.original_filename}`}>
            <MoreHorizontal size={21} />
          </summary>
          <div className="dropdown-menu">
            <Link to={`/files/${file.id}`}>
              <Eye size={17} />
              View file
            </Link>
            <button
              type="button"
              onClick={(event) => {
                onShare(file);
                event.currentTarget.closest("details")?.removeAttribute("open");
              }}
            >
              <Share2 size={17} />
              Share file
            </button>
            <button
              type="button"
              className="danger-text"
              disabled={isDeleting}
              onClick={() => onDelete(file.id)}
            >
              <Trash2 size={17} />
              Delete file
            </button>
          </div>
        </details>
      </div>
    </div>
  );
}
