// state.js — the garden itself: beds, moisture, seeds, harvests, coins and days.
// One clear job: pure game rules. No DOM, no canvas, no sound here.
import { CROPS, cropById, isReady } from "./crops.js";
import { seasonOf, dayInSeason, rollWeather, DAYS_PER_SEASON } from "./seasons.js";

export const BED_COLS = 4;
export const BED_ROWS = 3;
export const BED_COUNT = BED_COLS * BED_ROWS;
export const CAN_CAPACITY = 6;
export const START_COINS = 40;
export const GOAL_COINS = 300;
export const SEASON_DAYS = DAYS_PER_SEASON;

export function emptyBed() {
  return { cropId: null, grown: 0, moisture: 40 };
}

export function createGarden() {
  const seeds = {};
  for (const c of CROPS) seeds[c.id] = 0;
  seeds.lettuce = 3;
  seeds.carrot = 2;
  return {
    dayIndex: 0,
    coins: START_COINS,
    seeds,
    harvest: {},
    beds: Array.from({ length: BED_COUNT }, () => emptyBed()),
    canWater: CAN_CAPACITY,
    tool: "seed",
    selectedCrop: "lettuce",
    weather: rollWeather(0),
    message: "Welcome to Sunpatch Garden! Pick a seed, plant it, water it.",
    lastGain: 0,
    daysPlayed: 0,
  };
}

export function seasonName(state) {
  return seasonOf(state.dayIndex).name;
}

export function starCrop(state) {
  return cropById(seasonOf(state.dayIndex).star);
}

export function dayLabel(state) {
  return `${seasonName(state)} · Day ${dayInSeason(state.dayIndex)} of ${SEASON_DAYS}`;
}

export function harvestValue(state) {
  let total = 0;
  for (const [id, count] of Object.entries(state.harvest)) {
    const crop = cropById(id);
    if (crop) total += crop.sellPrice * count;
  }
  return total;
}

export function totalWorth(state) {
  return state.coins + harvestValue(state);
}

export function plantSeed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  const crop = cropById(state.selectedCrop);
  if (!bed || bed.cropId || !crop) return false;
  if (state.seeds[crop.id] <= 0) {
    state.message = `No ${crop.name} seeds left — buy more in the seed shop.`;
    return false;
  }
  state.seeds[crop.id] -= 1;
  bed.cropId = crop.id;
  bed.grown = 0;
  bed.moisture = Math.max(bed.moisture, 50);
  state.message = `Planted ${crop.name}. Keep it watered!`;
  return true;
}

export function waterBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.cropId) {
    state.message = "Nothing to water here — plant a seed first.";
    return false;
  }
  if (state.canWater <= 0) {
    state.message = "The can is empty! Click the well to refill it.";
    return false;
  }
  state.canWater -= 1;
  bed.moisture = 100;
  state.message = `Watered the ${cropById(bed.cropId).name}. Glug glug.`;
  return true;
}

export function harvestBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.cropId) return false;
  const crop = cropById(bed.cropId);
  if (!isReady(crop, bed.grown)) {
    state.message = `${crop.name} is not ripe yet — ${crop.growDays - bed.grown} day(s) to go.`;
    return false;
  }
  const star = starCrop(state);
  const bonus = star && star.id === crop.id ? 1 : 0;
  const count = crop.yield + bonus;
  state.harvest[crop.id] = (state.harvest[crop.id] || 0) + count;
  state.beds[bedIndex] = emptyBed();
  state.lastGain = count;
  state.message =
    bonus > 0
      ? `Harvested ${count} ${crop.name} — season star bonus! (+1)`
      : `Harvested ${count} ${crop.name}. Sell them for coins!`;
  return true;
}

export function buySeed(state, cropId, count = 1) {
  const crop = cropById(cropId);
  if (!crop) return false;
  const cost = crop.seedPrice * count;
  if (state.coins < cost) {
    state.message = `Not enough coins for ${crop.name} seeds (${cost}c).`;
    return false;
  }
  state.coins -= cost;
  state.seeds[crop.id] = (state.seeds[crop.id] || 0) + count;
  state.message = `Bought ${count} × ${crop.name} seed${count > 1 ? "s" : ""} for ${cost} coins.`;
  return true;
}

export function sellHarvest(state) {
  const value = harvestValue(state);
  if (value <= 0) {
    state.message = "Nothing to sell yet — harvest a ripe crop first.";
    return false;
  }
  state.coins += value;
  state.harvest = {};
  state.message = `Sold the harvest for ${value} coins!`;
  return true;
}

export function refillCan(state) {
  if (state.canWater >= CAN_CAPACITY) {
    state.message = "The can is already full.";
    return false;
  }
  state.canWater = CAN_CAPACITY;
  state.message = "Can refilled at the well. Splish splash!";
  return true;
}

export function endDay(state) {
  const weather = state.weather;
  for (const bed of state.beds) {
    if (!bed.cropId) {
      bed.moisture = Math.max(0, bed.moisture - 10);
      continue;
    }
    const crop = cropById(bed.cropId);
    if (weather.id === "rain") bed.moisture = 100;
    else if (weather.id === "heat") bed.moisture = Math.max(0, bed.moisture - 50);
    else bed.moisture = Math.max(0, bed.moisture - 30);
    if (bed.moisture > 0 && !isReady(crop, bed.grown)) {
      bed.grown += bed.moisture >= 60 ? 2 : 1;
      if (bed.grown > crop.growDays) bed.grown = crop.growDays;
    }
  }
  state.dayIndex += 1;
  state.daysPlayed += 1;
  state.weather = rollWeather(state.dayIndex);
  const season = seasonOf(state.dayIndex);
  state.message =
    dayInSeason(state.dayIndex) === 1
      ? `A new season begins: ${season.name}! ${cropById(season.star).name} is the season star (yields +1).`
      : `Day ${dayInSeason(state.dayIndex)} of ${season.name}. Weather: ${state.weather.name}. ${state.weather.note}`;
  return true;
}

export function applyTool(state, bedIndex) {
  if (state.tool === "seed") return plantSeed(state, bedIndex);
  if (state.tool === "water") return waterBed(state, bedIndex);
  if (state.tool === "harvest") return harvestBed(state, bedIndex);
  return false;
}

// Demo presets for screenshots (?shot=1..4): real game states, built only
// from the rules above, so every screenshot is a true render of the game.
export function applyShotPreset(state, shot) {
  const set = (bed, cropId, grown, moisture) => {
    state.beds[bed] = { cropId, grown, moisture };
  };
  if (shot === 1) {
    // Cover: a thriving mid-season garden, every growth stage on show.
    state.dayIndex = 2;
    state.coins = 86;
    state.seeds = { lettuce: 4, carrot: 3, tomato: 2, sunflower: 2, pumpkin: 1, berry: 1 };
    state.harvest = { lettuce: 4, carrot: 2 };
    set(0, "lettuce", 0, 80);
    set(1, "lettuce", 2, 90);
    set(2, "carrot", 1, 70);
    set(3, "tomato", 2, 85);
    set(4, "tomato", 4, 95);
    set(5, "sunflower", 3, 60);
    set(6, "sunflower", 5, 100);
    set(7, "pumpkin", 2, 75);
    set(8, "pumpkin", 6, 90);
    set(9, "berry", 3, 65);
    set(10, "carrot", 3, 100);
    set(11, "lettuce", 1, 55);
    state.tool = "water";
    state.canWater = 4;
    state.message = "Mid-spring in Sunpatch Garden — water the thirsty beds!";
  } else if (shot === 2) {
    // Harvest morning: ripe crops glow, baskets full.
    state.dayIndex = 5;
    state.coins = 142;
    state.seeds = { lettuce: 2, carrot: 1, tomato: 3, sunflower: 1, pumpkin: 2, berry: 0 };
    state.harvest = { lettuce: 6, tomato: 6, carrot: 4, sunflower: 2 };
    set(0, "lettuce", 2, 90);
    set(1, "tomato", 4, 80);
    set(2, "tomato", 4, 95);
    set(3, "sunflower", 5, 70);
    set(4, "pumpkin", 6, 85);
    set(5, "berry", 5, 60);
    set(6, "carrot", 3, 100);
    set(7, "lettuce", 2, 75);
    set(8, "lettuce", 0, 50);
    set(9, "carrot", 1, 65);
    set(10, "sunflower", 2, 80);
    set(11, "pumpkin", 3, 70);
    state.tool = "harvest";
    state.message = "Harvest morning! Ripe crops glow gold — gather them in.";
  } else if (shot === 3) {
    // First day of summer: fresh beds, seed shop full, can in hand.
    state.dayIndex = 7;
    state.coins = 64;
    state.seeds = { lettuce: 5, carrot: 4, tomato: 3, sunflower: 3, pumpkin: 2, berry: 2 };
    state.harvest = {};
    set(0, "sunflower", 0, 60);
    set(1, "sunflower", 1, 70);
    set(2, "lettuce", 1, 80);
    set(3, "tomato", 0, 65);
    set(4, "carrot", 0, 55);
    set(5, "lettuce", 0, 75);
    set(6, "tomato", 1, 70);
    set(7, "carrot", 2, 80);
    state.tool = "seed";
    state.selectedCrop = "sunflower";
    state.canWater = 6;
    state.message = "Summer begins! Sunflowers are the season star (+1 yield).";
  } else {
    // Late autumn evening: pumpkins rule, coffers nearly at goal.
    state.dayIndex = 19;
    state.coins = 268;
    state.seeds = { lettuce: 1, carrot: 2, tomato: 1, sunflower: 0, pumpkin: 3, berry: 1 };
    state.harvest = { pumpkin: 4, berry: 3, tomato: 3 };
    set(0, "pumpkin", 6, 95);
    set(1, "pumpkin", 4, 80);
    set(2, "berry", 7, 90);
    set(3, "berry", 4, 70);
    set(4, "tomato", 4, 85);
    set(5, "carrot", 3, 100);
    set(6, "lettuce", 2, 60);
    set(7, "pumpkin", 1, 65);
    set(8, "sunflower", 5, 75);
    set(9, "carrot", 2, 55);
    set(10, "lettuce", 2, 90);
    set(11, "berry", 2, 50);
    state.tool = "water";
    state.canWater = 3;
    state.message = "Autumn's golden hour — 268 of 300 coins toward the goal!";
  }
  state.weather = rollWeather(state.dayIndex);
}
