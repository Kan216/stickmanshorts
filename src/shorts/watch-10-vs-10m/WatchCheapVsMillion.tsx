import React from "react";
import { ChalkScene, ChalkVideo, chalkDuration } from "../../chalk/ChalkVideo";
import { BigFact, Outro, SplitCompare } from "../../chalk/scenes";
import { QuizReveal } from "../../chalk/special";

// Casio F-91W: ~$15-20 retail; quartz, ±30 s/month (Casio spec), ~7-yr battery.
// Patek Philippe Grandmaster Chime ref. 6300A-010 (the only steel one): CHF 31M ≈ $31M at Christie's Only Watch, Nov 2019 —
// most expensive wristwatch ever sold at auction; 20 complications; proceeds to Duchenne muscular dystrophy research.
const S: ChalkScene[] = [
  {
    dur: 8.5,
    teacher: null,
    el: (
      <QuizReveal
        question={"Which one sold for\n$31,000,000?"}
        a={{ label: "Casio F-91W", price: "≈ $15", icon: "watch", scale: 0.85 }}
        b={{ label: "Patek Philippe", price: "$31 MILLION", icon: "watch", scale: 1 }}
        answer="b"
      />
    ),
  },
  {
    dur: 11.5,
    teacher: "point",
    el: (
      <SplitCompare
        title="$15 vs $31,000,000"
        left={{ name: "Casio", color: "white", icon: "watch" }}
        right={{ name: "Patek", color: "yellow", icon: "watch" }}
        per={46}
        rows={[
          { label: "made", l: "millions", r: "only ONE in steel", win: "r" },
          { label: "inside", l: "quartz chip", r: "20 complications", win: "r" },
          { label: "accuracy", l: "±30 s / month", r: "mechanical", win: "l" },
          { label: "battery", l: "≈ 7 years", r: "none — wind it", win: "l" },
        ]}
      />
    ),
  },
  {
    dur: 5.2,
    teacher: "bothArmsUp",
    el: <BigFact kicker="The Patek cost" big="2,000,000×" count={{ to: 2000000, suffix: "×", dur: 40 }} caption="more than the Casio" icon="gem" iconColor="yellow" />,
  },
  {
    dur: 4.8,
    teacher: "point",
    el: <BigFact kicker="Plot twist" big="Charity" bigColor="green" caption={"all $31M went to\nmuscular-dystrophy research"} icon="heart" iconColor="pink" />,
  },
  { dur: 4.2, teacher: "victory", el: <Outro question={"Which would\nYOU wear?"} cta="Follow for more price shocks" /> },
];

export const WATCH_DURATION = chalkDuration(S);
export const WatchCheapVsMillion: React.FC = () => <ChalkVideo scenes={S} seed={17} />;
