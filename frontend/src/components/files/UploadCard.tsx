import { Cloud, FileCheck2, LockKeyhole, ShieldCheck, X } from "lucide-react";
import { Button, Chip, FieldError, StatusBadge } from "../common/UI";
import { formatFileSize } from "../../utils/formatFileSize";

export default function UploadCard({
  file,
  error,
  pending,
  failed,
  progress,
  onRemove,
}: {
  file: File;
  error: string;
  pending: boolean;
  failed: boolean;
  progress: number;
  onRemove: () => void;
}) {
  // The existing upload endpoint returns scan and storage together. Never claim
  // either has completed before that response arrives.
  const steps = [
    {
      title: "Validate file",
      description: error || "Allowed type and size",
      icon: FileCheck2,
      status: error ? "failed" : "done",
    },
    {
      title: "Scan for malware",
      description: "Clean result required before storage",
      icon: ShieldCheck,
      status: failed
        ? "failed"
        : pending && progress >= 100
        ? "progress"
        : "pending",
    },
    {
      title: "Store privately",
      description: "Private authenticated storage",
      icon: Cloud,
      status: "pending",
    },
  ] as const;
  return (
    <div className="upload-preview">
      <div className="upload-card-header">
        <div className="min-w-0">
          <p className="file-name">{file.name}</p>
          <p>{formatFileSize(file.size)}</p>
        </div>
        <LockKeyhole size={21} />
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
      <div className="upload-steps">
        {steps.map(({ title, description, icon: Icon, status }) => (
          <div className="upload-step" key={title}>
            <div className="upload-step-icon">
              <Icon size={22} />
            </div>
            <div className="step-copy">
              <p className="upload-step-title">{title}</p>
              <p className="upload-step-description">{description}</p>
            </div>
            <StatusBadge status={status} />
          </div>
        ))}
      </div>
      {error && <FieldError>{error}</FieldError>}
      {pending && progress >= 100 && (
        <div className="mt-5">
          <Chip tone="warning">Scanning / storing</Chip>
        </div>
      )}
    </div>
  );
}
