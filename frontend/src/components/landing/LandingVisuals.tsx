import { Link } from "react-router-dom";

const features = ["Malware scan", "Expiring links", "Optional password", "Private storage", "Download limits"];

export function ChipStrip() {
  return (
    <div className="chip-strip">
      <div className="chip-strip-scroll" role="region" aria-label="Security features; scroll for more" tabIndex={0}>
        <div className="chip-strip-track">{features.map((feature) => <span className="feature-chip" key={feature}>{feature}</span>)}</div>
      </div>
    </div>
  );
}

// A deterministic SVG stays crisp at every width without a canvas runtime.
export function DotGrid() {
  const dots = [];
  for (let row = 0; row <= 40; row++) {
    for (let col = 0; col <= 60; col++) {
      const x = col * 15;
      const y = row * 15;
      const diagonal = x + y * 0.94;
      const band = Math.max(Math.exp(-(((diagonal - 560) / 64) ** 2)), Math.exp(-(((diagonal - 940) / 70) ** 2)));
      const edge = Math.min(1, x / 90, (900 - x) / 90, y / 65, (600 - y) / 65);
      dots.push(<circle key={`${row}-${col}`} cx={x} cy={y} r={1.05 + band * 3.3} fill={band > 0.07 ? "var(--accent)" : "#EDEDF0"} opacity={Math.max(0, edge) * (band > 0.07 ? 0.3 + band * 0.7 : 1)} />);
    }
  }
  return <svg className="dot-grid" viewBox="0 0 900 600" fill="none" aria-hidden="true">{dots}</svg>;
}

export function LineIllustration({ kind }: { kind: "upload" | "share" }) {
  return (
    <svg className="line-illustration" viewBox="0 0 280 240" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {kind === "upload" ? <>
        <path d="m140 82 73 36-73 39-73-39 73-36Z M67 118v64l73 38 73-38v-64 M140 157v63" />
        <path d="m67 118-35-35 73-36 35 35 35-35 73 36-35 35 M67 118l-27 37 72 37 28-35 28 35 72-37-27-37" />
        <path d="m106 100 70 36 M140 183v26 M140 20v32 M125 35l15-15 15 15" strokeDasharray="5 6" />
      </> : <>
        <rect x="44" y="92" width="192" height="127" rx="9" />
        <path d="m47 99 93 67 93-67 M48 213l66-65 M232 213l-66-65" />
        <rect x="107" y="55" width="66" height="52" rx="9" />
        <path d="M120 55V39a20 20 0 0 1 40 0v16 M140 77v10 M26 62h17 M34 54v16 M220 39h17 M228 31v16" />
        <circle cx="140" cy="76" r="3" />
      </>}
    </svg>
  );
}

type SectionBlockProps = {
  kind: "upload" | "share";
  eyebrow: string;
  title: string;
  description: string;
  chips: string[];
  href: string;
};

export function SectionBlock({ kind, eyebrow, title, description, chips, href }: SectionBlockProps) {
  return (
    <section className="feature-block" aria-labelledby={`${kind}-title`}>
      <div className="feature-copy">
        <p className="eyebrow">{eyebrow}</p>
        <h3 id={`${kind}-title`}>{title}</h3>
        <p className="feature-description">{description}</p>
        <div className="feature-chips">{chips.map((chip) => <span className="feature-chip" key={chip}>{chip}</span>)}</div>
        {href.startsWith("#") ? <a className="know-more" href={href}>Know more</a> : <Link className="know-more" to={href}>Know more</Link>}
      </div>
      <LineIllustration kind={kind} />
    </section>
  );
}
