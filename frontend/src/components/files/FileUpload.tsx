import { useMemo, useRef, useState } from "react";
import type { DragEvent } from "react";
import { CloudUpload, ShieldCheck } from "lucide-react";
import { Button, Chip, Dropzone, FieldError, ProgressBar } from "../common/UI";
import { LineIllustration } from "../landing/LandingVisuals";
import UploadCard from "./UploadCard";
import toast from "react-hot-toast";

import { getApiError } from "../../api/axios";
import { useUploadFile } from "../../hooks/useFiles";
import {
  ALLOWED_FILE_EXTENSIONS,
  MAX_FILE_SIZE_BYTES,
  MAX_FILE_SIZE_MB,
} from "../../utils/constants";
import { formatFileSize } from "../../utils/formatFileSize";

function getExtension(fileName: string) {
  return fileName.split(".").pop()?.toLowerCase() || "";
}

export default function FileUpload() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const selectedFileError = useMemo(() => {
    if (!selectedFile) return "";
    const extension = getExtension(selectedFile.name);

    if (!ALLOWED_FILE_EXTENSIONS.includes(extension)) {
      return "This file type is not allowed.";
    }
    if (selectedFile.size > MAX_FILE_SIZE_BYTES) {
      return `File must be ${MAX_FILE_SIZE_MB} MB or smaller.`;
    }
    return "";
  }, [selectedFile]);

  const uploadMutation = useUploadFile();

  function uploadSelectedFile() {
    if (!selectedFile) return;
    uploadMutation.mutate(
      {
        file: selectedFile,
        onUploadProgress: (event) => {
          if (!event.total) return;
          setProgress(Math.round((event.loaded * 100) / event.total));
        },
      },
      {
        onSuccess: () => {
          toast.success("File scanned and uploaded.");
          setSelectedFile(null);
          setProgress(0);
        },
        onError: (error) => {
          toast.error(getApiError(error, "Upload failed."));
          setProgress(0);
        },
      }
    );
  }

  function handleFile(file: File) {
    setSelectedFile(file);
    setProgress(0);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }

  function handleSubmit() {
    if (!selectedFile || selectedFileError) {
      toast.error(selectedFileError || "Choose a file first.");
      return;
    }
    uploadSelectedFile();
  }

  const statusText = uploadMutation.isPending
    ? progress < 100
      ? "Uploading file to scanner..."
      : "Finishing malware scan and secure storage..."
    : "Files are scanned before they are stored.";

  return (
    <section
      id="file-upload"
      className="upload-section"
      aria-labelledby="upload-heading"
      tabIndex={-1}
    >
      <div className="section-heading">
        <div>
          <p className="eyebrow">Upload</p>
          <h2 id="upload-heading">A safer place for your files.</h2>
          <p>PDF, DOCX, TXT, PNG, JPG, JPEG up to {MAX_FILE_SIZE_MB} MB.</p>
        </div>
        <span className="chip">
          <ShieldCheck size={16} />
          Malware scan
        </span>
      </div>
      <Dropzone
        dragging={isDragging}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
      >
        <input
          ref={inputRef}
          type="file"
          className="sr-only"
          aria-label="Choose a file to upload"
          accept=".pdf,.docx,.txt,.png,.jpg,.jpeg"
          disabled={uploadMutation.isPending}
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) handleFile(file);
          }}
        />
        <LineIllustration kind="upload" />
        <p>
          Drag a file here or{" "}
          <button
            type="button"
            className="text-link"
            onClick={() => inputRef.current?.click()}
            disabled={uploadMutation.isPending}
          >
            browse
          </button>
        </p>
        <p className="field-hint">
          Allowed documents and images. Maximum {MAX_FILE_SIZE_MB} MB.
        </p>
      </Dropzone>
      {selectedFile && (
        <UploadCard
          file={selectedFile}
          error={selectedFileError}
          pending={uploadMutation.isPending}
          failed={uploadMutation.isError}
          progress={progress}
          onRemove={() => setSelectedFile(null)}
        />
      )}
      {uploadMutation.isPending && (
        <ProgressBar value={progress} label={statusText} />
      )}
      {uploadMutation.isError && (
        <FieldError>
          {getApiError(uploadMutation.error, "Upload failed.")}
        </FieldError>
      )}
      {uploadMutation.isError &&
        /malware detected|infected/i.test(
          getApiError(uploadMutation.error)
        ) && (
          <div className="mt-4">
            <Chip tone="danger">Infected</Chip>
          </div>
        )}
      {uploadMutation.isSuccess && !selectedFile && (
        <div className="mt-4" role="status">
          <Chip tone="success">Clean · Stored privately</Chip>
        </div>
      )}
      <Button
        type="button"
        className="mt-5"
        onClick={handleSubmit}
        busy={uploadMutation.isPending}
        disabled={!selectedFile || Boolean(selectedFileError)}
      >
        <CloudUpload size={17} />
        {uploadMutation.isPending
          ? "Uploading..."
          : uploadMutation.isError
          ? "Retry upload"
          : "Upload securely"}
      </Button>
    </section>
  );
}
