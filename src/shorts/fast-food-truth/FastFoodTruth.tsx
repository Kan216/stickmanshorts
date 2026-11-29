import React from "react";
import { AbsoluteFill } from "remotion";
import { Sfx } from "../../components/Sound";
import { CText, Draw, Icon, Sketch, underlinePath, writeFrames } from "../../chalk/Chalk";
import { ChalkScene, ChalkVideo, chalkDuration } from "../../chalk/ChalkVideo";
import { IconName } from "../../chalk/icons";
import { BarItem, BigFact, HookScene, Outro, RankBars, SceneTitle, useLayout } from "../../chalk/scenes";
import { DangerZone, Doubling } from "../../chalk/special";
import { MARKER } from "../../chalk/theme";
import { CALORIES, PORTION, PRICE, SODIUM, SUGAR, VALUE } from "./data";

/** Landscape long-form: 1280×720 @ 30 fps. */
export const LONG = { width: 1280, height: 720, fps: 30 } as const;

const ChapterCard: React.FC<{ n: number; title: string; icon: IconName; color?: string }> = ({ n, title, icon, color = "yellow" }) => (
  <AbsoluteFill>
    <CText text={`Lesson ${n} of 7`} x={640} y={150} size={44} color="dim" start={2} />
    <CText text={title} x={640} y={230} size={84} font={MARKER} color={color} start={10} width={1100} />
    <Icon name={icon} x={640} y={500} size={190} start={20} dur={20} color={color} width={4} />
    <Sfx at={2} name="chalk" volume={0.45} />
    <Sfx at={10} name="whoosh" volume={0.3} />
  </AbsoluteFill>
);

const Agenda: React.FC<{ items: string[] }> = ({ items }) => {
  const L = useLayout();
  const tw = writeFrames("Today's lessons") + 8;
  return (
    <AbsoluteFill>
      <SceneTitle text="Today's lessons" />
      {items.map((t, i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const x = col ? 680 : 110;
        const y = 150 + row * 110;
        return (
          <React.Fragment key={i}>
            <CText text={`{yellow:${i + 1}.} ${t}`} x={x} y={y} size={42} align="left" width={520} start={tw + i * 22} dur={16} />
            <Sfx at={tw + i * 22} name="chalk-short" volume={0.3} />
          </React.Fragment>
        );
      })}
      <Sketch>
        <Draw d={underlinePath(L.m, L.W - L.m, 610)} start={tw + items.length * 22} dur={14} color="dim" width={2} />
      </Sketch>
      <CText text="10 chains · real published numbers · approximate US values" x={640} y={630} size={30} color="dim" start={tw + items.length * 22 + 8} width={1100} />
    </AbsoluteFill>
  );
};

/** "Teacher's note" — a short, plain takeaway on the board. */
const Note: React.FC<{ title?: string; lines: string[]; icon?: IconName }> = ({ title = "Teacher's note", lines, icon = "star" }) => {
  const tw = writeFrames(title) + 8;
  return (
    <AbsoluteFill>
      <SceneTitle text={title} color="pink" />
      <Icon name={icon} x={150} y={360} size={150} start={tw} dur={16} color="pink" />
      {lines.map((l, i) => {
        const at = tw + 10 + i * 40;
        return (
          <React.Fragment key={i}>
            <CText text={`• ${l}`} x={270} y={170 + i * 105} size={44} align="left" width={880} start={at} />
            <Sfx at={at} name="chalk" volume={0.35} />
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

const Recap: React.FC<{ rows: [string, string][] }> = ({ rows }) => {
  const tw = writeFrames("The report card") + 8;
  return (
    <AbsoluteFill>
      <SceneTitle text="The report card" />
      {rows.map(([k, v], i) => {
        const y = 140 + i * 72;
        const at = tw + i * 45;
        return (
          <React.Fragment key={i}>
            <CText text={k} x={90} y={y} size={40} align="left" width={560} color="dim" start={at} dur={12} />
            <CText text={v} x={1190} y={y} size={40} align="right" width={560} color="yellow" start={at + 12} dur={12} />
            <Sketch>
              <Draw d={underlinePath(90, 1190, y + 52, i)} start={at + 4} dur={12} color="dim" width={1.5} />
            </Sketch>
            <Sfx at={at} name="chalk-short" volume={0.3} />
            <Sfx at={at + 14} name="tap" volume={0.45} />
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

const PER = 84; // frames per bar reveal (2.8 s)
const bars = (title: string, items: BarItem[], unit: Parameters<typeof RankBars>[0]["unit"], limit?: { value: number; label: string }): ChalkScene => ({
  dur: 35,
  teacher: null,
  el: <RankBars title={title} items={items} per={PER} unit={unit} limit={limit} footnote="approx. US values · varies by location & year" />,
});

const S: ChalkScene[] = [
  // ── INTRO ─────────────────────────────────────────────
  {
    dur: 7,
    teacher: "point",
    el: <HookScene text={"The {yellow:Shocking Truth} About\nthe World's Biggest Fast Food Chains"} icons={[{ name: "burger" }, { name: "fries" }, { name: "drumstick" }, { name: "pizza" }, { name: "taco" }]} />,
  },
  { dur: 6, teacher: "think", el: <BigFact kicker="Today we put" big="10 chains" caption="through 7 tests" icon="clipboard" /> },
  {
    dur: 12,
    teacher: "point",
    el: <Agenda items={["Most calories", "Most sugar", "Most salt", "Biggest portion", "Most expensive", "Best value (cal / $)", "What inspectors find"]} />,
  },
  { dur: 7, teacher: "think", el: <Note title="Where the numbers come from" icon="clipboard" lines={["Each chain's published US nutrition info", "Typical US menu prices, 2025–26", "Food-safety facts from the FDA & CDC"]} /> },

  // ── 1. CALORIES ─────────────────────────────────────
  { dur: 5, teacher: "point", el: <ChapterCard n={1} title="Who serves the most calories?" icon="burger" /> },
  bars("Highest-calorie burger / sandwich", CALORIES, { suffix: " cal" }, { value: 1000, label: "1,000 cal" }),
  { dur: 6, teacher: "bothArmsUp", face: "sad", el: <BigFact kicker="Burger King's Triple Whopper w/ cheese" big="62%" count={{ to: 62, suffix: "%" }} caption="of a 2,000-calorie day — in one burger" icon="burger" /> },
  { dur: 6, teacher: "think", el: <BigFact kicker="Add large fries + a large soda" big="≈ 2,000 cal" caption="a whole day's energy on one tray" icon="fries" /> },
  { dur: 8, teacher: "point", el: <Note lines={["Triple = 3 patties. A single is about half the calories.", "The sandwich is rarely the problem — the combo is.", "Every chain publishes a nutrition calculator. Use it."]} /> },

  // ── 2. SUGAR ───────────────────────────────────────
  { dur: 5, teacher: "point", el: <ChapterCard n={2} title="Which meal hides the most sugar?" icon="sugar" color="pink" /> },
  bars("Sweetest single item (grams of sugar)", SUGAR, { suffix: " g" }, { value: 36, label: "daily max (men) 36 g" }),
  { dur: 6, teacher: "bothArmsUp", face: "sad", el: <BigFact kicker="A large shake can hold" big="≈ 29 tsp" bigColor="pink" caption="of sugar (≈ 115 g ÷ 4 g per teaspoon)" icon="sugar" /> },
  { dur: 6, teacher: "think", el: <BigFact kicker="American Heart Association limit" big="25–36 g" caption="added sugar per DAY (women–men)" icon="heart" iconColor="red" /> },
  { dur: 8, teacher: "point", el: <Note lines={["Drinks & shakes beat every burger for sugar.", "Ordering 'small' cuts sugar by roughly half.", "Water or unsweetened tea = zero."]} /> },

  // ── 3. SODIUM ──────────────────────────────────────
  { dur: 5, teacher: "point", el: <ChapterCard n={3} title="Who uses the most salt?" icon="salt" color="blue" /> },
  bars("Highest-sodium item (mg)", SODIUM, { suffix: " mg" }, { value: 2300, label: "daily limit 2,300 mg" }),
  { dur: 6, teacher: "bothArmsUp", face: "sad", el: <BigFact kicker="KFC's Famous Bowl alone" big="≈ 2,450 mg" bigColor="blue" caption="more than the FDA's whole-day limit (2,300 mg)" icon="bowl" /> },
  { dur: 6, teacher: "think", el: <BigFact kicker="A Subway footlong" big="≈ 2,300 mg" bigColor="blue" caption="= a full day's salt in one sandwich" icon="sandwich" /> },
  { dur: 8, teacher: "point", el: <Note lines={["Salt hides in bread, sauces, cheese & gravy.", "A footlong is two servings — it shows here.", "Skip extra sauce packets: they add up fast."]} /> },

  // ── 4. PORTIONS ────────────────────────────────────
  { dur: 5, teacher: "point", el: <ChapterCard n={4} title="Who gives the biggest portion?" icon="scale" color="green" /> },
  bars("Heaviest single order (grams)", PORTION, { suffix: " g" }),
  { dur: 6, teacher: "think", el: <BigFact kicker="Five Guys large fries" big="≈ 420 g" bigColor="green" caption="about as heavy as a Triple Whopper" icon="fries" /> },
  { dur: 6, teacher: "point", el: <BigFact kicker="A Domino's large pizza" big="≈ 860 g" bigColor="green" caption="≈ 2,300 cal — split 4 ways, it's the lightest meal here" icon="pizza" /> },
  { dur: 8, teacher: "point", el: <Note lines={["A Domino's large is meant for 3–4 people.", "'Regular' fries at some chains = 'large' elsewhere.", "Bigger portion ≠ better value — see lesson 6."]} /> },

  // ── 5. PRICE ───────────────────────────────────────
  { dur: 5, teacher: "point", el: <ChapterCard n={5} title="Which is the most expensive?" icon="moneybag" /> },
  bars("Typical flagship meal price (US)", PRICE, { prefix: "$", decimals: 2 }),
  { dur: 6, teacher: "bothArmsUp", el: <BigFact kicker="Five Guys vs Taco Bell" big="3.5×" count={{ to: 3.5, suffix: "×", decimals: 1 }} caption="the price for one person's meal" icon="money" iconColor="green" /> },
  { dur: 6, teacher: "think", el: <BigFact kicker="A family of four at Five Guys" big="≈ $100" count={{ to: 100, prefix: "≈ $" }} caption="vs ≈ $28 at Taco Bell" icon="moneybag" /> },
  { dur: 8, teacher: "point", el: <Note lines={["Prices swing by city — airports can double them.", "App deals often beat the menu board price.", "Combos are where chains make their margin."]} /> },

  // ── 6. VALUE ───────────────────────────────────────
  { dur: 5, teacher: "point", el: <ChapterCard n={6} title="Most calories per dollar" icon="coin" color="orange" /> },
  bars("Calories you get for $1", VALUE, { suffix: " cal/$" }),
  { dur: 6, teacher: "victory", el: <BigFact kicker="Winner: Taco Bell's bean burrito" big="183 cal/$" bigColor="orange" caption="2.5× more energy per dollar than Five Guys" icon="taco" /> },
  { dur: 6, teacher: "think", el: <BigFact kicker="Last place: Five Guys" big="73 cal/$" caption="premium price, premium-size burgers" icon="burger" /> },
  { dur: 8, teacher: "think", el: <Note lines={["Cheap calories aren't the same as good nutrition.", "Value menus are built to fill you up, cheaply.", "Protein per dollar is a smarter test."]} /> },

  // ── 7. INSPECTIONS ─────────────────────────────────
  { dur: 5, teacher: "point", el: <ChapterCard n={7} title="What do inspection records reveal?" icon="clipboard" color="red" /> },
  {
    dur: 9,
    teacher: "think",
    el: <Note title="First, a fair warning" icon="clipboard" lines={["Inspectors grade each RESTAURANT, not the brand.", "Two stores of the same chain can score A and C.", "So: no brand ranking here — here's what they check."]} />,
  },
  { dur: 9, teacher: null, el: <DangerZone title="Rule #1: temperature" /> },
  { dur: 7, teacher: "bothArmsUp", el: <Doubling title="Why it matters: germs double every ~20 min" /> },
  {
    dur: 12,
    teacher: "point",
    el: <Note title="Most common violations (FDA studies)" icon="bacteria" lines={["Food held at the wrong temperature", "Poor hand-washing & bare-hand contact", "Dirty surfaces / raw + ready food mixed"]} />,
  },
  { dur: 6, teacher: "point", el: <BigFact kicker="The hand-washing rule" big="20 sec" caption="soap, every time — after raw meat, phones, trash" icon="faucet" iconColor="blue" /> },
  { dur: 6, teacher: "think", el: <BigFact kicker="Every year in the US" big="48 million" bigColor="pink" caption="people get sick from food (CDC estimate)" icon="bacteria" iconColor="green" /> },
  {
    dur: 10,
    teacher: "point",
    el: <Note title="How to check any restaurant" icon="phone" lines={["Search: '<your city> restaurant inspections'", "Look for 'critical' or 'priority' violations", "Repeat violations matter more than one bad day"]} />,
  },

  // ── RECAP + OUTRO ──────────────────────────────────
  {
    dur: 22,
    teacher: null,
    el: (
      <Recap
        rows={[
          ["Most calories", "Burger King · 1,250"],
          ["Most sugar", "Chick-fil-A shake · ≈115 g"],
          ["Most salt", "KFC Famous Bowl · 2,450 mg"],
          ["Biggest portion", "Domino's large pizza"],
          ["Most expensive", "Five Guys · ≈$25"],
          ["Best value", "Taco Bell · 183 cal/$"],
          ["Cleanest kitchen", "depends on the store!"],
        ]}
      />
    ),
  },
  { dur: 7, teacher: "victory", el: <Outro question={"Which result surprised\nyou the most?"} cta="Comment below · subscribe for the next lesson" footnote="All values approximate · US menus · check official nutrition guides" /> },
];

export const FAST_FOOD_TRUTH_DURATION = chalkDuration(S);
export const FastFoodTruth: React.FC = () => <ChalkVideo scenes={S} music="chalk-calm.wav" musicVolume={0.18} seed={23} />;
