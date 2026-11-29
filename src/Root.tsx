import React from "react";
import { Composition, Still } from "remotion";
import { VIDEO } from "./lib/theme";
import { TheClimb, THE_CLIMB_DURATION } from "./shorts/the-climb/TheClimb";
import { TheRock, THE_ROCK_DURATION } from "./shorts/the-rock/TheRock";
import { OnePercent, ONE_PERCENT_DURATION } from "./shorts/one-percent/OnePercent";
import { Same24Hours, SAME_24_HOURS_DURATION } from "./shorts/same-24-hours/Same24Hours";
import { CrabBucket, CRAB_BUCKET_DURATION } from "./shorts/crab-bucket/CrabBucket";
import { NoOneWatching, NO_ONE_WATCHING_DURATION } from "./shorts/no-one-watching/NoOneWatching";
import { Iceberg, ICEBERG_DURATION } from "./shorts/iceberg/Iceberg";
import { Overthinker, OVERTHINKER_DURATION } from "./shorts/overthinker/Overthinker";
import { OwnLane, OWN_LANE_DURATION } from "./shorts/own-lane/OwnLane";
import { ComfortZone, COMFORT_ZONE_DURATION } from "./shorts/comfort-zone/ComfortZone";
import { GpsRecalculating, GPS_RECALCULATING_DURATION } from "./shorts/gps-recalculating/GpsRecalculating";
import { TheBridge, THE_BRIDGE_DURATION } from "./shorts/the-bridge/TheBridge";
import { ProtectFlame, PROTECT_FLAME_DURATION } from "./shorts/protect-flame/ProtectFlame";
import { Domino, DOMINO_DURATION } from "./shorts/domino/Domino";
import { Slingshot, SLINGSHOT_DURATION } from "./shorts/slingshot/Slingshot";
import { MuteTheNoise, MUTE_THE_NOISE_DURATION } from "./shorts/mute-the-noise/MuteTheNoise";
import { StrongFriend, STRONG_FRIEND_DURATION } from "./shorts/strong-friend/StrongFriend";
import { GlassBalls, GLASS_BALLS_DURATION } from "./shorts/glass-balls/GlassBalls";
import { PressureDiamond, PRESSURE_DIAMOND_DURATION } from "./shorts/pressure-diamond/PressureDiamond";
import { FFCalories, FF_CALORIES_DURATION } from "./shorts/ff-calories/FFCalories";
import { RonaldoMessi, RONALDO_MESSI_DURATION } from "./shorts/ronaldo-messi/RonaldoMessi";
import { SugarDrinks, SUGAR_DRINKS_DURATION } from "./shorts/sugar-drinks/SugarDrinks";
import { CelebMansions, CELEB_MANSIONS_DURATION } from "./shorts/celeb-mansions/CelebMansions";
import { KitchenSecrets, KITCHEN_SECRETS_DURATION } from "./shorts/kitchen-secrets/KitchenSecrets";
import { FollowersCountries, FOLLOWERS_COUNTRIES_DURATION } from "./shorts/followers-countries/FollowersCountries";
import { WeirdFoods, WEIRD_FOODS_DURATION } from "./shorts/weird-foods/WeirdFoods";
import { WatchCheapVsMillion, WATCH_DURATION } from "./shorts/watch-10-vs-10m/WatchCheapVsMillion";
import { GiantPortions, GIANT_PORTIONS_DURATION } from "./shorts/giant-portions/GiantPortions";
import { BillionaireDay, BILLIONAIRE_DAY_DURATION } from "./shorts/billionaire-day/BillionaireDay";
import { FastFoodTruth, FAST_FOOD_TRUTH_DURATION, LONG } from "./shorts/fast-food-truth/FastFoodTruth";
import { PoseSheet } from "./shorts/PoseSheet";
import { OrbOfLight3D } from "./three/OrbOfLight3D";

/**
 * Register every short here. Composition id = PascalCase slug, used by
 *   npm run render -- <Id>
 */
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="TheClimb" component={TheClimb} durationInFrames={THE_CLIMB_DURATION} {...VIDEO} />
    <Composition id="TheRock" component={TheRock} durationInFrames={THE_ROCK_DURATION} {...VIDEO} />
    <Composition id="OnePercent" component={OnePercent} durationInFrames={ONE_PERCENT_DURATION} {...VIDEO} />
    <Composition id="Same24Hours" component={Same24Hours} durationInFrames={SAME_24_HOURS_DURATION} {...VIDEO} />
    <Composition id="CrabBucket" component={CrabBucket} durationInFrames={CRAB_BUCKET_DURATION} {...VIDEO} />
    <Composition id="NoOneWatching" component={NoOneWatching} durationInFrames={NO_ONE_WATCHING_DURATION} {...VIDEO} />
    <Composition id="Iceberg" component={Iceberg} durationInFrames={ICEBERG_DURATION} {...VIDEO} />
    <Composition id="Overthinker" component={Overthinker} durationInFrames={OVERTHINKER_DURATION} {...VIDEO} />
    <Composition id="OwnLane" component={OwnLane} durationInFrames={OWN_LANE_DURATION} {...VIDEO} />
    <Composition id="OrbOfLight3D" component={OrbOfLight3D} durationInFrames={150} {...VIDEO} />
    <Composition id="ComfortZone" component={ComfortZone} durationInFrames={COMFORT_ZONE_DURATION} {...VIDEO} />
    <Composition id="GpsRecalculating" component={GpsRecalculating} durationInFrames={GPS_RECALCULATING_DURATION} {...VIDEO} />
    <Composition id="TheBridge" component={TheBridge} durationInFrames={THE_BRIDGE_DURATION} {...VIDEO} />
    <Composition id="ProtectFlame" component={ProtectFlame} durationInFrames={PROTECT_FLAME_DURATION} {...VIDEO} />
    <Composition id="Domino" component={Domino} durationInFrames={DOMINO_DURATION} {...VIDEO} />
    <Composition id="Slingshot" component={Slingshot} durationInFrames={SLINGSHOT_DURATION} {...VIDEO} />
    <Composition id="MuteTheNoise" component={MuteTheNoise} durationInFrames={MUTE_THE_NOISE_DURATION} {...VIDEO} />
    <Composition id="StrongFriend" component={StrongFriend} durationInFrames={STRONG_FRIEND_DURATION} {...VIDEO} />
    <Composition id="GlassBalls" component={GlassBalls} durationInFrames={GLASS_BALLS_DURATION} {...VIDEO} />
    <Composition id="PressureDiamond" component={PressureDiamond} durationInFrames={PRESSURE_DIAMOND_DURATION} {...VIDEO} />
    <Composition id="FFCalories" component={FFCalories} durationInFrames={FF_CALORIES_DURATION} {...VIDEO} />
    <Composition id="RonaldoMessi" component={RonaldoMessi} durationInFrames={RONALDO_MESSI_DURATION} {...VIDEO} />
    <Composition id="SugarDrinks" component={SugarDrinks} durationInFrames={SUGAR_DRINKS_DURATION} {...VIDEO} />
    <Composition id="CelebMansions" component={CelebMansions} durationInFrames={CELEB_MANSIONS_DURATION} {...VIDEO} />
    <Composition id="KitchenSecrets" component={KitchenSecrets} durationInFrames={KITCHEN_SECRETS_DURATION} {...VIDEO} />
    <Composition id="FollowersCountries" component={FollowersCountries} durationInFrames={FOLLOWERS_COUNTRIES_DURATION} {...VIDEO} />
    <Composition id="WeirdFoods" component={WeirdFoods} durationInFrames={WEIRD_FOODS_DURATION} {...VIDEO} />
    <Composition id="WatchCheapVsMillion" component={WatchCheapVsMillion} durationInFrames={WATCH_DURATION} {...VIDEO} />
    <Composition id="GiantPortions" component={GiantPortions} durationInFrames={GIANT_PORTIONS_DURATION} {...VIDEO} />
    <Composition id="BillionaireDay" component={BillionaireDay} durationInFrames={BILLIONAIRE_DAY_DURATION} {...VIDEO} />
    <Composition id="FastFoodTruth" component={FastFoodTruth} durationInFrames={FAST_FOOD_TRUTH_DURATION} {...LONG} />
    <Still id="PoseSheet" component={PoseSheet} width={VIDEO.width} height={VIDEO.height} />
  </>
);
