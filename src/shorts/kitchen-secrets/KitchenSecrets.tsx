import React from "react";
import { ChalkScene, ChalkVideo, chalkDuration } from "../../chalk/ChalkVideo";
import { BigFact, HookScene, Outro } from "../../chalk/scenes";
import { DangerZone, Doubling } from "../../chalk/special";

// General food-safety facts, no brand claims:
// FDA Food Code: cold-hold ≤ 41°F, hot-hold ≥ 135°F. USDA: bacteria can double in as little as 20 min in the danger zone.
// CDC: wash hands ≥ 20 s; ~48 million Americans get sick from foodborne illness each year.
// Restaurant inspection reports are public records in most US cities/counties.
const S: ChalkScene[] = [
  {
    dur: 3.8,
    teacher: "point",
    el: <HookScene text={"The part of\na restaurant you\n{yellow:never} see"} icons={[{ name: "clipboard" }, { name: "thermometer" }, { name: "bacteria", color: "green" }]} />,
  },
  { dur: 6.2, teacher: "think", el: <DangerZone title="What inspectors check first" /> },
  { dur: 5.8, teacher: "bothArmsUp", face: "sad", el: <Doubling title="Germs can double every 20 min" /> },
  {
    dur: 4.8,
    teacher: "point",
    el: <BigFact kicker="Hand-washing rule" big="20 sec" caption={"soap, every time —\nafter raw meat, phones, trash"} icon="faucet" iconColor="blue" />,
  },
  {
    dur: 4.8,
    teacher: "think",
    el: <BigFact kicker="Every year in the US" big="48 million" bigColor="pink" caption="people get sick from food (CDC est.)" icon="bacteria" iconColor="green" />,
  },
  {
    dur: 5,
    teacher: "point",
    el: <BigFact kicker={"Inspection reports\nare PUBLIC"} big="Look it up" bigSize={110} caption={"search your city's health\ndepartment before you eat"} icon="clipboard" />,
  },
  { dur: 4.2, teacher: "victory", el: <Outro question={"Would you check\nbefore you eat?"} cta="Follow for more food truths" /> },
];

export const KITCHEN_SECRETS_DURATION = chalkDuration(S);
export const KitchenSecrets: React.FC = () => <ChalkVideo scenes={S} seed={11} />;
