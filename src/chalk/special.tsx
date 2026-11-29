import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { clamp, countUp, ease, pop, progress, rand, sec } from "../lib/anim";
import { Sfx } from "../components/Sound";
import { Stickman } from "../components/Stickman";
import { CText, Draw, Icon, Sketch, arrowPath, circlePath, hatchPath, roughRect, underlinePath, writeFrames } from "./Chalk";
import { IconName } from "./icons";
import { SceneTitle, useLayout } from "./scenes";
import { CHALK, HAND, MARKER, chalkColor, fmt } from "./theme";
import { interpolate } from "remotion";

/* ------------------------------------------------------------------ */
/* SUGAR CUBES stacked above each drink                                */
/* ------------------------------------------------------------------ */

const cubePath = (x: number, y: number, s: number) =>
  `M${x} ${y} h${s} v${s} h${-s} Z M${x} ${y} l${s * 0.3} ${-s * 0.3} h${s} l${-s * 0.3} ${s * 0.3} M${x + s} ${y + s} l${s * 0.3} ${-s * 0.3} v${-s}`;

export const SugarStacks: React.FC<{
  title: string;
  items: { name: string; sub?: string; grams: number; icon: IconName }[];
  per?: number;
  limit?: { grams: number; label: string };
}> = ({ title, items, per = sec(2.3), limit }) => {
  const frame = useCurrentFrame();
  const L = useLayout();
  const n = items.length;
  const tw = writeFrames(title) + 8;
  const base = L.portrait ? 790 : 560;
  const cs = L.portrait ? 24 : 20; // cube size
  const gap = (L.W - 2 * L.m) / n;
  const allDone = tw + n * per;
  const limitY = limit ? base - 70 - (limit.grams / 4) * cs : 0;
  return (
    <AbsoluteFill>
      <SceneTitle text={title} />
      {items.map((it, i) => {
        const t0 = tw + i * per;
        if (frame < t0) return null;
        const cx = L.m + gap * (i + 0.5);
        const tsp = it.grams / 4;
        const cubes = Math.ceil(tsp);
        const shownCubes = Math.min(cubes, Math.max(0, Math.floor((frame - t0 - 10) / 2.2)));
        let d = "";
        for (let k = 0; k < shownCubes; k++) {
          const jx = (rand(i * 50 + k) - 0.5) * 6;
          d += cubePath(cx - cs / 2 + jx, base - 70 - (k + 1) * cs, cs) + " ";
        }
        const done = shownCubes >= cubes;
        const topY = base - 70 - cubes * cs;
        return (
          <React.Fragment key={i}>
            <Icon name={it.icon} x={cx} y={base} size={L.portrait ? 96 : 80} start={t0} dur={10} />
            <CText text={it.name} x={cx} y={base + 54} size={L.portrait ? 30 : 28} width={gap + 10} start={t0 + 4} dur={8} />
            {it.sub && <CText text={it.sub} x={cx} y={base + 88} size={L.portrait ? 22 : 20} width={gap + 10} color="dim" start={t0 + 6} dur={6} />}
            <Sketch>
              <path d={d} stroke={CHALK.white} strokeWidth={2.2} fill="rgba(243,241,231,0.12)" strokeLinejoin="round" />
            </Sketch>
            {done && (
              <CText text={`${it.grams}g\n{yellow:${Math.round(tsp * 10) / 10} tsp}`} x={cx} y={topY - 82} size={L.portrait ? 30 : 26} width={gap + 10} mode="pop" start={t0 + 10 + Math.ceil(cubes * 2.2)} lineHeight={1.0} />
            )}
            {Array.from({ length: Math.min(cubes, 16) }).map((_, k) => (
              <Sfx key={k} at={t0 + 10 + Math.round(k * 2.2)} name="tick" volume={0.25} durationInFrames={10} />
            ))}
            <Sfx at={t0 + 10 + Math.ceil(cubes * 2.2)} name="pop" volume={0.45} />
          </React.Fragment>
        );
      })}
      {limit && frame >= allDone && (
        <>
          <Sketch>
            <Draw d={`M${L.m} ${limitY} L${L.W - L.m} ${limitY}`} start={allDone} dur={14} color="red" width={4} dash="16 10" />
          </Sketch>
          <CText text={`{red:- - -} ${limit.label}`} x={L.W / 2} y={L.portrait ? 178 : 100} size={L.portrait ? 30 : 28} color="red" start={allDone + 8} width={L.W - 2 * L.m} />
          <Sfx at={allDone} name="boom" volume={0.5} />
        </>
      )}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* LIVE MONEY COUNTER                                                  */
/* ------------------------------------------------------------------ */

/** "Since you started watching…" — counters tick at $/second from the video's first frame. */
export const LiveEarnings: React.FC<{
  title: string;
  people: { name: string; perSecond: number; color?: string }[];
  /** frame of the whole video at which this scene starts (counters run from video start) */
  sceneStart: number;
  footer?: string;
}> = ({ title, people, sceneStart, footer }) => {
  const frame = useCurrentFrame();
  const L = useLayout();
  const tw = writeFrames(title) + 6;
  const n = people.length;
  return (
    <AbsoluteFill>
      <SceneTitle text={title} />
      {people.map((p, i) => {
        const cx = L.W * ((i + 0.5) / n);
        const t = (frame + sceneStart) / 30;
        const v = p.perSecond * t;
        const y = L.portrait ? 330 : 170;
        return (
          <React.Fragment key={i}>
            <Stickman x={cx} y={y + 260} height={230} pose={i % 2 ? "victory" : "bothArmsUp"} color={chalkColor(p.color)} style="line" glow={0} expression="happy" />
            <CText text={p.name} x={cx} y={y + 280} size={44} font={MARKER} color={p.color} start={tw + i * 6} width={L.W / n - 20} />
            {frame >= tw + 10 && (
              <div style={{ position: "absolute", left: cx - L.W / n / 2, width: L.W / n, top: y + 350, textAlign: "center", fontFamily: MARKER, fontSize: L.portrait ? 64 : 70, color: chalkColor(p.color ?? "yellow"), transform: `scale(${pop(frame, tw + 10)})` }}>
                {fmt(v, { prefix: "$" })}
              </div>
            )}
            <Icon name="moneybag" x={cx} y={y + 520} size={90} start={tw + 14 + i * 6} dur={12} color={p.color} />
          </React.Fragment>
        );
      })}
      {Array.from({ length: 12 }).map((_, k) => (
        <Sfx key={k} at={tw + 10 + k * 15} name="cash" volume={0.12} durationInFrames={20} />
      ))}
      {footer && <CText text={footer} x={L.W / 2} y={L.portrait ? 905 : 640} size={L.portrait ? 30 : 30} color="dim" start={tw + 30} width={L.W - 2 * L.m} />}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* PEOPLE GRID (each figure = N million)                               */
/* ------------------------------------------------------------------ */

const tinyPerson = (x: number, y: number, s: number) => {
  const r = s * 0.16;
  return `M${x - r} ${y - s * 0.78} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 M${x} ${y - s * 0.62} V${y - s * 0.25} M${x - s * 0.25} ${y - s * 0.5} H${x + s * 0.25} M${x} ${y - s * 0.25} L${x - s * 0.2} ${y} M${x} ${y - s * 0.25} L${x + s * 0.2} ${y}`;
};

export const PeopleVs: React.FC<{
  title: string;
  a: { name: string; value: number; color?: string; sub?: string };
  b: { name: string; value: number; color?: string; sub?: string };
  /** millions per figure */
  unit?: number;
  verdict?: string;
}> = ({ title, a, b, unit = 10, verdict }) => {
  const frame = useCurrentFrame();
  const L = useLayout();
  const tw = writeFrames(title) + 6;
  const cols = 7;
  const s = L.portrait ? 38 : 30;
  const sides = [a, b];
  const fillDur = 42;
  const vAt = tw + 18 + fillDur + 12;
  return (
    <AbsoluteFill>
      <SceneTitle text={title} />
      <CText text={`each figure = ${unit} million people`} x={L.W / 2} y={L.portrait ? 190 : 95} size={26} color="dim" start={tw - 4} mode="none" width={600} />
      {sides.map((p, k) => {
        const cx = L.W * (k ? 0.74 : 0.26);
        const count = Math.round(p.value / unit);
        const shown = Math.floor(interpolate(frame, [tw + 18, tw + 18 + fillDur], [0, count], { ...clamp, easing: ease.out }));
        const top = L.portrait ? 360 : 220;
        let d = "";
        for (let i = 0; i < shown; i++) {
          const r = Math.floor(i / cols);
          const c = i % cols;
          d += tinyPerson(cx + (c - (cols - 1) / 2) * s * 0.62, top + 60 + r * s * 1.02, s) + " ";
        }
        const val = Math.round((shown / Math.max(1, count)) * p.value);
        return (
          <React.Fragment key={k}>
            <CText text={p.name} x={cx} y={L.portrait ? 238 : 130} size={42} font={MARKER} color={p.color} start={tw + k * 8} width={L.W / 2 - 30} />
            {p.sub && <CText text={p.sub} x={cx} y={L.portrait ? 290 : 178} size={24} color="dim" start={tw + 6 + k * 8} width={L.W / 2 - 30} />}
            <Sketch>
              <path d={d} stroke={chalkColor(p.color)} strokeWidth={2} fill="none" strokeLinecap="round" />
            </Sketch>
            {frame >= tw + 18 && (
              <div style={{ position: "absolute", left: cx - 160, width: 320, top: L.portrait ? 316 : 186, textAlign: "center", fontFamily: HAND, fontSize: 40, color: chalkColor(p.color ?? "yellow") }}>
                {val}M
              </div>
            )}
          </React.Fragment>
        );
      })}
      <Sketch>
        <Draw d={`M${L.W / 2} ${L.portrait ? 240 : 130} L${L.W / 2} ${L.portrait ? 840 : 640}`} start={tw} dur={14} color="dim" width={2.5} />
      </Sketch>
      {Array.from({ length: 8 }).map((_, k) => (
        <Sfx key={k} at={tw + 18 + k * 5} name="tick" volume={0.25} durationInFrames={8} />
      ))}
      {verdict && <CText text={verdict} x={L.W / 2} y={L.portrait ? 850 : 650} size={L.portrait ? 44 : 40} color="yellow" mode="pop" start={vAt} width={L.W - 2 * L.m} />}
      {verdict && <Sfx at={vAt} name="ding" volume={0.45} />}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* QUIZ: which one costs millions?                                     */
/* ------------------------------------------------------------------ */

export const QuizReveal: React.FC<{
  question: string;
  a: { label: string; price: string; icon: IconName; scale?: number };
  b: { label: string; price: string; icon: IconName; scale?: number };
  answer: "a" | "b";
}> = ({ question, a, b, answer }) => {
  const frame = useCurrentFrame();
  const L = useLayout();
  const qw = writeFrames(question) + 6;
  const cdAt = qw + 20;
  const revealAt = cdAt + 90;
  const sides = [a, b];
  return (
    <AbsoluteFill>
      <SceneTitle text={question} />
      {sides.map((s, k) => {
        const cx = L.W * (k ? 0.73 : 0.27);
        const cy = L.portrait ? 470 : 330;
        return (
          <React.Fragment key={k}>
            <Icon name={s.icon} x={cx} y={cy} size={L.portrait ? 230 : 200} scale={s.scale} start={qw + k * 10} dur={22} width={4} />
            <CText text={k ? "B" : "A"} x={cx} y={cy + (L.portrait ? 150 : 130)} size={60} font={MARKER} start={qw + 10 + k * 10} width={200} />
            {frame >= revealAt && (
              <CText text={`${s.label}\n{yellow:${s.price}}`} x={cx} y={cy + (L.portrait ? 230 : 200)} size={L.portrait ? 40 : 40} start={revealAt + k * 12} width={L.W / 2 - 30} lineHeight={1.1} />
            )}
          </React.Fragment>
        );
      })}
      {[3, 2, 1].map((n, i) =>
        frame >= cdAt + i * 30 && frame < cdAt + (i + 1) * 30 ? (
          <div key={n} style={{ position: "absolute", width: L.W, textAlign: "center", top: L.portrait ? 380 : 260, fontFamily: MARKER, fontSize: 120, color: chalkColor("pink"), transform: `scale(${pop(frame, cdAt + i * 30)})` }}>
            {n}
          </div>
        ) : null,
      )}
      {[0, 1, 2].map((i) => (
        <Sfx key={i} at={cdAt + i * 30} name="tick" volume={0.6} durationInFrames={10} />
      ))}
      <Sketch>
        <Draw
          d={circlePath(L.W * (answer === "b" ? 0.73 : 0.27), L.portrait ? 560 : 420, L.W * 0.21, L.portrait ? 230 : 200, 9)}
          start={revealAt + 26}
          dur={16}
          color="yellow"
          width={4}
        />
      </Sketch>
      <Sfx at={revealAt} name="boom" volume={0.55} />
      <Sfx at={revealAt + 26} name="cash" volume={0.5} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* FOOD SAFETY: thermometer danger zone                                */
/* ------------------------------------------------------------------ */

export const DangerZone: React.FC<{ title: string }> = ({ title }) => {
  const L = useLayout();
  const tw = writeFrames(title) + 6;
  const x = L.portrait ? 200 : 380;
  const top = L.portrait ? 270 : 140;
  const bot = L.portrait ? 860 : 640;
  const yOf = (f: number) => bot - ((f - 0) / 180) * (bot - top);
  const tx = x + 80;
  return (
    <AbsoluteFill>
      <SceneTitle text={title} />
      <Sketch>
        <clipPath id="dz">
          <rect x={x - 28} y={yOf(135)} width={56} height={yOf(41) - yOf(135)} />
        </clipPath>
        <Draw d={`M${x - 30} ${top} V${bot} H${x + 30} V${top} Z`} start={tw} dur={16} width={4} />
        <g clipPath="url(#dz)">
          <Draw d={hatchPath(x - 30, yOf(135), 60, yOf(41) - yOf(135), 10)} start={tw + 40} dur={20} color="red" width={3} />
        </g>
        {[0, 41, 90, 135, 165].map((f, i) => (
          <Draw key={f} d={`M${x + 30} ${yOf(f)} h18`} start={tw + 10 + i * 3} dur={6} width={3} />
        ))}
      </Sketch>
      <CText text="{blue:≤ 41°F} cold-hold" x={tx} y={yOf(41) - 6} size={36} align="left" width={L.W - tx - L.m} start={tw + 18} />
      <CText text="{orange:≥ 135°F} hot-hold" x={tx} y={yOf(135) - 34} size={36} align="left" width={L.W - tx - L.m} start={tw + 28} />
      <CText text={"{red:DANGER ZONE}\nbacteria multiply fast"} x={tx} y={(yOf(41) + yOf(135)) / 2 - 40} size={40} align="left" width={L.W - tx - L.m - 40} start={tw + 46} lineHeight={1.05} />
      <CText text="safe" x={tx} y={yOf(165) - 24} size={30} color="green" align="left" width={200} start={tw + 34} />
      <CText text="safe" x={tx} y={yOf(15) - 24} size={30} color="green" align="left" width={200} start={tw + 34} />
      <Sfx at={tw} name="chalk" volume={0.4} />
      <Sfx at={tw + 46} name="heartbeat" volume={0.5} />
    </AbsoluteFill>
  );
};

/** One bacterium becomes many: doubling every `every` minutes. */
export const Doubling: React.FC<{ title: string; every?: number; hours?: number }> = ({ title, every = 20, hours = 2 }) => {
  const frame = useCurrentFrame();
  const L = useLayout();
  const tw = writeFrames(title) + 6;
  const steps = Math.round((hours * 60) / every);
  const stepDur = 16;
  const k = Math.max(0, Math.min(steps, Math.floor((frame - tw) / stepDur)));
  const count = 2 ** k;
  const cx = L.W / 2;
  const cy = L.portrait ? 560 : 380;
  const R = L.portrait ? 230 : 190;
  let d = "";
  for (let i = 0; i < count; i++) {
    const a = rand(i * 3.3) * Math.PI * 2;
    const r = Math.sqrt(rand(i * 7.1)) * R * Math.min(1, 0.2 + k / steps);
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r * 0.8;
    d += `M${x - 6} ${y} a6 4 ${(i * 37) % 180} 1 0 12 0 a6 4 0 1 0 -12 0 `;
  }
  const mins = k * every;
  return (
    <AbsoluteFill>
      <SceneTitle text={title} />
      <Sketch>
        <path d={d} stroke={CHALK.green} strokeWidth={2} fill="rgba(176,232,164,0.15)" />
      </Sketch>
      <CText text={`${Math.floor(mins / 60)}h ${String(mins % 60).padStart(2, "0")}m`} x={L.W / 2} y={L.portrait ? 270 : 140} size={50} mode="none" color="dim" />
      <div style={{ position: "absolute", width: L.W, textAlign: "center", top: L.portrait ? 820 : 600, fontFamily: MARKER, fontSize: 64, color: chalkColor("yellow") }}>
        {fmt(count)} {count === 1 ? "germ" : "germs"}
      </div>
      {Array.from({ length: steps + 1 }).map((_, i) => (
        <Sfx key={i} at={tw + i * stepDur} name="pop" volume={0.25 + i * 0.04} durationInFrames={12} />
      ))}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* GIANT FOOD next to a tiny human                                     */
/* ------------------------------------------------------------------ */

export const GiantFood: React.FC<{
  title: string;
  icon: IconName;
  name: string;
  where: string;
  stats: string[];
  color?: string;
}> = ({ title, icon, name, where, stats, color = "yellow" }) => {
  const frame = useCurrentFrame();
  const L = useLayout();
  const tw = writeFrames(title) + 4;
  const ground = L.portrait ? 680 : 520;
  const size = L.portrait ? 470 : 380;
  const ix = L.portrait ? L.W / 2 + 40 : 420;
  const grow = interpolate(frame, [tw, tw + 24], [0.25, 1], { ...clamp, easing: ease.back });
  const px = L.portrait ? 110 : 140;
  return (
    <AbsoluteFill>
      <SceneTitle text={title} size={L.portrait ? 44 : 44} color="white" />
      <div style={{ position: "absolute", left: 0, top: 0, width: L.W, height: L.H, transform: `scale(${grow})`, transformOrigin: `${ix}px ${ground}px` }}>
        <Icon name={icon} x={ix} y={ground - size * 0.5} size={size} start={tw} dur={22} color={color} width={5} />
      </div>
      <Sketch>
        <Draw d={`M${L.m} ${ground + 4} H${L.W - L.m}`} start={tw} dur={10} color="dim" width={3} />
        <Draw d={arrowPath(px + 40, ground - 170, px + 4, ground - 72, 0.2)} start={tw + 30} dur={10} color="pink" width={3.5} />
      </Sketch>
      <Stickman x={px} y={ground} height={60} pose="stand" color={CHALK.white} style="line" glow={0} expression="none" />
      <CText text="you" x={px + 50} y={ground - 215} size={30} color="pink" start={tw + 32} width={120} />
      <CText text={name} x={L.W / 2} y={ground + 24} size={L.portrait ? 52 : 50} font={MARKER} color={color} start={tw + 20} width={L.W - 2 * L.m} />
      <CText text={where} x={L.W / 2} y={ground + (L.portrait ? 92 : 84)} size={L.portrait ? 30 : 30} color="dim" start={tw + 28} width={L.W - 2 * L.m} />
      {stats.map((s, i) => (
        <React.Fragment key={i}>
          <CText text={s} x={L.W / 2} y={ground + (L.portrait ? 140 : 124) + i * (L.portrait ? 50 : 44)} size={L.portrait ? 40 : 36} start={tw + 40 + i * 18} width={L.W - 2 * L.m} />
          <Sfx at={tw + 40 + i * 18} name="chalk-short" volume={0.35} />
        </React.Fragment>
      ))}
      <Sfx at={tw} name="whoosh" volume={0.4} />
      <Sfx at={tw + 10} name="thud" volume={0.5} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* RECEIPT with running total                                          */
/* ------------------------------------------------------------------ */

export const Receipt: React.FC<{
  title: string;
  lines: { label: string; sub?: string; cost: number; icon?: IconName }[];
  per?: number;
  totalLabel?: string;
}> = ({ title, lines, per = sec(2.2), totalLabel = "TODAY'S TOTAL" }) => {
  const frame = useCurrentFrame();
  const L = useLayout();
  const tw = writeFrames(title) + 8;
  const rowH = L.portrait ? Math.min(92, 520 / lines.length) : Math.min(70, 420 / lines.length);
  const top = L.portrait ? 240 : 120;
  let running = 0;
  for (let i = 0; i < lines.length; i++) {
    const t = tw + i * per;
    running += lines[i].cost * progress(frame, t + 10, t + 10 + per * 0.5, ease.out);
  }
  const totalY = top + lines.length * rowH + 22;
  const s = L.portrait ? 36 : 36;
  return (
    <AbsoluteFill>
      <SceneTitle text={title} />
      {lines.map((ln, i) => {
        const t = tw + i * per;
        if (frame < t) return null;
        const y = top + i * rowH;
        return (
          <React.Fragment key={i}>
            {ln.icon && <Icon name={ln.icon} x={L.m + 34} y={y + rowH * 0.42} size={58} start={t} dur={10} />}
            <CText text={ln.label} x={L.m + 80} y={y} size={s} align="left" width={L.W - 2 * L.m - 300} start={t} dur={10} />
            {ln.sub && <CText text={ln.sub} x={L.m + 80} y={y + s * 1.02} size={s * 0.62} align="left" color="dim" width={L.W - 2 * L.m - 300} start={t + 4} dur={8} />}
            <CText text={fmt(ln.cost, { prefix: "$" })} x={L.W - L.m - 6} y={y + 4} size={s * 1.05} align="right" width={240} color="yellow" start={t + 10} dur={8} />
            <Sfx at={t} name="chalk-short" volume={0.3} />
            <Sfx at={t + 10} name="cash" volume={0.35} />
          </React.Fragment>
        );
      })}
      <Sketch>
        <Draw d={underlinePath(L.m, L.W - L.m, totalY - 8, 4)} start={tw} dur={14} width={3} />
        <Draw d={underlinePath(L.m, L.W - L.m, totalY - 2, 8)} start={tw + 4} dur={14} width={3} />
      </Sketch>
      <CText text={totalLabel} x={L.m + 6} y={totalY + 10} size={s * 1.05} align="left" font={MARKER} width={360} start={tw + 6} />
      <div style={{ position: "absolute", right: L.m + 6, top: totalY + 2, fontFamily: MARKER, fontSize: s * 1.6, color: chalkColor("yellow") }}>{fmt(Math.round(running), { prefix: "$" })}</div>
    </AbsoluteFill>
  );
};

export { roughRect, HAND };
