import React from "react";
import { ChalkScene, ChalkVideo, chalkDuration } from "../../chalk/ChalkVideo";
import { BigFact, HookScene, Outro, RankBars } from "../../chalk/scenes";

// Data: approx. US menus 2025-26 (published nutrition guides / CalorieKing). Verify before posting.
const S: ChalkScene[] = [
  {
    dur: 3.6,
    teacher: "point",
    el: <HookScene text={"You won't believe\nhow many {yellow:calories}\nare in ONE burger"} icons={[{ name: "burger" }, { name: "fries" }, { name: "cup" }]} />,
  },
  {
    dur: 13,
    teacher: "think",
    el: (
      <RankBars
        title="Biggest burger at each chain"
        unit={{ suffix: " cal" }}
        growIcons
        per={60}
        items={[
          { label: "McDonald's", sub: "Double Quarter Pounder w/ Cheese", value: 740, icon: "burger" },
          { label: "KFC", sub: "Chicken Sandwich", value: 650, icon: "sandwich" },
          { label: "Wendy's", sub: "Dave's Triple", value: 1160, icon: "burger" },
          { label: "Burger King", sub: "Triple Whopper w/ Cheese", value: 1250, icon: "burger" },
        ]}
        limit={{ value: 1000, label: "1,000 cal" }}
        footnote="approx. · US menus · check your local nutrition guide"
      />
    ),
  },
  {
    dur: 5,
    teacher: "bothArmsUp",
    face: "sad",
    el: <BigFact kicker="That ONE burger is" big="62%" count={{ to: 62, suffix: "%" }} caption={"of a 2,000-calorie day"} icon="burger" iconColor="yellow" />,
  },
  {
    dur: 5,
    teacher: "point",
    el: <BigFact kicker={"Add large fries\n+ a large soda"} big="≈2,000 cal" count={{ to: 2000, prefix: "≈", dur: 36 }} caption="calories — a whole day on one tray" icon="fries" />,
  },
  {
    dur: 4.6,
    teacher: "think",
    el: <BigFact kicker="To walk off the burger alone" big="≈4 hrs" bigColor="pink" caption="of brisk walking" icon="clock" />,
  },
  { dur: 4.2, teacher: "victory", el: <Outro question={"Which one would\nYOU order?"} cta="Next: the sugar test →" /> },
];

export const FF_CALORIES_DURATION = chalkDuration(S);
export const FFCalories: React.FC = () => <ChalkVideo scenes={S} seed={3} />;
