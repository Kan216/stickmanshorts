import React from "react";
import { ChalkScene, ChalkVideo, chalkDuration } from "../../chalk/ChalkVideo";
import { Countdown, CountItem, HookScene, Outro } from "../../chalk/scenes";

// Real regional dishes — framed with curiosity, not mockery.
const items: CountItem[] = [
  { rank: 10, name: "Haggis", where: "Scotland", note: "sheep heart, liver & lungs, cooked in a casing", icon: "sausage" },
  { rank: 9, name: "Durian", where: "Southeast Asia", note: "so smelly it's banned on Singapore's trains", icon: "durian", color: "green" },
  { rank: 8, name: "Escamoles", where: "Mexico", note: "ant larvae — nicknamed \"insect caviar\"", icon: "larva" },
  { rank: 7, name: "Fried tarantula", where: "Cambodia", note: "a crunchy street snack", icon: "spider" },
  { rank: 6, name: "Century egg", where: "China", note: "preserved for weeks until the yolk turns dark green", icon: "egg", color: "green" },
  { rank: 5, name: "Bird's nest soup", where: "China & Southeast Asia", note: "made from swiftlet saliva — very expensive", icon: "nest", color: "orange" },
  { rank: 4, name: "Balut", where: "Philippines", note: "a boiled, fertilised duck egg", icon: "egg" },
  { rank: 3, name: "Surströmming", where: "Sweden", note: "fermented herring — people open it outdoors", icon: "can", color: "blue" },
  { rank: 2, name: "Hákarl", where: "Iceland", note: "fermented, dried shark meat", icon: "fish", color: "blue" },
  { rank: 1, name: "Casu marzu", where: "Sardinia, Italy", note: "sheep cheese with LIVE insect larvae", icon: "cheese", color: "yellow" },
];

const S: ChalkScene[] = [
  {
    dur: 3.6,
    teacher: "point",
    el: <HookScene text={"People actually\nPAY money to\neat {yellow:THIS}"} icons={[{ name: "spider" }, { name: "fish" }, { name: "egg" }]} />,
  },
  { dur: 28.5, teacher: "think", face: "sad", el: <Countdown title="10 foods that look too wild to eat" items={items} per={78} /> },
  { dur: 4.2, teacher: "victory", el: <Outro question={"Which one would\nyou TRY?"} cta="Follow for part 2" /> },
];

export const WEIRD_FOODS_DURATION = chalkDuration(S);
export const WeirdFoods: React.FC = () => <ChalkVideo scenes={S} seed={15} />;
