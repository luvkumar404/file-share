import { FileText, Image, Link2, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "../common/UI";
import { formatDate } from "../../utils/formatDate";
import { formatFileSize } from "../../utils/formatFileSize";
import type { StoredFile } from "../../types";

export interface FileRowProps {
  file: StoredFile;
  onDelete: (file: StoredFile) => void;
  onShare: (file: StoredFile) => void;
}

export function FileIcon({ file }: { file: StoredFile }) {
  const image = file.content_type?.startsWith("image/") || /^(jpe?g|png)$/i.test(file.extension);
  const Icon = image ? Image : FileText;
  return (
    <span className={image ? "file-icon image-icon" : "file-icon"}>
      <Icon size={22} aria-hidden="true" />
    </span>
  );
}

export default function FileRow({ file, onDelete, onShare }: FileRowProps) {
  return (
    <div className="file-row" role="row">
      <div role="cell" className="min-w-0">
        <Link to={`/files/${file.id}`} className="file-identity">
          <FileIcon file={file} />
          <div className="min-w-0">
            <span className="file-name">{file.original_filename}</span>
            <p>
              {file.extension.toUpperCase()} · {formatFileSize(file.size_bytes)}
            </p>
          </div>
        </Link>
      </div>
      <div className="file-date" role="cell">
        <span className="sr-only">Uploaded </span>
        {formatDate(file.created_at)}
      </div>
      <div className="file-actions" role="cell">
        <Button
          variant="secondary"
          onClick={() => onShare(file)}
          aria-label={`Share ${file.original_filename}`}
        >
          <Link2 size={17} /> Share
        </Button>
        <button
          className="trash-button"
          aria-label={`Delete ${file.original_filename}`}
          onClick={() => onDelete(file)}
        >
          <Trash2 size={18} />
        </button>
      </div>
    </div>
  );
}
