import { useState } from "react";
import { ArrowRight, CircleHelp, LockKeyhole } from "lucide-react";
import { Link } from "react-router-dom";
import { Modal } from "../components/common/UI";
import { FolderArt, PixelIcon } from "../components/landing/LandingVisuals";
import { useAuth } from "../hooks/useAuth";
import { MAX_FILE_SIZE_MB } from "../utils/constants";

const features = [
  {
    icon: "shield",
    title: "malware scanning",
    text: "We scan every upload for malware before storing it privately.",
  },
  {
    icon: "timer",
    title: "expiring links",
    text: "Set a time limit on each link. Access ends automatically when it expires.",
  },
  {
    icon: "key",
    title: "password protection",
    text: "Add a password so only people who know it can download your file.",
  },
] as const;

const steps = [
  [
    "Upload a file",
    `Choose a document or image up to ${MAX_FILE_SIZE_MB} MB. We check its type and scan it for malware.`,
  ],
  [
    "Create a link",
    "Select Share, choose when the link expires, and add a password if you want one.",
  ],
  [
    "Send the link",
    "Copy the link and send it to your recipient. They can download the file without an account.",
  ],
];

export default function Landing() {
  const { isAuthenticated } = useAuth();
  const [explaining, setExplaining] = useState(false);
  const start = (
    <Link className="btn-primary" to={isAuthenticated ? "/dashboard" : "/register"}>
      {isAuthenticated ? "Go to my files" : "Start sharing"} <ArrowRight size={20} />
    </Link>
  );

  return (
    <main className="page-shell landing">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="chip hero-label">
            <LockKeyhole size={15} strokeWidth={2.5} /> Secure file sharing
          </p>
          <h1 id="hero-title">
            share files.
            <br />
            stay in{" "}
            <span className="underlined">
              control.
              <svg
                viewBox="0 0 266 18"
                preserveAspectRatio="none"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M2 12C64 2 181-5 262 6c6 1 4 6-1 6C182 6 81 9 5 18c-6 0-6-5-3-6Z" />
              </svg>
            </span>
          </h1>
          <p className="hero-description">
            Share documents and images with expiring links, optional passwords, and built-in malware
            scanning.
          </p>
          <div className="hero-actions">
            {start}
            <button className="btn-secondary" onClick={() => setExplaining(true)}>
              <CircleHelp size={19} /> How it works
            </button>
          </div>
        </div>
        <FolderArt />
      </section>
      <section className="features" aria-label="Sharing features">
        {features.map(({ icon, title, text }) => (
          <article key={icon} className="surface feature">
            <PixelIcon kind={icon} />
            <h2>{title}</h2>
            <p>{text}</p>
          </article>
        ))}
      </section>
      {explaining && (
        <Modal eyebrow="SecureShare" title="how it works." onClose={() => setExplaining(false)}>
          <ol className="steps">
            {steps.map(([title, description], i) => (
              <li key={title}>
                <span className="step-number">0{i + 1}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              </li>
            ))}
          </ol>
          {start}
        </Modal>
      )}
    </main>
  );
}
