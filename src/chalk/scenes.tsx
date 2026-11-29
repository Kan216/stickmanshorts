import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { clamp, countUp, ease, pop, progress, sec } from "../lib/anim";
import { Sfx } from "../components/Sound";
import { CText, Draw, Icon, Sketch, arrowPath, circlePath, fitSize, hatchPath, roughRect, underlinePath, writeFrames } from "./Chalk";
import { IconName } from "./icons";
import { CHALK, HAND, MARKER, chalkColor, fmt } from "./theme";

/** Layout helper: portrait shorts vs landscape long-form. */
export const useLayout = () => {
  const { width: W, height: H } = useVideoConfig();
  const portrait = H > W;
  return {
    W,
    H,
    portrait,
    /** left/right margin inside the wooden frame */
    m: portrait ? 52 : 70,
    titleY: portrait ? 92 : 38,
    titleSize: portrait ? 54 : 50,
    /** content box */
    top: portrait ? 250 : 130,
    bottom: portrait ? 900 : H - 50,
  };
};

/** Scene title written at the top with a wavy underline. */
export const SceneTitle: React.FC<{ text: string; start?: number; size?: number; color?: string; y?: number }> = ({
  text,
  start = 0,
  size,
  color = "yellow",
  y,
}) => {
  const L = useLayout();
  const s = size ?? L.titleSize;
  const ty = y ?? L.titleY;
  const lines = text.split("\n").length;
  const longest = Math.max(...text.replace(/\{\w+:([^}]+)\}/g, "$1").split("\n").map((l) => l.length));
  const halfW = Math.min(L.W / 2 - L.m, longest * s * 0.23);
  const w = writeFrames(text);
  return (
    <>
      <CText text={text} x={L.W / 2} y={ty} size={s} color={color} start={start} font={MARKER} width={L.W - 2 * L.m} lineHeight={1.08} />
      <Sketch>
        <Draw d={underlinePath(L.W / 2 - halfW, L.W / 2 + halfW, ty + s * 1.1 * lines + 8)} start={start + w} dur={10} color={color} width={3.5} />
      </Sketch>
      <Sfx at={start} name="chalk" volume={0.45} />
    </>
  );
};

/* ------------------------------------------------------------------ */
/* HOOK                                                                */
/* ------------------------------------------------------------------ */

export const HookScene: React.FC<{
  text: string;
  sub?: string;
  icons?: { name: IconName; color?: string }[];
}> = ({ text, sub, icons = [] }) => {
  const L = useLayout();
  const tw = writeFrames(text, 32);
  const n = icons.length;
  const iconY = L.portrait ? 620 : 470;
  const iconSize = L.portrait ? (n > 2 ? 150 : 220) : n > 2 ? 140 : 180;
  const span = L.W - 2 * L.m - iconSize;
  return (
    <AbsoluteFill>
      <CText text={text} x={L.W / 2} y={L.portrait ? 170 : 70} size={L.portrait ? 66 : 64} font={MARKER} start={2} dur={tw} width={L.W - 2 * L.m} lineHeight={1.12} />
      <Sfx at={2} name="chalk" volume={0.5} />
      {icons.map((ic, i) => (
        <Icon
          key={i}
          name={ic.name}
          x={n === 1 ? L.W / 2 : L.m + iconSize / 2 + (span * i) / (n - 1)}
          y={iconY + (n > 2 ? (i % 2) * 40 - 20 : 0)}
          size={iconSize}
          start={tw * 0.5 + i * 6}
          dur={16}
          color={ic.color}
          width={4}
        />
      ))}
      {icons.length > 0 && <Sfx at={Math.round(tw * 0.5)} name="chalk-short" volume={0.4} />}
      {sub && (
        <>
          <CText text={sub} x={L.W / 2} y={L.portrait ? 800 : 600} size={L.portrait ? 40 : 38} color="dim" start={tw + 8} width={L.W - 2 * L.m} />
          <Sfx at={tw + 8} name="chalk-short" volume={0.35} />
        </>
      )}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* RANKED BARS                                                         */
/* ------------------------------------------------------------------ */

export type BarItem = {
  label: string;
  sub?: string;
  value: number;
  /** text shown at the bar end; default = formatted value + unit */
  display?: string;
  icon?: IconName;
  color?: string;
};

/**
 * Horizontal chalk bar chart. Items are revealed smallest → biggest (suspense),
 * placed biggest at the top. The winner gets circled.
 */
export const RankBars: React.FC<{
  title: string;
  items: BarItem[];
  /** frames between bar reveals */
  per?: number;
  unit?: { prefix?: string; suffix?: string; decimals?: number };
  /** optional reference line, e.g. a daily limit */
  limit?: { value: number; label: string; at?: number };
  footnote?: string;
  /** scale icons with value ("food grows as the number appears") */
  growIcons?: boolean;
  /** max for the scale; default = biggest value */
  max?: number;
  startAt?: number;
}> = ({ title, items, per = sec(2.2), unit = {}, limit, footnote, growIcons = false, max, startAt = 14 }) => {
  const frame = useCurrentFrame();
  const L = useLayout();
  const sorted = [...items].sort((a, b) => b.value - a.value);
  const n = sorted.length;
  const vmax = max ?? Math.max(...items.map((i) => i.value), limit?.value ?? 0);
  const compact = n > 6;
  const top = L.top + (L.portrait ? 0 : 0);
  const bottom = L.bottom - (footnote ? 40 : 0);
  const rowH = (bottom - top) / n;
  const iconCol = !compact && sorted.some((s) => s.icon) ? (L.portrait ? 110 : 120) : 0;
  const x0 = L.m + iconCol + (compact ? (L.portrait ? 0 : 330) : 0);
  const barMaxW = (L.portrait ? L.W - L.m - (compact ? 20 : 150) : L.W - 230) - x0;
  const barH = compact ? Math.min(30, rowH * 0.5) : Math.min(40, rowH * 0.3);
  const labelSize = compact ? (L.portrait ? 26 : 33) : L.portrait ? 38 : 40;

  // reveal order = ascending value
  const order = [...sorted].reverse();
  const revealAt = (it: BarItem) => startAt + writeFrames(title) + 10 + order.indexOf(it) * per;
  const allDone = revealAt(order[n - 1]) + per;

  return (
    <AbsoluteFill>
      <SceneTitle text={title} />
      <Sketch>
        <defs>
          {sorted.map((_, i) => (
            <clipPath id={`bar-clip-${i}`} key={i}>
              <rect x={x0} y={0} width={1} height={1} />
            </clipPath>
          ))}
        </defs>
      </Sketch>
      {sorted.map((it, i) => {
        const t0 = revealAt(it);
        if (frame < t0) return null;
        const rowTop = top + i * rowH;
        const labelY = compact ? rowTop + (rowH - labelSize * (L.portrait || !it.sub ? 1.1 : 1.65)) / 2 : rowTop + 4;
        const barY = compact ? rowTop + (rowH - barH) / 2 : rowTop + labelSize * (it.sub ? 1.95 : 1.15) + 8;
        const grow = progress(frame, t0 + 8, t0 + 8 + per * 0.6, ease.out);
        const w = Math.max(6, (barMaxW * it.value) / vmax) * grow;
        const val = countUp(frame, t0 + 8, t0 + 8 + Math.round(per * 0.6), 0, it.value * 100) / 100;
        const shown = grow >= 1 && it.display ? it.display : fmt(val, unit);
        const col = it.color ?? (i === 0 ? "yellow" : "white");
        const valueX = x0 + w + 12;
        const iconSize = growIcons ? 50 + 60 * (it.value / vmax) : 70;
        return (
          <React.Fragment key={it.label}>
            {it.icon && iconCol > 0 && (
              <Icon name={it.icon} x={L.m + iconCol / 2 - 6} y={rowTop + rowH / 2} size={iconSize} start={t0} dur={12} color={col} />
            )}
            <CText
              text={it.label}
              x={compact ? L.m : x0}
              y={labelY}
              size={labelSize}
              align="left"
              width={compact ? (L.portrait ? 600 : 320) : barMaxW + 120}
              start={t0}
              dur={10}
              color={col}
              lineHeight={1.0}
            />
            {it.sub && compact && !L.portrait && (
              <CText text={it.sub} x={L.m} y={labelY + labelSize * 0.98} size={labelSize * 0.62} align="left" width={320} start={t0 + 4} dur={8} color="dim" lineHeight={1.0} />
            )}
            {it.sub && !compact && (
              <CText text={it.sub} x={x0} y={labelY + labelSize * 1.02} size={labelSize * 0.78} align="left" width={barMaxW + 120} start={t0 + 6} dur={10} color="dim" lineHeight={1.0} />
            )}
            <Sketch>
              <clipPath id={`bc-${i}`}>
                <rect x={x0} y={barY} width={w} height={barH} />
              </clipPath>
              <path d={hatchPath(x0, barY, barMaxW + 40, barH, 9)} stroke={chalkColor(col)} strokeWidth={2.2} opacity={0.75} clipPath={`url(#bc-${i})`} />
              <path d={roughRect(x0, barY, w, barH, i * 7)} stroke={chalkColor(col)} strokeWidth={3.2} fill="none" strokeLinecap="round" />
            </Sketch>
            <div
              style={{
                position: "absolute",
                left: compact && L.portrait ? undefined : valueX,
                right: compact && L.portrait ? L.m : undefined,
                top: barY + barH / 2 - (compact ? 21 : 30),
                fontFamily: HAND,
                fontSize: compact ? 34 : 46,
                color: chalkColor(col),
                whiteSpace: "nowrap",
                ...(compact && L.portrait ? { top: labelY - 2 } : {}),
              }}
            >
              {shown}
            </div>
            <Sfx at={t0} name="chalk-short" volume={0.35} />
            <Sfx at={t0 + 8 + Math.round(per * 0.6)} name={i === 0 ? "boom" : "tap"} volume={i === 0 ? 0.6 : 0.5} />
          </React.Fragment>
        );
      })}
      {limit && frame >= (limit.at ?? allDone) && (
        <>
          <Sketch>
            <Draw
              d={`M${x0 + (barMaxW * limit.value) / vmax} ${top - 10} L${x0 + (barMaxW * limit.value) / vmax} ${bottom}`}
              start={limit.at ?? allDone}
              dur={14}
              color="red"
              width={4}
              dash="14 10"
            />
          </Sketch>
          <CText
            text={limit.label}
            x={Math.min(L.W - L.m - 120, x0 + (barMaxW * limit.value) / vmax)}
            y={L.portrait ? top - 52 : bottom + 4}
            size={L.portrait ? 30 : 28}
            color="red"
            start={(limit.at ?? allDone) + 6}
            width={240}
          />
          <Sfx at={limit.at ?? allDone} name="chalk-short" volume={0.4} />
        </>
      )}
      {/* circle the winner */}
      {(() => {
        const it = sorted[0];
        const t = revealAt(it) + 8 + Math.round(per * 0.6) + 6;
        const rowTop = top;
        const cy = compact ? rowTop + rowH / 2 : rowTop + rowH * 0.45;
        const cx = compact ? L.W / 2 : L.W / 2;
        return (
          <Sketch>
            <Draw d={circlePath(cx, cy, L.W / 2 - L.m + 8, (compact ? rowH : rowH * 0.95) / 2 + 6, 5)} start={t} dur={16} color="yellow" width={3} opacity={0.9} />
          </Sketch>
        );
      })()}
      {footnote && <CText text={footnote} x={L.portrait ? L.W / 2 : L.m} align={L.portrait ? "center" : "left"} y={L.bottom - 20} size={L.portrait ? 24 : 22} color="dim" start={startAt + 20} mode="none" width={L.portrait ? L.W - 2 * L.m : 520} />}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* BIG FACT                                                            */
/* ------------------------------------------------------------------ */

export const BigFact: React.FC<{
  kicker?: string;
  big: string;
  /** animate the number: from → to, formatted with prefix/suffix */
  count?: { from?: number; to: number; prefix?: string; suffix?: string; decimals?: number; dur?: number };
  bigColor?: string;
  caption?: string;
  icon?: IconName;
  iconColor?: string;
  bigSize?: number;
}> = ({ kicker, big, count, bigColor = "yellow", caption, icon, iconColor, bigSize }) => {
  const frame = useCurrentFrame();
  const L = useLayout();
  const kw = kicker ? writeFrames(kicker) : 0;
  const tBig = 4 + kw + 4;
  const cd = count?.dur ?? 30;
  const shown = count ? fmt(countUp(frame, tBig, tBig + cd, (count.from ?? 0) * 100, count.to * 100) / 100, count) : big;
  const s = pop(frame, tBig);
  const bs0 = bigSize ?? (L.portrait ? 170 : 150);
  const bs = fitSize(big, bs0, MARKER, L.W - 2 * L.m - 20);
  const capAt = tBig + (count ? cd : 10) + 6;
  const y0 = L.portrait ? 250 : 70;
  return (
    <AbsoluteFill>
      {kicker && <CText text={kicker} x={L.W / 2} y={y0} size={L.portrait ? 50 : 50} start={4} font={MARKER} width={L.W - 2 * L.m} />}
      {kicker && <Sfx at={4} name="chalk" volume={0.45} />}
      {frame >= tBig && (
        <div
          style={{
            position: "absolute",
            left: 0,
            width: L.W,
            top: y0 + (kicker ? (kicker.split("\n").length * 58 + 30) : 40),
            textAlign: "center",
            fontFamily: MARKER,
            fontSize: bs,
            color: chalkColor(bigColor),
            transform: `scale(${s})`,
            lineHeight: 1,
          }}
        >
          {shown}
        </div>
      )}
      <Sfx at={tBig} name={count ? "riser" : "pop"} volume={0.35} />
      {count && <Sfx at={tBig + cd} name="ding" volume={0.5} />}
      {caption && (
        <CText
          text={caption}
          x={L.W / 2}
          y={y0 + (kicker ? kicker.split("\n").length * 58 + 30 : 40) + bs * 1.15}
          size={L.portrait ? 50 : 44}
          start={capAt}
          width={L.W - 2 * L.m}
        />
      )}
      {caption && <Sfx at={capAt} name="chalk-short" volume={0.4} />}
      {icon && (
        <Icon name={icon} x={L.portrait ? L.W / 2 - 60 : L.W / 2} y={L.portrait ? 800 : 600} size={L.portrait ? 200 : 120} start={capAt + 4} dur={16} color={iconColor} />
      )}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* COUNTDOWN (one item per beat)                                       */
/* ------------------------------------------------------------------ */

export type CountItem = {
  rank: number | string;
  name: string;
  where?: string;
  stat?: string;
  note?: string;
  icon: IconName;
  color?: string;
  /** icon scale multiplier (e.g. grow with price) */
  scale?: number;
};

/** Shows `items` one at a time (each `per` frames) under a persistent title. */
export const Countdown: React.FC<{ title: string; items: CountItem[]; per: number; startAt?: number }> = ({ title, items, per, startAt = 0 }) => {
  const frame = useCurrentFrame();
  const L = useLayout();
  const tw = writeFrames(title);
  const t0 = startAt + tw + 6;
  const idx = Math.min(items.length - 1, Math.floor((frame - t0) / per));
  return (
    <AbsoluteFill>
      <SceneTitle text={title} size={L.portrait ? 46 : 44} color="white" />
      {items.map((it, i) => {
        const s = t0 + i * per;
        if (i !== idx) return null;
        const local = frame - s;
        const wipe = i === items.length - 1 ? 0 : progress(local, per - 8, per, ease.in);
        const col = it.color ?? "white";
        const iy = L.portrait ? 520 : 360;
        return (
          <AbsoluteFill key={i} style={{ opacity: 1 - wipe, transform: `translateX(${-wipe * 40}px)` }}>
            <div
              style={{
                position: "absolute",
                left: L.m + 6,
                top: L.portrait ? 245 : 120,
                fontFamily: MARKER,
                fontSize: L.portrait ? 92 : 96,
                color: chalkColor("yellow"),
                transform: `scale(${pop(frame, s)}) rotate(-6deg)`,
                transformOrigin: "0% 50%",
              }}
            >
              {typeof it.rank === "number" ? `#${it.rank}` : it.rank}
            </div>
            <Icon name={it.icon} x={L.portrait ? L.W / 2 + 40 : 330} y={iy} size={L.portrait ? 300 : 260} scale={it.scale ?? 1} start={s + 2} dur={16} color={col} width={4} />
            <CText
              text={it.name}
              x={L.portrait ? L.W / 2 : 820}
              y={L.portrait ? 690 : 170}
              size={L.portrait ? 58 : 64}
              font={MARKER}
              color={col}
              start={s + 6}
              dur={12}
              width={L.portrait ? L.W - 2 * L.m : 760}
            />
            {it.where && <CText text={it.where} x={L.portrait ? L.W / 2 : 820} y={L.portrait ? 770 : 270} size={L.portrait ? 38 : 40} color="dim" start={s + 14} dur={8} width={L.portrait ? L.W - 2 * L.m : 760} />}
            {it.stat && <CText text={it.stat} x={L.portrait ? L.W / 2 : 820} y={L.portrait ? 822 : 340} size={L.portrait ? 50 : 56} color="yellow" start={s + 18} dur={10} mode="pop" width={L.portrait ? L.W - 2 * L.m : 760} />}
            {it.note && <CText text={it.note} x={L.portrait ? L.W / 2 - 40 : 820} y={L.portrait ? 888 : 430} size={L.portrait ? 32 : 38} color="white" start={s + 26} dur={14} width={L.portrait ? L.W - 2 * L.m - 90 : 760} />}
            <Sfx at={s} name="whoosh" volume={0.3} />
            <Sfx at={s + 2} name="chalk" volume={0.35} />
            <Sfx at={s + 18} name="pop" volume={0.5} />
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* SPLIT COMPARE                                                       */
/* ------------------------------------------------------------------ */

export type Side = { name: string; color?: string; icon?: IconName };

/** Two-column comparison table: header icons, then rows with a ✓ on the winner. */
export const SplitCompare: React.FC<{
  title: string;
  left: Side;
  right: Side;
  rows: { label: string; l: string; r: string; win?: "l" | "r" }[];
  per?: number;
}> = ({ title, left, right, rows, per = sec(1.6) }) => {
  const frame = useCurrentFrame();
  const L = useLayout();
  const tw = writeFrames(title);
  const colL = L.portrait ? L.W * 0.3 : L.W * 0.38;
  const colR = L.portrait ? L.W * 0.74 : L.W * 0.7;
  const headY = L.portrait ? 250 : 120;
  const rowTop = L.portrait ? 470 : 280;
  const rowH = L.portrait ? Math.min(110, 420 / rows.length) : Math.min(80, 380 / rows.length);
  const hs = L.portrait ? 44 : 42;
  return (
    <AbsoluteFill>
      <SceneTitle text={title} />
      {[left, right].map((s, k) => (
        <React.Fragment key={k}>
          {s.icon && <Icon name={s.icon} x={k ? colR : colL} y={headY + 70} size={L.portrait ? 120 : 100} start={tw + k * 8} dur={14} color={s.color} />}
          <CText text={s.name} x={k ? colR : colL} y={headY + (L.portrait ? 140 : 120)} size={hs} font={MARKER} color={s.color} start={tw + 6 + k * 8} width={L.portrait ? 320 : 400} />
        </React.Fragment>
      ))}
      <Sfx at={tw} name="chalk" volume={0.4} />
      <Sketch>
        <Draw d={`M${(colL + colR) / 2} ${headY + 10} L${(colL + colR) / 2} ${rowTop - 24}`} start={tw} dur={14} color="dim" width={3} />
        <Draw d={underlinePath(L.m, L.W - L.m, rowTop - 14)} start={tw + 8} dur={12} color="dim" width={3} />
      </Sketch>
      {rows.map((r, i) => {
        const t = tw + 24 + i * per;
        if (frame < t) return null;
        const y = rowTop + i * rowH;
        const vs = L.portrait ? 40 : 38;
        return (
          <React.Fragment key={i}>
            <CText text={r.label} x={L.portrait ? L.W / 2 : L.m} y={y} size={L.portrait ? 26 : 30} align={L.portrait ? "center" : "left"} color="dim" start={t} dur={6} width={L.portrait ? 400 : 240} />
            <CText text={r.l} x={colL} y={y + (L.portrait ? 28 : 0)} size={vs} color={r.win === "l" ? "yellow" : "white"} start={t + 4} dur={8} width={L.portrait ? 320 : 420} />
            <CText text={r.r} x={colR} y={y + (L.portrait ? 28 : 0)} size={vs} color={r.win === "r" ? "yellow" : "white"} start={t + 4} dur={8} width={L.portrait ? 320 : 420} />
            {r.win && (
              <Icon name="check" x={r.win === "l" ? L.m + 14 : L.W - L.m - 14} y={y + (L.portrait ? 48 : 22)} size={40} start={t + 12} dur={6} color="green" width={5} />
            )}
            <Sfx at={t + 4} name="chalk-short" volume={0.3} />
            {r.win && <Sfx at={t + 12} name="tap" volume={0.5} />}
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* OUTRO                                                               */
/* ------------------------------------------------------------------ */

export const Outro: React.FC<{ question: string; cta?: string; footnote?: string }> = ({ question, cta = "Follow for part 2", footnote }) => {
  const L = useLayout();
  const qw = writeFrames(question);
  return (
    <AbsoluteFill>
      <CText text={question} x={L.W / 2} y={L.portrait ? 300 : 150} size={L.portrait ? 62 : 64} font={MARKER} start={4} width={L.W - 2 * L.m} />
      <Sfx at={4} name="chalk" volume={0.5} />
      <Sketch>
        <Draw d={arrowPath(L.W / 2 - 120, L.portrait ? 560 : 420, L.W / 2 + 10, L.portrait ? 670 : 520, -0.25)} start={qw + 6} dur={12} color="yellow" width={5} />
      </Sketch>
      <CText text={cta} x={L.W / 2} y={L.portrait ? 690 : 540} size={L.portrait ? 46 : 46} color="yellow" start={qw + 14} width={L.W - 2 * L.m} />
      <Sfx at={qw + 14} name="ding" volume={0.45} />
      {footnote && <CText text={footnote} x={L.W / 2} y={L.portrait ? 760 : 640} size={24} color="dim" start={qw + 20} mode="none" width={L.W - 2 * L.m} />}
    </AbsoluteFill>
  );
};

/** Small helper for the receipt / list scenes: a ruled line of text with a right-aligned value. */
export const LedgerRow: React.FC<{ y: number; label: string; value: string; start: number; color?: string; size?: number; icon?: IconName }> = ({
  y,
  label,
  value,
  start,
  color = "white",
  size,
  icon,
}) => {
  const L = useLayout();
  const frame = useCurrentFrame();
  if (frame < start) return null;
  const s = size ?? (L.portrait ? 38 : 40);
  const ix = icon ? 60 : 0;
  return (
    <>
      {icon && <Icon name={icon} x={L.m + 30} y={y + s * 0.55} size={52} start={start} dur={10} color={color} />}
      <CText text={label} x={L.m + ix + 6} y={y} size={s} align="left" width={L.W - 2 * L.m} start={start} dur={10} color={color} />
      <CText text={value} x={L.W - L.m - 6} y={y} size={s} align="right" width={300} start={start + 8} dur={8} color="yellow" />
      <Sketch>
        <Draw d={underlinePath(L.m + ix, L.W - L.m, y + s * 1.2, start)} start={start + 4} dur={10} color="dim" width={1.6} />
      </Sketch>
      <Sfx at={start} name="chalk-short" volume={0.3} />
      <Sfx at={start + 10} name="tap" volume={0.4} />
    </>
  );
};

export { interpolate, clamp };
