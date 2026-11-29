import React from "react";
import { ChalkScene, ChalkVideo, chalkDuration } from "../../chalk/ChalkVideo";
import { HookScene, Outro } from "../../chalk/scenes";
import { PeopleVs } from "../../chalk/special";

// Approx. counts, 2026: Ronaldo ~670M Instagram; Selena Gomez ~420M Instagram; MrBeast ~450M YouTube subs;
// Taylor Swift ~280M Instagram. Populations: USA ~340M, EU ~450M, Indonesia ~285M. Update before posting.
const S: ChalkScene[] = [
  {
    dur: 3.8,
    teacher: "point",
    el: <HookScene text={"This celebrity\nhas more followers\nthan most countries\nhave {yellow:people}"} icons={[{ name: "phone" }, { name: "globe", color: "blue" }]} />,
  },
  { dur: 5.4, teacher: "think", el: <PeopleVs title="Ronaldo vs the USA" a={{ name: "Ronaldo", value: 670, color: "orange", sub: "Instagram" }} b={{ name: "USA", value: 340, color: "blue", sub: "population" }} verdict="≈ 2× the whole USA" /> },
  { dur: 5.4, teacher: "point", el: <PeopleVs title="MrBeast vs the EU" a={{ name: "MrBeast", value: 450, color: "pink", sub: "YouTube subs" }} b={{ name: "EU", value: 450, color: "blue", sub: "population" }} verdict="= every person in the EU" /> },
  { dur: 5.4, teacher: "think", el: <PeopleVs title="Selena Gomez vs the USA" a={{ name: "Selena", value: 420, color: "purple", sub: "Instagram" }} b={{ name: "USA", value: 340, color: "blue", sub: "population" }} verdict="+80 million more than the USA" /> },
  { dur: 5.4, teacher: "bothArmsUp", el: <PeopleVs title="Taylor Swift vs Indonesia" a={{ name: "Taylor", value: 280, color: "yellow", sub: "Instagram" }} b={{ name: "Indonesia", value: 285, color: "green", sub: "4th biggest country" }} verdict="≈ a top-5 country" /> },
  { dur: 4.2, teacher: "victory", el: <Outro question={"Who did we\nforget?"} cta="Comment · follow for part 2" footnote="approx. follower counts, 2026" /> },
];

export const FOLLOWERS_COUNTRIES_DURATION = chalkDuration(S);
export const FollowersCountries: React.FC = () => <ChalkVideo scenes={S} seed={13} />;
