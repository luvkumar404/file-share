import { useRef, useState } from "react";
import { CloudUpload, ShieldCheck } from "lucide-react";
import toast from "react-hot-toast";
import { Button, Dropzone, FieldError, ProgressBar } from "../common/UI";
import UploadCard from "./UploadCard";
import { getApiError } from "../../api/axios";
import { useUploadFile } from "../../hooks/useFiles";
import {
  ALLOWED_FILE_EXTENSIONS,
  MAX_FILE_SIZE_BYTES,
  MAX_FILE_SIZE_MB,
} from "../../utils/constants";

function validate(file: File) {
  const extension = file.name.slice(file.name.lastIndexOf(".") + 1).toLowerCase();
  if (!file.name.includes(".") || !ALLOWED_FILE_EXTENSIONS.includes(extension))
    return "Choose a PDF, DOCX, TXT, PNG, JPG or JPEG file.";
  if (!file.size) return "This file is empty. Choose another file.";
  if (file.size > MAX_FILE_SIZE_BYTES) return `Choose a file up to ${MAX_FILE_SIZE_MB} MB.`;
  return "";
}

export default function FileUpload({ onUploaded }: { onUploaded: () => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
  const upload = useUploadFile();
  const error = file ? validate(file) : "";

  function select(next: File | null) {
    if (upload.isPending) return;
    upload.reset();
    setFile(next);
    setProgress(0);
  }

  function submit() {
    if (!file || error) return;
    upload.mutate(
      {
        file,
        onUploadProgress: (event) => {
          if (event.total) setProgress(Math.round((event.loaded * 100) / event.total));
        },
      },
      {
        onSuccess: () => {
          toast.success("File scanned and stored privately.");
          setFile(null);
          setProgress(0);
          onUploaded();
        },
        onError: () => setProgress(0),
      }
    );
  }

  return (
    <section className="upload-section surface" aria-labelledby="upload-heading">
      <h2 id="upload-heading">upload a file.</h2>
      {file ? (
        <>
          <UploadCard
            file={file}
            error={error}
            pending={upload.isPending}
            progress={progress}
            onRemove={() => select(null)}
          />
          {upload.isPending && (
            <ProgressBar
              value={progress}
              label={progress < 100 ? "Uploading…" : "Scanning and storing…"}
            />
          )}
          {upload.isError && <FieldError>{getApiError(upload.error, "Upload failed.")}</FieldError>}
          <Button
            className="w-full"
            onClick={submit}
            busy={upload.isPending}
            disabled={Boolean(error)}
          >
            <CloudUpload size={18} />
            {upload.isPending ? "Uploading…" : upload.isError ? "Retry upload" : "Upload securely"}
          </Button>
        </>
      ) : (
        <>
          <Dropzone
            dragging={dragging}
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);
              if (event.dataTransfer.files.length > 1) toast.error("Choose one file at a time.");
              else if (event.dataTransfer.files[0]) select(event.dataTransfer.files[0]);
            }}
          >
            <input
              ref={inputRef}
              type="file"
              hidden
              aria-label="Choose a file to upload"
              accept={ALLOWED_FILE_EXTENSIONS.map((ext) => "." + ext).join(",")}
              onChange={(event) => {
                const chosen = event.target.files?.[0];
                if (chosen) select(chosen);
              }}
            />
            <img src="/folder.svg" alt="" width="60" height="48" />
            <p>{dragging ? "Drop to select" : "Drag and drop a file"}</p>
            <Button onClick={() => inputRef.current?.click()}>
              <CloudUpload size={19} /> Choose file
            </Button>
            <p className="field-hint">
              PDF, DOCX, TXT, PNG, JPG, JPEG
              <br />
              Up to {MAX_FILE_SIZE_MB} MB per file
            </p>
          </Dropzone>
          <p className="scan-caption">
            <ShieldCheck size={18} /> Scanned before storage
          </p>
        </>
      )}
    </section>
  );
}
