import React from "react";
import { ChalkScene, ChalkVideo, chalkDuration } from "../../chalk/ChalkVideo";
import { HookScene, Outro } from "../../chalk/scenes";
import { GiantFood } from "../../chalk/special";

// Guinness World Records: largest hamburger 1,164.2 kg (Pilsting, Germany, 2017);
// largest pizza 1,296.72 m² (Airrack & Pizza Hut, Los Angeles, Jan 2023; 68,000+ slices donated);
// largest omelette 6,466 kg (Santarém, Portugal, 2012; ~145,000 eggs); longest noodle 3,084 m (Henan, China, 2017).
const S: ChalkScene[] = [
  {
    dur: 3.8,
    teacher: "point",
    el: <HookScene text={"How many people\ncould finish this\n{yellow:giant} meal?"} icons={[{ name: "burger" }, { name: "pizza" }, { name: "egg" }]} />,
  },
  { dur: 6, teacher: "bothArmsUp", el: <GiantFood title="World's biggest burger" icon="burger" name="1,164 kg" where="Pilsting, Germany · 2017" stats={["≈ the weight of a small car", "≈ 10,000 quarter-pounders"]} /> },
  { dur: 6, teacher: "think", el: <GiantFood title="World's biggest pizza" icon="pizza" name="1,297 m²" where="Los Angeles, USA · 2023" stats={["68,000+ slices", "≈ 3 basketball courts"]} color="orange" /> },
  { dur: 6, teacher: "bothArmsUp", el: <GiantFood title="World's biggest omelette" icon="egg" name="6,466 kg" where="Santarém, Portugal · 2012" stats={["≈ 145,000 eggs", "heavier than an elephant"]} /> },
  { dur: 6, teacher: "point", el: <GiantFood title="World's longest noodle" icon="bowl" name="3,084 m" where="Henan, China · 2017" stats={["ONE single noodle", "≈ 30 football fields long"]} color="blue" /> },
  { dur: 4.2, teacher: "victory", el: <Outro question={"Which one could\nYOU finish?"} cta="Follow for part 2" footnote="Guinness World Records" /> },
];

export const GIANT_PORTIONS_DURATION = chalkDuration(S);
export const GiantPortions: React.FC = () => <ChalkVideo scenes={S} seed={19} />;
