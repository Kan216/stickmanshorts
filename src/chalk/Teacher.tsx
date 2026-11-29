import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Stickman, Expression } from "../components/Stickman";
import { addPose, breathe, poseAt, PoseKey } from "../lib/pose";
import { CHALK } from "./theme";

/** Where the chalk teacher stands for the current aspect ratio. */
export const teacherSpot = (W: number, H: number) =>
  H > W ? { x: 628, y: 985, h: 175 } : { x: W - 88, y: H - 34, h: 160 };

/** The little chalk professor in the corner who points, thinks and reacts. */
export const Teacher: React.FC<{ keys: PoseKey[]; expression?: Expression; facing?: 1 | -1; opacity?: number }> = ({
  keys,
  expression = "happy",
  facing = -1,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const s = teacherSpot(W, H);
  return (
    <Stickman
      x={s.x}
      y={s.y}
      height={s.h}
      pose={addPose(poseAt(frame, keys), breathe(frame))}
      facing={facing}
      color={CHALK.white}
      style="line"
      glow={0}
      expression={expression}
      opacity={opacity}
    />
  );
};
