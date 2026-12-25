import { X } from "lucide-react";
import { Button, FieldError, StatusBadge } from "../common/UI";
import { formatFileSize } from "../../utils/formatFileSize";

export default function UploadCard({
  file,
  error,
  pending,
  progress,
  onRemove,
}: {
  file: File;
  error: string;
  pending: boolean;
  progress: number;
  onRemove: () => void;
}) {
  return (
    <div className="upload-preview">
      <div className="upload-card-header">
        <div className="min-w-0">
          <p className="file-name">{file.name}</p>
          <p>{formatFileSize(file.size)}</p>
        </div>
        <Button
          variant="secondary"
          type="button"
          className="icon-button"
          aria-label="Remove selected file"
          onClick={onRemove}
          disabled={pending}
        >
          <X size={17} />
        </Button>
      </div>
      {error ? (
        <FieldError>{error}</FieldError>
      ) : (
        <ul className="upload-steps">
          <li>
            <StatusBadge status="done" /> File type and size
          </li>
          <li>
            <StatusBadge
              status={
                pending && progress < 100 ? "progress" : progress === 100 ? "done" : "pending"
              }
            />{" "}
            Upload
          </li>
          <li>
            <StatusBadge status={pending && progress === 100 ? "progress" : "pending"} /> Malware
            scan and storage
          </li>
        </ul>
      )}
    </div>
  );
}
