import { useState } from "react";
import { Download, RefreshCw } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { Button, FieldError, PageHeader, PasswordInput } from "../components/common/UI";
import { PixelIcon } from "../components/landing/LandingVisuals";
import { getApiError } from "../api/axios";
import { useDownloadSharedFile } from "../hooks/useShare";

export default function PublicShare() {
  const { token } = useParams();
  return token ? <DownloadPanel key={token} token={token} /> : null;
}

function DownloadPanel({ token }: { token: string }) {
  const [password, setPassword] = useState("");
  const { data, error, isPending, mutate, reset } = useDownloadSharedFile();
  const message = error ? getApiError(error, "Could not check the link.") : "";
  const passwordError = /password/i.test(message);
  const unavailable =
    !passwordError && /expired|revoked|not found|unavailable|invalid.*link/i.test(message);

  return (
    <main className="page-shell center-page">
      <section className="surface single-panel">
        <PixelIcon kind={unavailable ? "timer" : data ? "shield" : "key"} />
        {unavailable ? (
          <>
            <PageHeader
              eyebrow="Secure download"
              title="link unavailable."
              description="This link may have expired or been revoked. Ask the sender for a new one."
            />
            <Link to="/" className="btn-secondary">
              Go home
            </Link>
          </>
        ) : data ? (
          <>
            <PageHeader
              eyebrow="Secure download"
              title="file ready."
              description="This download link is temporary. If it expires, check the share link again."
            />
            <p className="file-name">{data.file_name}</p>
            <a className="btn-primary" href={data.download_url} target="_blank" rel="noreferrer">
              <Download size={18} /> Download file
            </a>
            <Button variant="secondary" onClick={reset}>
              <RefreshCw size={17} /> Check link again
            </Button>
          </>
        ) : (
          <>
            <PageHeader
              eyebrow="Secure download"
              title="shared file."
              description="If the sender gave you a password, enter it below. Otherwise, leave the field blank."
            />
            <form
              className="form-stack"
              onSubmit={(event) => {
                event.preventDefault();
                mutate({ token, password: password || null });
              }}
            >
              <PasswordInput
                id="password"
                label="Password (optional)"
                maxLength={128}
                error={passwordError ? message : undefined}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
              {!passwordError && <FieldError>{message}</FieldError>}
              <Button type="submit" busy={isPending}>
                <Download size={18} /> {isPending ? "Checking link…" : "Get download link"}
              </Button>
            </form>
          </>
        )}
      </section>
    </main>
  );
}
