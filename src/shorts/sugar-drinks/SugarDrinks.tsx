import React from "react";
import { ChalkScene, ChalkVideo, chalkDuration } from "../../chalk/ChalkVideo";
import { BigFact, HookScene, Outro } from "../../chalk/scenes";
import { SugarStacks } from "../../chalk/special";

// Data (US labels, per standard serving): Coca-Cola 12 oz can 39 g; Pepsi 12 oz 41 g;
// Fanta Orange 12 oz 44 g; Monster Energy 16 oz 54 g; bubble tea ~16 oz full-sugar ≈ 45 g (varies a lot by shop).
// 1 tsp ≈ 1 sugar cube ≈ 4 g. AHA limit for added sugar: 36 g/day men, 25 g/day women.
const S: ChalkScene[] = [
  {
    dur: 3.8,
    teacher: "point",
    el: <HookScene text={"Would you\ndrink this if\nyou {yellow:SAW} the sugar?"} icons={[{ name: "can" }, { name: "boba" }, { name: "energy" }]} sub="1 cube ≈ 1 teaspoon ≈ 4 g" />,
  },
  {
    dur: 15.5,
    teacher: null,
    el: (
      <SugarStacks
        title="Sugar in ONE drink"
        per={63}
        items={[
          { name: "Coke", sub: "12 oz can", grams: 39, icon: "can" },
          { name: "Pepsi", sub: "12 oz can", grams: 41, icon: "can" },
          { name: "Fanta", sub: "12 oz can", grams: 44, icon: "can" },
          { name: "Bubble tea", sub: "16 oz, varies", grams: 45, icon: "boba" },
          { name: "Monster", sub: "16 oz can", grams: 54, icon: "energy" },
        ]}
        limit={{ grams: 36, label: "daily max (men): 9 tsp" }}
      />
    ),
  },
  {
    dur: 5.2,
    teacher: "bothArmsUp",
    face: "sad",
    el: <BigFact kicker="One can of Monster =" big="150%" count={{ to: 150, suffix: "%" }} caption={"of a man's daily sugar max\n(AHA: 36 g)"} icon="sugar" />,
  },
  {
    dur: 4.8,
    teacher: "point",
    el: <BigFact kicker={"For women the limit is"} big="25 g" bigColor="pink" caption={"= ONE can of Coke\nblows past it"} icon="can" />,
  },
  { dur: 4.2, teacher: "victory", el: <Outro question={"Which drink is\nyour weakness?"} cta="Follow for the fast-food series" /> },
];

export const SUGAR_DRINKS_DURATION = chalkDuration(S);
export const SugarDrinks: React.FC = () => <ChalkVideo scenes={S} seed={7} />;
