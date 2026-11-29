import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp, ease, progress, rand } from "../lib/anim";
import { CHALK, HAND, chalkColor } from "./theme";
import { ICONS, IconName } from "./icons";

/* ------------------------------------------------------------------ */
/* Board + chalk texture                                               */
/* ------------------------------------------------------------------ */

/** SVG filter defs: `chalkFx` gives strokes/text a grainy, slightly rough chalk look. */
export const ChalkDefs: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <defs>
      <filter id="chalkFx" x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={4} result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -2.2 1.75" result="grain" />
        <feComposite in="SourceGraphic" in2="grain" operator="in" result="g" />
        <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves={2} seed={9} result="w" />
        <feDisplacementMap in="g" in2="w" scale={2.5} xChannelSelector="R" yChannelSelector="G" result="d" />
        <feGaussianBlur in="d" stdDeviation={0.35} result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="d" />
        </feMerge>
      </filter>
    </defs>
  </svg>
);

/** Everything drawn "in chalk" goes inside this layer (one filter pass for the whole frame). */
export const ChalkLayer: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ filter: "url(#chalkFx)" }}>{children}</AbsoluteFill>
);

/** Dark green slate with smudges, ghost writing and a wooden frame + chalk tray. */
export const Board: React.FC<{ seed?: number; frame?: boolean }> = ({ seed = 1, frame = true }) => {
  const { width: W, height: H } = useVideoConfig();
  const F = Math.round(Math.min(W, H) * 0.022);
  return (
    <AbsoluteFill style={{ background: CHALK.boardDark }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 50% 40%, #2b3d33 0%, ${CHALK.board} 45%, ${CHALK.boardDark} 100%)`,
        }}
      />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <defs>
          <filter id="smudge" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={38} />
          </filter>
          <filter id="ghost">
            <feGaussianBlur stdDeviation={2.2} />
          </filter>
        </defs>
        {/* eraser smudges */}
        <g filter="url(#smudge)">
          {Array.from({ length: 9 }).map((_, i) => (
            <ellipse
              key={i}
              cx={rand(seed * 31 + i) * W}
              cy={rand(seed * 17 + i * 3) * H}
              rx={W * (0.15 + rand(i + seed) * 0.25)}
              ry={H * (0.03 + rand(i * 7 + seed) * 0.05)}
              fill="#ffffff"
              opacity={0.035 + rand(i * 13) * 0.03}
              transform={`rotate(${-10 + rand(i * 5) * 20} ${rand(seed * 31 + i) * W} ${rand(seed * 17 + i * 3) * H})`}
            />
          ))}
        </g>
        {/* ghost of old, erased writing */}
        <g filter="url(#ghost)" stroke="#ffffff" strokeOpacity={0.05} fill="none" strokeWidth={3}>
          {Array.from({ length: 7 }).map((_, i) => {
            const x0 = rand(seed * 5 + i * 11) * W * 0.8;
            const y0 = rand(seed * 9 + i * 19) * H;
            const len = W * (0.15 + rand(i * 3 + seed) * 0.3);
            let d = `M${x0} ${y0}`;
            for (let k = 1; k < 14; k++) d += ` L${x0 + (len * k) / 14} ${y0 + Math.sin(k * 1.9 + i) * 9}`;
            return <path key={i} d={d} />;
          })}
        </g>
        {/* chalk dust specks */}
        {Array.from({ length: 140 }).map((_, i) => (
          <circle key={i} cx={rand(i * 3.1 + seed) * W} cy={rand(i * 7.7 + seed) * H} r={0.6 + rand(i) * 1.1} fill="#fff" opacity={0.05 + rand(i * 2) * 0.08} />
        ))}
      </svg>
      {frame && (
        <>
          <AbsoluteFill
            style={{
              border: `${F}px solid ${CHALK.wood}`,
              boxShadow: `inset 0 0 0 2px ${CHALK.woodDark}, inset 0 0 40px rgba(0,0,0,0.6)`,
              borderImage: `linear-gradient(135deg, #7a5030, ${CHALK.woodDark} 40%, #80552f 60%, ${CHALK.woodDark}) 1`,
            }}
          />
        </>
      )}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,0.45) 100%)" }} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Text                                                                */
/* ------------------------------------------------------------------ */

type Span = { t: string; c: string };
const parse = (text: string, base: string): Span[][] => {
  const lines: Span[][] = [[]];
  const re = /\{(\w+|#[0-9a-fA-F]{3,8}):([^}]+)\}/g;
  const spans: Span[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) spans.push({ t: text.slice(last, m.index), c: base });
    spans.push({ t: m[2], c: chalkColor(m[1]) });
    last = m.index + m[0].length;
  }
  if (last < text.length) spans.push({ t: text.slice(last), c: base });
  for (const s of spans) {
    s.t.split("\n").forEach((p, i) => {
      if (i > 0) lines.push([]);
      if (p) lines[lines.length - 1].push({ t: p, c: s.c });
    });
  }
  return lines;
};
const plain = (text: string) => text.replace(/\{(\w+|#[0-9a-fA-F]{3,8}):([^}]+)\}/g, "$2");

let measureCtx: CanvasRenderingContext2D | null = null;
/** Width in px of `text` in `font` at `size` (uses canvas; fonts are loaded before render). */
export const measure = (text: string, size: number, font: string) => {
  if (typeof document === "undefined") return text.length * size * 0.5;
  measureCtx = measureCtx ?? document.createElement("canvas").getContext("2d");
  if (!measureCtx) return text.length * size * 0.5;
  measureCtx.font = `${size}px ${font}`;
  return measureCtx.measureText(text).width;
};
/** Largest size ≤ `size` at which every line of `text` fits in `width`. */
export const fitSize = (text: string, size: number, font: string, width: number) => {
  const widest = Math.max(...plain(text).split("\n").map((l) => measure(l, size, font)));
  return widest > width ? Math.floor((size * width) / widest) : size;
};

/** How many frames writing `text` takes at a natural chalk speed. */
export const writeFrames = (text: string, cps = 26) => Math.max(8, Math.round((plain(text).length / cps) * 30));

export type CTextProps = {
  text: string;
  x: number;
  y: number;
  size?: number;
  color?: string;
  /** first frame of the write-on */
  start?: number;
  /** frames to write the whole text; default from length */
  dur?: number;
  /** fade out at this frame */
  end?: number;
  align?: "center" | "left" | "right";
  font?: string;
  width?: number;
  lineHeight?: number;
  rotate?: number;
  /** "write" = left-to-right reveal, "pop" = scale in, "none" = just there */
  mode?: "write" | "pop" | "none";
  opacity?: number;
};

/** Handwritten chalk text that writes itself on, line by line. `y` is the top of the block. */
export const CText: React.FC<CTextProps> = ({
  text,
  x,
  y,
  size = 48,
  color = "white",
  start = 0,
  dur,
  end,
  align = "center",
  font = HAND,
  width = 640,
  lineHeight = 1.12,
  rotate = 0,
  mode = "write",
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  if (frame < start) return null;
  size = fitSize(text, size, font, width * 0.97);
  const lines = parse(text, chalkColor(color));
  const total = dur ?? writeFrames(text);
  const lens = lines.map((l) => Math.max(1, l.reduce((a, s) => a + s.t.length, 0)));
  const sum = lens.reduce((a, b) => a + b, 0);
  const out = end === undefined ? 1 : 1 - progress(frame, end - 8, end, ease.in);
  const left = align === "center" ? x - width / 2 : align === "left" ? x : x - width;
  const popS = mode === "pop" ? interpolate(frame - start, [0, 6, 10], [0.3, 1.12, 1], clamp) : 1;
  let acc = 0;
  return (
    <div
      style={{
        position: "absolute",
        left,
        top: y,
        width,
        textAlign: align,
        fontFamily: font,
        fontSize: size,
        lineHeight,
        color: chalkColor(color),
        opacity: out * opacity,
        transform: `rotate(${rotate}deg) scale(${popS})`,
        transformOrigin: align === "center" ? "50% 50%" : align === "left" ? "0% 50%" : "100% 50%",
        whiteSpace: "pre",
      }}
    >
      {lines.map((l, i) => {
        const a = acc / sum;
        acc += lens[i];
        const b = acc / sum;
        const p = mode === "write" ? interpolate(frame, [start + a * total, start + b * total], [0, 1], clamp) : 1;
        return (
          <div key={i}>
            <span style={{ display: "inline-block", clipPath: `inset(-20% ${(1 - p) * 100}% -20% -5%)` }}>
              {l.length === 0 ? " " : l.map((s, k) => <span key={k} style={{ color: s.c }}>{s.t}</span>)}
            </span>
          </div>
        );
      })}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Drawn strokes                                                       */
/* ------------------------------------------------------------------ */

/** Full-frame SVG to hold <Draw> strokes. */
export const Sketch: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { width, height } = useVideoConfig();
  return (
    <svg width={width} height={height} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      {children}
    </svg>
  );
};

/** A path that draws itself on between `start` and `start+dur`. */
export const Draw: React.FC<{
  d: string;
  start?: number;
  dur?: number;
  color?: string;
  width?: number;
  fill?: string;
  fillOpacity?: number;
  opacity?: number;
  dash?: string;
}> = ({ d, start = 0, dur = 15, color = "white", width = 4, fill, fillOpacity = 0.25, opacity = 1, dash }) => {
  const frame = useCurrentFrame();
  const p = progress(frame, start, start + dur, ease.inOut);
  if (p <= 0) return null;
  return (
    <>
      {fill && <path d={d} fill={chalkColor(fill)} opacity={p * fillOpacity * opacity} stroke="none" />}
      <path
        d={d}
        pathLength={1}
        fill="none"
        stroke={chalkColor(color)}
        strokeWidth={width}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={dash ?? "1 1"}
        strokeDashoffset={dash ? 0 : 1 - p}
        opacity={dash ? p * opacity : opacity}
      />
    </>
  );
};

/** Hand-drawn ellipse that circles a point — the "THIS ONE" mark. */
export const circlePath = (cx: number, cy: number, rx: number, ry: number, seed = 1) => {
  let d = "";
  const n = 40;
  for (let i = 0; i <= n + 6; i++) {
    const a = -Math.PI * 0.6 + (i / n) * Math.PI * 2;
    const wob = 1 + (rand(seed + i) - 0.5) * 0.06 + (i / n) * 0.06;
    const x = cx + Math.cos(a) * rx * wob;
    const y = cy + Math.sin(a) * ry * wob;
    d += `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)} `;
  }
  return d;
};

/** Slightly wavy underline from x1 to x2. */
export const underlinePath = (x1: number, x2: number, y: number, seed = 2) => {
  let d = `M${x1} ${y}`;
  const n = 12;
  for (let i = 1; i <= n; i++) d += ` L${(x1 + ((x2 - x1) * i) / n).toFixed(1)} ${(y + (rand(seed + i) - 0.5) * 5 + Math.sin(i) * 1.5).toFixed(1)}`;
  return d;
};

/** Arrow from (x1,y1) to (x2,y2) with a slight curve. */
export const arrowPath = (x1: number, y1: number, x2: number, y2: number, bend = 0.15) => {
  const mx = (x1 + x2) / 2 - (y2 - y1) * bend;
  const my = (y1 + y2) / 2 + (x2 - x1) * bend;
  const a = Math.atan2(y2 - my, x2 - mx);
  const h = 18;
  const l = `L${x2 - Math.cos(a - 0.5) * h} ${y2 - Math.sin(a - 0.5) * h}`;
  const r = `M${x2} ${y2} L${x2 - Math.cos(a + 0.5) * h} ${y2 - Math.sin(a + 0.5) * h}`;
  return `M${x1} ${y1} Q${mx} ${my} ${x2} ${y2} ${l} ${r}`;
};

/** Rough rectangle outline (slightly overshooting corners, like quick chalk). */
export const roughRect = (x: number, y: number, w: number, h: number, seed = 3) => {
  const j = (k: number) => (rand(seed + k) - 0.5) * 4;
  return `M${x - 3 + j(1)} ${y + j(2)} L${x + w + 3} ${y + j(3)} M${x + w + j(4)} ${y - 3} L${x + w + j(5)} ${y + h + 3} M${x + w + 3} ${y + h + j(6)} L${x - 3} ${y + h + j(7)} M${x + j(8)} ${y + h + 3} L${x + j(9)} ${y - 3}`;
};

/** Diagonal hatch lines covering a rect (clip them to the rect where they're used). */
export const hatchPath = (x: number, y: number, w: number, h: number, gap = 12) => {
  let d = "";
  for (let k = -h; k < w; k += gap) d += `M${(x + k).toFixed(1)} ${y + h} L${(x + k + h).toFixed(1)} ${y} `;
  return d;
};

/* ------------------------------------------------------------------ */
/* Icons                                                               */
/* ------------------------------------------------------------------ */

/** A chalk drawing from the icon library, centred on (x,y), drawn on over `dur` frames. */
export const Icon: React.FC<{
  name: IconName;
  x: number;
  y: number;
  size?: number;
  start?: number;
  dur?: number;
  color?: string;
  width?: number;
  scale?: number;
  rotate?: number;
  opacity?: number;
}> = ({ name, x, y, size = 120, start = 0, dur = 18, color = "white", width = 3.2, scale = 1, rotate = 0, opacity = 1 }) => {
  const frame = useCurrentFrame();
  if (frame < start) return null;
  const paths = ICONS[name];
  const n = paths.length;
  const s = (size / 100) * scale;
  return (
    <svg
      width={size * scale * 1.3}
      height={size * scale * 1.3}
      viewBox="-15 -15 130 130"
      style={{
        position: "absolute",
        left: x - (size * scale * 1.3) / 2,
        top: y - (size * scale * 1.3) / 2,
        overflow: "visible",
        transform: `rotate(${rotate}deg)`,
        opacity,
      }}
    >
      {paths.map((d, i) => {
        const a = start + (i / n) * dur;
        const p = progress(frame, a, a + Math.max(4, dur / n) + 2, ease.inOut);
        return (
          <path
            key={i}
            d={d}
            pathLength={1}
            fill="none"
            stroke={chalkColor(color)}
            strokeWidth={width / s}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="1 1"
            strokeDashoffset={1 - p}
          />
        );
      })}
    </svg>
  );
};
