import { continueRender, delayRender, staticFile } from "remotion";

/** Chalkboard palette. Use names in markup: "{yellow:1,250} calories". */
export const CHALK = {
  white: "#f3f1e7",
  yellow: "#f7e27c",
  pink: "#f6a6b9",
  blue: "#a3d5f2",
  green: "#b0e8a4",
  orange: "#f8bb7c",
  red: "#f48b84",
  purple: "#cdb4f5",
  dim: "rgba(243,241,231,0.5)",
  board: "#1f2d26",
  boardDark: "#131c17",
  wood: "#6b4428",
  woodDark: "#3f2716",
} as const;
export type ChalkColor = keyof typeof CHALK;
export const chalkColor = (c?: string) => (c && c in CHALK ? CHALK[c as ChalkColor] : c ?? CHALK.white);

export const HAND = "'Patrick Hand', 'Comic Sans MS', cursive";
export const MARKER = "'Permanent Marker', 'Patrick Hand', cursive";

// Load the two handwriting fonts once, blocking render until they are ready.
const fonts: [string, string][] = [
  ["Patrick Hand", "fonts/patrick-hand-latin-400-normal.woff2"],
  ["Permanent Marker", "fonts/permanent-marker-latin-400-normal.woff2"],
];
if (typeof document !== "undefined" && !(window as unknown as { __chalkFonts?: boolean }).__chalkFonts) {
  (window as unknown as { __chalkFonts?: boolean }).__chalkFonts = true;
  const handle = delayRender("chalk fonts");
  Promise.all(
    fonts.map(([family, file]) => {
      const f = new FontFace(family, `url(${staticFile(file)}) format("woff2")`);
      (document.fonts as unknown as { add: (f: FontFace) => void }).add(f);
      return f.load();
    }),
  )
    .then(() => continueRender(handle))
    .catch((e) => {
      console.error(e);
      continueRender(handle);
    });
}

/** Human formatting for numbers on the board. */
export const fmt = (n: number, opts: { prefix?: string; suffix?: string; decimals?: number } = {}) => {
  const { prefix = "", suffix = "", decimals = 0 } = opts;
  return prefix + n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
};
