import { useId } from "react";

function Spark({
  x,
  y,
  size,
  color = "currentColor",
}: {
  x: number;
  y: number;
  size: number;
  color?: string;
}) {
  return (
    <path
      fill={color}
      transform={`translate(${x} ${y}) scale(${size / 9})`}
      d="M4 0h1v2h1v1h1v1h2v1H7v1H6v1H5v2H4V7H3V6H2V5H0V4h2V3h1V2h1z"
    />
  );
}

export function FolderArt() {
  const pattern = useId();
  return (
    <svg className="folder-art" viewBox="0 0 500 400" fill="currentColor" aria-hidden="true">
      <defs>
        <pattern id={pattern} patternUnits="userSpaceOnUse" width="84" height="56">
          <g
            fontFamily="var(--font-mono)"
            fontSize="10"
            fontWeight="700"
            letterSpacing="8"
            fill="#9d5900"
          >
            <text x="4" y="11">
              t%S;oX
            </text>
            <text x="4" y="25">
              :SoXt;
            </text>
            <text x="4" y="39">
              X;to%S
            </text>
            <text x="4" y="53">
              o:S%Xt
            </text>
          </g>
        </pattern>
      </defs>
      <Spark x={24} y={62} size={46} color="var(--honu-blue)" />
      <Spark x={81} y={40} size={18} />
      <Spark x={416} y={93} size={51} />
      <Spark x={460} y={74} size={21} color="var(--honu-violet)" />
      <Spark x={9} y={281} size={30} />
      <Spark x={39} y={320} size={16} color="var(--honu-blue)" />
      <path d="M14 224h10v10H14zM415 177h10v10h-10zM178 368h9v9h-9z" fill="var(--honu-violet)" />
      <path d="M222 10h9v9h-9zM462 305h10v10h-10z" fill="var(--honu-tomato)" />
      <g className="art-shadow">
        {/* Folder back and two files */}
        <path d="M62 134h10v-10h108v10h13v10h188v10h10v156H62z" />
        <path fill="#eaa21a" d="M69 141h10v-10h94v10h13v10h188v10h10v142H69z" />
        <g transform="rotate(-12 172 131)">
          <path d="M95 61h9v-9h140v9h9v171H95z" />
          <path fill="white" d="M102 68h9v-9h126v9h9v157H102z" />
          <path fill="var(--honu-violet)" d="M111 68h126v112H111z" />
          <path fill="var(--honu-yellow)" d="M130 90h6v-6h14v6h6v14h-6v6h-14v-6h-6z" />
          <path d="M111 150h10v-10h10v-10h10v-10h10v10h10v10h10v-10h10v-10h10v-10h10v-10h10v10h10v10h10v10h6v50H111z" />
          <path fill="white" d="M181 130h10v-10h10v-10h10v10h10v10h-10v-5h-10v5h-10v7h-10z" />
        </g>
        <g transform="rotate(10 309 116)">
          <path d="M235 48h9v-9h102v10h10v10h10v10h10v10h10v145H235z" />
          <path fill="white" d="M242 55h9v-9h88v40h40v131H242z" />
          <path fill="var(--honu-surface-muted)" d="M346 49h3v10h10v10h10v10h-23z" />
          <path fill="var(--honu-blue)" d="M260 68h52v10h-52z" />
          <path d="M260 96h100v7H260zM260 115h85v7h-85zM260 134h100v7H260zM260 153h61v7h-61z" />
        </g>

        {/* Pixel folder and glyph texture */}
        <path d="M62 134h10v-10h108v10h12v10h12v10h176v10h11v173h-11v11H73v-11H62z" />
        <path
          fill="var(--honu-yellow)"
          d="M69 141h10v-10h94v10h12v10h12v10h176v10h11v159h-11v11H80v-11H69z"
        />
        <path fill={`url(#${pattern})`} opacity=".27" d="M78 142h95v10h12v10h12v8h179v160H78z" />
        <path fill="#ffec91" d="M69 141h10v-10h94v8H79v21H69zM197 161h176v8H197z" />
        <path fill="#efa71f" d="M376 171h8v159h-11v11H80v-10h284v-10h12z" />
        <path d="M155 214h24v39h-24zM251 214h24v39h-24zM179 263h12v12h48v-12h12v16h-12v9h-48v-9h-12z" />
        <path fill="var(--honu-tomato)" d="M127 258h30v15h-30zM273 258h30v15h-30z" />
      </g>
      <g className="art-shadow">
        {/* Padlock */}
        <path d="M335 284v-56h10v-12h12v-10h46v10h12v12h10v56h-25v-46h-10v-7h-20v7h-10v46z" />
        <path
          fill="white"
          d="M342 277v-42h10v-12h12v-10h32v10h12v12h10v42h-11v-46h-10v-7h-34v7h-10v46z"
        />
        <path d="M316 272h10v-10h108v10h10v89h-10v10H326v-10h-10z" />
        <path fill="var(--honu-blue)" d="M323 279h10v-10h94v10h10v75h-10v10h-94v-10h-10z" />
        <path fill="#8ea0ff" d="M323 279h10v-10h94v8h-94v13h-10z" />
        <path fill="#1b30be" d="M429 279h8v75h-10v10h-94v-8h86v-10h10z" />
        <path d="M363 303h8v-8h18v8h8v18h-8v20h-18v-20h-8z" />
        <path fill="white" d="M369 308h7v-7h8v7h7v9h-8v18h-6v-18h-8z" />
      </g>
    </svg>
  );
}

export function PixelIcon({ kind }: { kind: "shield" | "timer" | "key" }) {
  return (
    <svg className="pixel-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      {kind === "shield" ? (
        <>
          <path d="M2 4h5V3h3V2h4v1h3v1h5v10h-1v3h-2v2h-2v2h-3v2h-4v-2H7v-2H5v-2H3v-3H2z" />
          <path
            fill="var(--honu-blue)"
            d="M4 6h4V5h3V4h2v1h3v1h4v8h-1v2h-2v2h-3v2h-4v-2H7v-2H5v-2H4z"
          />
          <path fill="white" d="M7 11h2v2h2v-2h2V9h2V7h2v4h-2v2h-2v2h-2v1H9v-2H7z" />
        </>
      ) : kind === "timer" ? (
        <>
          <path d="M4 2h16v3h-1v4h-2v2h-2v2h2v2h2v4h1v3H4v-3h1v-4h2v-2h2v-2H7V9H5V5H4z" />
          <path fill="var(--honu-yellow)" d="M5 3h14v1H5zm0 17h14v1H5z" />
          <path fill="white" d="M7 5h10v4h-2v2h-2v2h2v2h2v4H7v-4h2v-2h2v-2H9V9H7z" />
          <path
            fill="var(--honu-yellow)"
            d="M7 7h10v2h-2v2h-2v2h-2v-2H9V9H7zm0 10h2v-1h2v-2h2v2h2v1h2v2H7z"
          />
        </>
      ) : (
        <>
          <path d="M2 15h2v-2h2v-2h2V9h2V5h2V3h2V2h6v2h2v2h1v6h-2v2h-2v1h-5v2h-3v3H8v3H2z" />
          <path
            fill="var(--honu-violet)"
            d="M4 16h2v-2h2v-2h2v-2h2V6h2V4h5v2h2v5h-2v2h-6v2H9v3H6v3H4z"
          />
          <path d="M15 6h4v4h-4z" />
          <path fill="white" d="M16 7h2v2h-2z" />
        </>
      )}
    </svg>
  );
}
