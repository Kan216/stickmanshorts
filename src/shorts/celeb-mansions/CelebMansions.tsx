import React from "react";
import { ChalkScene, ChalkVideo, chalkDuration } from "../../chalk/ChalkVideo";
import { Countdown, CountItem, HookScene, Outro } from "../../chalk/scenes";

// Reported purchase prices (news reports at time of sale); Antilia is an estimated value, never sold.
const items: CountItem[] = [
  { rank: 10, name: "Kylie Jenner", where: "Holmby Hills, LA · 2020", stat: "$36.5M", icon: "house", scale: 0.6 },
  { rank: 9, name: "Kanye West", where: "Malibu · 2021", stat: "$57.3M", icon: "house", scale: 0.65 },
  { rank: 8, name: "J.Lo & Ben Affleck", where: "Beverly Hills · 2023", stat: "$60.9M", icon: "house", scale: 0.68 },
  { rank: 7, name: "The Weeknd", where: "Bel Air · 2021", stat: "$70M", icon: "mansion", scale: 0.7 },
  { rank: 6, name: "Kim Kardashian", where: "Malibu · 2023", stat: "$70M", icon: "mansion", scale: 0.72 },
  { rank: 5, name: "Beyoncé & Jay-Z", where: "Bel Air · 2017", stat: "$88M", icon: "mansion", scale: 0.78 },
  { rank: 4, name: "Jeff Bezos", where: "Beverly Hills · 2020", stat: "$165M", icon: "mansion", scale: 0.88 },
  { rank: 3, name: "Larry Ellison", where: "Palm Beach · 2022", stat: "$173M", icon: "mansion", scale: 0.92 },
  { rank: 2, name: "Beyoncé & Jay-Z", where: "Malibu · 2023", stat: "$200M", icon: "mansion", scale: 1, color: "yellow" },
  { rank: 1, name: "Mukesh Ambani", where: "\"Antilia\", Mumbai · 27 floors", stat: "≈ $1–2 BILLION", note: "(estimated value)", icon: "tower", scale: 1.1, color: "yellow" },
];

const S: ChalkScene[] = [
  {
    dur: 3.6,
    teacher: "point",
    el: <HookScene text={"This house\ncosts more than\nan entire {yellow:village}"} icons={[{ name: "house" }, { name: "mansion", color: "yellow" }]} />,
  },
  { dur: 28.5, teacher: "think", el: <Countdown title="Top 10 priciest celebrity homes" items={items} per={78} /> },
  { dur: 4.2, teacher: "victory", el: <Outro question={"Which one would\nYOU live in?"} cta="Follow for part 2" footnote="reported purchase prices · Antilia = estimate" /> },
];

export const CELEB_MANSIONS_DURATION = chalkDuration(S);
export const CelebMansions: React.FC = () => <ChalkVideo scenes={S} seed={9} />;
