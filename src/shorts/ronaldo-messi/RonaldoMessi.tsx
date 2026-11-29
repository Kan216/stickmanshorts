import React from "react";
import { sec } from "../../lib/anim";
import { ChalkScene, ChalkVideo, chalkDuration } from "../../chalk/ChalkVideo";
import { BigFact, HookScene, Outro, SplitCompare } from "../../chalk/scenes";
import { LiveEarnings } from "../../chalk/special";

// Data: Forbes "World's Highest-Paid Athletes 2026" (12 months to May 2026):
// Ronaldo $300M ($235M on-field / $65M off-field), Messi $140M ($70M / $70M).
// Per day/hour/minute = annual ÷ 365 / 8,760 / 525,600.
const RONALDO = 300_000_000;
const MESSI = 140_000_000;
const perSec = (y: number) => y / (365 * 24 * 3600);
const D = { hook: 4, table: 13.5, minute: 5.2, live: 6.5, outro: 4.2 };

const S: ChalkScene[] = [
  {
    dur: D.hook,
    teacher: "point",
    el: <HookScene text={"One of them earns\nmore in ONE DAY\nthan most people do\nin {yellow:10 years}"} icons={[{ name: "ball" }, { name: "moneybag", color: "yellow" }]} />,
  },
  {
    dur: D.table,
    teacher: "think",
    el: (
      <SplitCompare
        title="Ronaldo vs Messi · 2026"
        left={{ name: "Ronaldo", color: "orange", icon: "ball" }}
        right={{ name: "Messi", color: "blue", icon: "ball" }}
        per={48}
        rows={[
          { label: "per year", l: "$300M", r: "$140M", win: "l" },
          { label: "on the pitch", l: "$235M", r: "$70M", win: "l" },
          { label: "sponsors & business", l: "$65M", r: "$70M", win: "r" },
          { label: "per day", l: "$822K", r: "$384K", win: "l" },
          { label: "per hour", l: "$34K", r: "$16K", win: "l" },
        ]}
      />
    ),
  },
  {
    dur: D.minute,
    teacher: "bothArmsUp",
    face: "sad",
    el: <BigFact kicker="Ronaldo earns every MINUTE" big="$571" count={{ to: 571, prefix: "$" }} caption={"≈ 2 weeks of US\nminimum-wage work"} icon="clock" />,
  },
  {
    dur: D.live,
    teacher: null,
    el: (
      <LiveEarnings
        title={"Since this video started…"}
        sceneStart={sec(D.hook) + sec(D.table) + sec(D.minute)}
        people={[
          { name: "Ronaldo", perSecond: perSec(RONALDO), color: "orange" },
          { name: "Messi", perSecond: perSec(MESSI), color: "blue" },
        ]}
        footer="source: Forbes highest-paid athletes 2026 (est.)"
      />
    ),
  },
  { dur: D.outro, teacher: "victory", el: <Outro question={"Who deserves it\nmore?"} cta="Comment below · follow for more" /> },
];

export const RONALDO_MESSI_DURATION = chalkDuration(S);
export const RonaldoMessi: React.FC = () => <ChalkVideo scenes={S} seed={5} />;
