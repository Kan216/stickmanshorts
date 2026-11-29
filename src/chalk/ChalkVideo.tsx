import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { progress, ease, sec } from "../lib/anim";
import { PoseKey, PoseName } from "../lib/pose";
import { Music, Sfx } from "../components/Sound";
import { CHANNEL_NAME } from "../lib/theme";
import { Board, ChalkDefs, ChalkLayer, CText } from "./Chalk";
import { MARKER } from "./theme";
import { Teacher } from "./Teacher";
import { Expression } from "../components/Stickman";
import "./theme";

export type ChalkScene = {
  /** seconds on screen (including the eraser wipe at the end) */
  dur: number;
  el: React.ReactNode;
  /** teacher pose for this scene; null hides him */
  teacher?: PoseName | null;
  face?: Expression;
  /** skip the eraser wipe out of this scene */
  noErase?: boolean;
};

const ERASE = 12;

/** Total frames of a scene list — use for the composition duration. */
export const chalkDuration = (scenes: ChalkScene[]) => scenes.reduce((a, s) => a + sec(s.dur), 0);

/** First frame of scene `i` (for counters that run on the whole-video clock). */
export const sceneStart = (scenes: ChalkScene[], i: number) => chalkDuration(scenes.slice(0, i));

/** Wipes its children away left→right during the last ERASE frames (felt eraser). */
const EraseOut: React.FC<{ dur: number; off?: boolean; children: React.ReactNode }> = ({ dur, off, children }) => {
  const frame = useCurrentFrame();
  const p = off ? 0 : progress(frame, dur - ERASE, dur, ease.inOut);
  const edge = -20 + p * 140;
  return (
    <AbsoluteFill
      style={
        p > 0
          ? {
              WebkitMaskImage: `linear-gradient(100deg, transparent ${edge - 12}%, black ${edge + 4}%)`,
              maskImage: `linear-gradient(100deg, transparent ${edge - 12}%, black ${edge + 4}%)`,
            }
          : undefined
      }
    >
      {children}
    </AbsoluteFill>
  );
};

/**
 * A whole chalkboard video: board → chalk layer with one Sequence per scene
 * (eraser wipe between them) → corner teacher → channel tag → music.
 */
export const ChalkVideo: React.FC<{ scenes: ChalkScene[]; music?: string; musicVolume?: number; seed?: number }> = ({
  scenes,
  music = "chalk-groove.wav",
  musicVolume = 0.22,
  seed = 1,
}) => {
  const { width: W, height: H } = useVideoConfig();
  const starts: number[] = [];
  scenes.reduce((a, s) => (starts.push(a), a + sec(s.dur)), 0);
  // teacher pose keys: settle into each scene's pose over the first 10 frames
  const keys: PoseKey[] = [];
  const faces: { f: number; e: Expression; on: boolean }[] = [];
  scenes.forEach((s, i) => {
    const pose = s.teacher ?? "stand";
    keys.push({ f: starts[i] + 10, pose });
    keys.push({ f: starts[i] + sec(s.dur) - 4, pose });
    faces.push({ f: starts[i], e: s.face ?? "happy", on: s.teacher !== null });
  });
  return (
    <AbsoluteFill>
      <ChalkDefs />
      <Board seed={seed} />
      <ChalkLayer>
        {scenes.map((s, i) => (
          <Sequence key={i} from={starts[i]} durationInFrames={sec(s.dur)}>
            <EraseOut dur={sec(s.dur)} off={s.noErase || i === scenes.length - 1}>
              {s.el}
            </EraseOut>
            {!s.noErase && i < scenes.length - 1 && <Sfx at={sec(s.dur) - ERASE} name="erase" volume={0.35} />}
          </Sequence>
        ))}
        <TeacherTrack keys={keys} faces={faces} />
        <CText text={CHANNEL_NAME} x={W / 2} y={H > W ? H - 92 : H - 44} size={H > W ? 26 : 22} color="dim" mode="none" opacity={0.75} font={MARKER} />
      </ChalkLayer>
      {music && <Music file={music} volume={musicVolume} fadeIn={10} fadeOut={45} />}
    </AbsoluteFill>
  );
};

const TeacherTrack: React.FC<{ keys: PoseKey[]; faces: { f: number; e: Expression; on: boolean }[] }> = ({ keys, faces }) => {
  const frame = useCurrentFrame();
  let cur = faces[0];
  for (const f of faces) if (frame >= f.f) cur = f;
  if (!cur.on) return null;
  return <Teacher keys={keys} expression={cur.e} />;
};
