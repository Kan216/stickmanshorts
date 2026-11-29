import React from "react";
import { ChalkScene, ChalkVideo, chalkDuration } from "../../chalk/ChalkVideo";
import { BigFact, HookScene, Outro } from "../../chalk/scenes";
import { Receipt } from "../../chalk/special";

// Estimates (typical published rates): heavy-jet charter ≈ $12K/hr; top NYC penthouse suite ≈ $75K/night;
// 60 m+ superyacht charter ≈ $1M/week; Rolls-Royce + chauffeur ≈ $2.5K/day; fine-dining for two ≈ $5K;
// security + staff ≈ $12K/day. US median monthly pay ≈ $5,000. 5,000 / 316,500 × 24 h ≈ 23 min.
const S: ChalkScene[] = [
  {
    dur: 3.8,
    teacher: "point",
    el: <HookScene text={"Your monthly\nsalary might be\ntheir {yellow:breakfast}\nbudget"} icons={[{ name: "jet" }, { name: "yacht" }, { name: "moneybag", color: "yellow" }]} />,
  },
  {
    dur: 16.5,
    teacher: null,
    el: (
      <Receipt
        title="One day as a billionaire"
        per={66}
        lines={[
          { label: "Private jet", sub: "6 hrs, heavy jet", cost: 72000, icon: "jet" },
          { label: "Penthouse suite", sub: "one night, NYC", cost: 75000, icon: "tower" },
          { label: "Superyacht", sub: "one day charter", cost: 150000, icon: "yacht" },
          { label: "Rolls-Royce", sub: "+ chauffeur", cost: 2500, icon: "car" },
          { label: "Dinner for two", sub: "tasting menu + wine", cost: 5000, icon: "plate" },
          { label: "Security & staff", sub: "24 hours", cost: 12000, icon: "shield" },
        ]}
      />
    ),
  },
  {
    dur: 5.4,
    teacher: "bothArmsUp",
    face: "sad",
    el: <BigFact kicker={"A $5,000 monthly salary\nlasts them"} big="23 min" count={{ to: 23, suffix: " min" }} bigColor="pink" caption="of that day" icon="clock" />,
  },
  { dur: 4.2, teacher: "victory", el: <Outro question={"What would YOU\nspend it on?"} cta="Follow for part 2" footnote="all costs are estimates" /> },
];

export const BILLIONAIRE_DAY_DURATION = chalkDuration(S);
export const BillionaireDay: React.FC = () => <ChalkVideo scenes={S} seed={21} />;
