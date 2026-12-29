/** Hand-drawn food stickers and doodles. All artwork is original and lives here as SVG. */
import type { CSSProperties, ReactNode } from "react";

const ink = "#2b1d14";
const art: Record<string, ReactNode> = {
  chai: (
    <>
      <path d="M32 46h56l-9 58H41z" fill="#d99a5b" />
      <path d="M34 58h52" />
      <path d="M50 70l2 24M70 70l-2 24M60 70v24" />
      <path d="M48 36c-8-9 6-13 0-24M66 36c-8-9 6-13 0-24" fill="none" />
    </>
  ),
  coffee: (
    <>
      <path d="M68 36l10-28 12 3" fill="none" strokeWidth="7" stroke="#e8902c" />
      <path d="M30 42h60l-8 66H38z" fill="#c4895a" />
      <path d="M26 34h68v11H26z" fill="#fbf3e4" />
      <rect x="44" y="56" width="17" height="17" rx="4" fill="#f3e2c8" transform="rotate(-14 52 64)" />
      <rect x="61" y="76" width="15" height="15" rx="4" fill="#f3e2c8" transform="rotate(18 68 83)" />
    </>
  ),
  burger: (
    <>
      <path d="M18 56c0-26 20-36 42-36s42 10 42 36z" fill="#f2bc6a" />
      <path d="M20 68c8-14 72-14 80 0-6 16-74 16-80 0z" fill="#e2a32b" />
      <path d="M22 62c10 8 18-6 28 2s20-8 30 0 14-2 18-2" fill="none" stroke="#3f8a3a" strokeWidth="6" />
      <path d="M18 76h84c0 18-12 24-42 24S18 94 18 76z" fill="#eaa952" />
      <path d="M44 34l2 4M62 30l1 4M78 38l-2 4" />
    </>
  ),
  sandwich: (
    <>
      <path d="M14 92L60 20l46 72z" fill="#f4cd84" />
      <path d="M32 70c9 8 14-4 24 2s18-6 32 2" fill="none" stroke="#4d9a43" strokeWidth="8" />
      <path d="M28 80h64" stroke="#d8452f" strokeWidth="7" />
      <path d="M22 88h76l-12 12-10-8-12 10-10-10-14 8z" fill="#ffd24a" />
      <path d="M50 46l3 3M66 52l3 3M59 36l2 3" />
    </>
  ),
  pizza: (
    <>
      <path d="M60 108L20 30c24-16 56-16 80 0z" fill="#ffd04d" />
      <path d="M20 30c24-16 56-16 80 0l-6 12c-22-12-46-12-68 0z" fill="#d98a3a" />
      <circle cx="48" cy="52" r="9" fill="#cf3f2b" />
      <circle cx="74" cy="56" r="8" fill="#cf3f2b" />
      <circle cx="60" cy="78" r="7" fill="#cf3f2b" />
      <path d="M62 44l8-4M42 68l6 5" stroke="#3f8a3a" strokeWidth="5" />
    </>
  ),
  maggi: (
    <>
      <path d="M74 54L96 10M84 56l24-34" fill="none" strokeWidth="5" />
      <path d="M22 60c-2-18 16-20 22-12 2-14 24-14 28-2 10-8 28-2 26 14z" fill="#ffd44f" />
      <path d="M32 54c8-8 8 8 16 0s8 8 16 0 8 8 16 0 8 4 10 2" fill="none" />
      <path d="M14 60h92c-2 28-20 42-46 42S16 88 14 60z" fill="#d8452f" />
      <path d="M30 78c16 8 44 8 60 0" fill="none" stroke="#fbf3e4" />
    </>
  ),
  fries: (
    <>
      <path d="M36 58l-8-38 12-3 8 40M50 56l-3-46h13l1 46M64 56l6-44 12 2-7 44M76 60l16-34 10 6-14 34" fill="#ffd04d" />
      <path d="M28 52c18 14 46 14 64 0l-9 56H37z" fill="#d8452f" />
      <circle cx="60" cy="82" r="12" fill="#fbf3e4" />
    </>
  ),
  donut: (
    <>
      <circle cx="60" cy="62" r="44" fill="#e5a457" />
      <path d="M60 22c28 0 40 20 38 38-2 14-12 6-16 18s-18 4-24 14-20 0-24-10-14-8-12-22c0-22 14-38 38-38z" fill="#6b3a22" />
      <circle cx="60" cy="60" r="13" fill="#f4ecdf" />
      <path d="M40 40l7 4M72 34l-3 8M84 56l-8 2M40 66l3 8M66 82l8-4" stroke="#ffd04d" strokeWidth="5" />
    </>
  ),
};

export type StickerName = "chai" | "coffee" | "burger" | "sandwich" | "pizza" | "maggi" | "fries" | "donut";

/** A die-cut sticker: the drawing twice, the lower copy swollen into a white border. */
export function Sticker({ name, className = "", style }: { name: StickerName; className?: string; style?: CSSProperties }) {
  return (
    <span className={`sticker ${className}`} style={style} aria-hidden="true">
      <svg viewBox="-10 -10 140 140" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <g className="cut">{art[name]}</g>
        <g>{art[name]}</g>
      </svg>
    </span>
  );
}

const lines = {
  arrow: "M6 14c30-10 70 0 78 44M70 50l14 10 8-16",
  loop: "M4 40c20-34 62-30 52-4-8 20-30-2-6-18 14-9 32-6 46 6",
  star: "M50 6c3 26 10 36 40 44-30 7-37 17-40 44-4-27-12-37-40-44 30-8 36-18 40-44z",
  squiggle: "M4 30c10-22 18 22 30 0s18 22 30 0 18 22 30 0",
  heart: "M50 86C10 58 6 30 24 18c12-7 22 0 26 12 5-14 18-18 29-10 18 15 6 42-29 66z",
  burst: "M50 8v20M82 22L68 36M94 52H74M18 22l14 14M6 52h20",
};

export function Doodle({ name, className = "", style }: { name: keyof typeof lines; className?: string; style?: CSSProperties }) {
  return (
    <svg
      className={`doodle ${className}`}
      style={style}
      viewBox={name === "squiggle" ? "0 14 100 32" : "0 0 100 100"}
      preserveAspectRatio={name === "squiggle" ? "none" : undefined}
      aria-hidden="true"
    >
      <path d={lines[name]} />
    </svg>
  );
}
