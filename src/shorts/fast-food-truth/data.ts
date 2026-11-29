// ─────────────────────────────────────────────────────────────────────────────
// ALL NUMBERS FOR THE LONG VIDEO LIVE HERE. Edit a value → re-render. Nothing else changes.
// Sources: each chain's published US nutrition info / third-party nutrition databases
// (CalorieKing, FatSecret), typical US menu prices 2025-26. They are APPROXIMATE —
// recipes, sizes and prices vary by country, city and year. Verify before publishing.
// ─────────────────────────────────────────────────────────────────────────────
import { BarItem } from "../../chalk/scenes";

export const CHAINS = [
  "McDonald's", "Burger King", "Wendy's", "KFC", "Subway",
  "Taco Bell", "Domino's", "Popeyes", "Chick-fil-A", "Five Guys",
] as const;

/** 1. Highest-calorie standard burger / sandwich (kcal) */
export const CALORIES: BarItem[] = [
  { label: "Burger King", sub: "Triple Whopper w/ Cheese", value: 1250 },
  { label: "Wendy's", sub: "Dave's Triple", value: 1160 },
  { label: "Subway", sub: "Footlong Meatball Marinara", value: 960 },
  { label: "Five Guys", sub: "Bacon Cheeseburger", value: 920 },
  { label: "McDonald's", sub: "Double Quarter Pounder w/ Cheese", value: 740 },
  { label: "Taco Bell", sub: "Grilled Cheese Burrito", value: 720 },
  { label: "Popeyes", sub: "Classic Chicken Sandwich", value: 700 },
  { label: "KFC", sub: "Chicken Sandwich", value: 650 },
  { label: "Domino's", sub: "2 slices large pepperoni", value: 600 },
  { label: "Chick-fil-A", sub: "Spicy Deluxe Sandwich", value: 550 },
];

/** 2. Sweetest single menu item — large shakes / frozen drinks (grams of sugar) */
export const SUGAR: BarItem[] = [
  { label: "Chick-fil-A", sub: "Large Cookies & Cream Shake", value: 115 },
  { label: "McDonald's", sub: "Large Chocolate Shake", value: 100 },
  { label: "Burger King", sub: "Large Oreo Shake", value: 95 },
  { label: "Five Guys", sub: "Milkshake", value: 90 },
  { label: "Wendy's", sub: "Large Chocolate Frosty", value: 80 },
  { label: "KFC", sub: "Large soda (30 oz)", value: 80 },
  { label: "Popeyes", sub: "Large sweet tea", value: 75 },
  { label: "Taco Bell", sub: "Large Baja Blast Freeze", value: 70 },
  { label: "Subway", sub: "Large soda + 2 cookies", value: 70 },
  { label: "Domino's", sub: "Lava Crunch Cakes (2)", value: 50 },
];

/** 3. Highest-sodium item (mg) */
export const SODIUM: BarItem[] = [
  { label: "KFC", sub: "Famous Bowl", value: 2450 },
  { label: "Subway", sub: "Footlong Meatball Marinara", value: 2300 },
  { label: "Wendy's", sub: "Dave's Triple", value: 1800 },
  { label: "Chick-fil-A", sub: "Spicy Deluxe Sandwich", value: 1750 },
  { label: "Burger King", sub: "Triple Whopper w/ Cheese", value: 1600 },
  { label: "Taco Bell", sub: "Grilled Cheese Burrito", value: 1600 },
  { label: "Popeyes", sub: "Classic Chicken Sandwich", value: 1440 },
  { label: "McDonald's", sub: "Double Quarter Pounder w/ Cheese", value: 1360 },
  { label: "Five Guys", sub: "Bacon Cheeseburger", value: 1310 },
  { label: "Domino's", sub: "2 slices large pepperoni", value: 1300 },
];

/** 4. Heaviest single order (grams) */
export const PORTION: BarItem[] = [
  { label: "Domino's", sub: "Large pizza (to share)", value: 860 },
  { label: "Subway", sub: "Footlong sub", value: 460 },
  { label: "Burger King", sub: "Triple Whopper w/ Cheese", value: 450 },
  { label: "Wendy's", sub: "Dave's Triple", value: 420 },
  { label: "Five Guys", sub: "Large fries", value: 420 },
  { label: "KFC", sub: "Famous Bowl", value: 380 },
  { label: "Taco Bell", sub: "Grilled Cheese Burrito", value: 310 },
  { label: "McDonald's", sub: "Double Quarter Pounder", value: 280 },
  { label: "Popeyes", sub: "Chicken Sandwich", value: 240 },
  { label: "Chick-fil-A", sub: "Spicy Deluxe", value: 230 },
];

/** 5. Typical price of a flagship meal, US (USD) */
export const PRICE: BarItem[] = [
  { label: "Five Guys", sub: "Bacon cheeseburger + fries + drink", value: 25 },
  { label: "Domino's", sub: "Large 1-topping (to share)", value: 18 },
  { label: "Subway", sub: "Footlong meal", value: 14 },
  { label: "Wendy's", sub: "Dave's Single combo", value: 12 },
  { label: "Burger King", sub: "Whopper meal", value: 11.5 },
  { label: "McDonald's", sub: "Big Mac meal", value: 11 },
  { label: "Chick-fil-A", sub: "Chicken sandwich meal", value: 10 },
  { label: "Popeyes", sub: "Chicken sandwich combo", value: 10 },
  { label: "KFC", sub: "Famous Bowl + drink", value: 9 },
  { label: "Taco Bell", sub: "Cravings Box", value: 7 },
];

/** 6. Calories per dollar — cheapest filling item at each chain (kcal / $) */
export const VALUE: BarItem[] = [
  { label: "Taco Bell", sub: "Cheesy Bean & Rice Burrito · 420 cal / $2.29", value: 183 },
  { label: "Domino's", sub: "Large pepperoni · 2,300 cal / $18", value: 128 },
  { label: "Popeyes", sub: "Chicken sandwich · 700 cal / $6", value: 117 },
  { label: "McDonald's", sub: "McDouble · 400 cal / $3.49", value: 115 },
  { label: "KFC", sub: "Famous Bowl · 740 cal / $7", value: 106 },
  { label: "Burger King", sub: "Whopper · 670 cal / $7", value: 96 },
  { label: "Subway", sub: "Footlong · 960 cal / $11", value: 87 },
  { label: "Wendy's", sub: "Dave's Single · 590 cal / $7", value: 84 },
  { label: "Chick-fil-A", sub: "Chicken sandwich · 420 cal / $5.50", value: 76 },
  { label: "Five Guys", sub: "Cheeseburger · 840 cal / $11.50", value: 73 },
];
