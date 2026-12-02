import { Link } from "react-router-dom";
import { Cloud, FileCheck2, LockKeyhole, ShieldCheck } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { ChipStrip, DotGrid, SectionBlock } from "../components/landing/LandingVisuals";

const securitySteps: [string, string, LucideIcon][] = [
  ["Validate file", "Allowed type and size confirmed", FileCheck2],
  ["Scan for malware", "Clean result required before upload", ShieldCheck],
  ["Store privately", "Cloudinary authenticated asset", Cloud],
];

export default function Landing() {
  return (
    <main className="landing">
      <section className="landing-shell hero" aria-labelledby="hero-title">
        <p className="eyebrow hero-eyebrow"><span aria-hidden="true" /> Your files. Your peace of mind.</p>
        <h1 id="hero-title">Secure file sharing for <span className="accent">private</span> documents.</h1>
        <div className="hero-lines">
          <p>Upload without worry.</p>
          <p>Share without exposure.</p>
          <p>Scan, store and expire links automatically.</p>
        </div>
        <p className="hero-description">Upload files safely, scan them before storage, and share access with expiring links and optional passwords.</p>
        <div className="hero-actions">
          <Link to="/register" className="landing-pill">Create account</Link>
          <Link to="/login" className="landing-pill landing-pill-secondary">Login</Link>
        </div>
        <DotGrid />
      </section>

      <ChipStrip />

      <section className="landing-shell features" aria-labelledby="features-title">
        <div className="features-intro">
          <p>One platform, two sides.</p>
          <h2 id="features-title">Upload with confidence.<br />Share with control.</h2>
        </div>

        <SectionBlock kind="upload" eyebrow="Upload" title="Secure Upload"
          description="Drop in your documents and we validate type and size, scan for malware, and store them privately before anything is shared."
          chips={["Type validation", "Malware scan", "Private storage"]}
          href="#secure-upload-card" />

        <div className="secure-upload-card" id="secure-upload-card" role="region" aria-labelledby="upload-file-title" tabIndex={-1}>
          <div className="upload-card-header">
            <div>
              <p>Secure upload</p>
              <h3 id="upload-file-title">project-details.pdf</h3>
            </div>
            <LockKeyhole size={24} strokeWidth={1.5} aria-hidden="true" />
          </div>
          <div className="upload-steps">
            {securitySteps.map(([title, text, Icon]) => (
              <div key={title} className="upload-step">
                <div className="upload-step-icon"><Icon size={23} strokeWidth={1.5} aria-hidden="true" /></div>
                <div><p className="upload-step-title">{title}</p><p className="upload-step-description">{text}</p></div>
              </div>
            ))}
          </div>
        </div>

        <SectionBlock kind="share" eyebrow="Share" title="Secure Share"
          description="Create links that expire on their own, protect them with an optional password, and stay in control of who opens your files."
          chips={["Expiring links", "Optional password", "Access control"]}
          href="/register" />
      </section>
    </main>
  );
}
