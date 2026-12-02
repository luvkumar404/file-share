import { useState } from "react";
import { Download, FileText, ShieldAlert } from "lucide-react";
import {
  Button,
  Chip,
  FieldError,
  PageHeader,
  PasswordInput,
  Pill,
} from "../components/common/UI";
import { LineIllustration } from "../components/landing/LandingVisuals";
import toast from "react-hot-toast";
import { useParams } from "react-router-dom";

import { getApiError } from "../api/axios";
import { useDownloadSharedFile } from "../hooks/useShare";
import type { SharedDownload } from "../types";

export default function PublicShare() {
  const { token } = useParams();
  const [password, setPassword] = useState("");
  const [download, setDownload] = useState<SharedDownload | null>(null);

  const mutation = useDownloadSharedFile();

  function handleGetDownloadLink() {
    if (!token) return;
    setDownload(null);
    mutation.mutate(
      { token, password: password || null },
      {
        onSuccess: (data) => {
          setDownload(data);
          toast.success("Secure download link is ready.");
        },
        onError: (error) =>
          toast.error(
            getApiError(error, "This share link is invalid or expired.")
          ),
      }
    );
  }

  const errorMessage = mutation.isError
    ? getApiError(mutation.error, "This share link is invalid or expired.")
    : "";
  const expired =
    /expired/i.test(errorMessage) && !/invalid|revoked/i.test(errorMessage);
  const unavailable =
    !expired &&
    /revoked|not found|unavailable|invalid.*link|invalid or expired/i.test(
      errorMessage
    );

  return (
    <main className="public-page page-shell">
      <section className="public-card surface">
        {expired || unavailable ? (
          <LineIllustration kind="share" />
        ) : (
          <div className="public-file-icon">
            <FileText size={32} aria-hidden="true" />
          </div>
        )}
        <PageHeader
          eyebrow="Secure download"
          title={expired ? "This link has" : unavailable ? "File" : "Shared"}
          accent={expired ? "expired" : unavailable ? "unavailable" : "file"}
          description="Validate this secure link to download."
        />
        <div className="notice">
          <ShieldAlert size={18} aria-hidden="true" />
          <p>
            Expired or revoked links cannot be downloaded. Enter a password if
            the sender has protected this link.
          </p>
        </div>
        <div className="form-stack">
          <PasswordInput
            id="password"
            label="Password"
            placeholder="Enter password if required"
            error={/password/i.test(errorMessage) ? errorMessage : undefined}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <Button
            type="button"
            className="w-full btn-filled"
            onClick={handleGetDownloadLink}
            busy={mutation.isPending}
          >
            <Download size={17} />
            {mutation.isPending ? "Checking link..." : "Get download link"}
          </Button>
        </div>
        <FieldError>
          {/password/i.test(errorMessage) ? "" : errorMessage}
        </FieldError>
        {(expired || unavailable) && (
          <Pill to="/" className="mt-5">
            Back to home
          </Pill>
        )}
        {download && (
          <div className="download-ready">
            <Chip tone="success">Ready to download</Chip>
            <h2>{download.file_name}</h2>
            <a
              href={download.download_url}
              className="btn-primary btn-filled w-full"
              target="_blank"
              rel="noreferrer"
            >
              <Download size={17} />
              Download file
            </a>
          </div>
        )}
      </section>
    </main>
  );
}
