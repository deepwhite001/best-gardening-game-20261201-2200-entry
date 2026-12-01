// seasons.js — the year's calendar: four seasons, seven days each, and weather.
// One clear job: time and weather data only. No DOM, no canvas, no game flow.
export const SEASONS = [
  { id: "spring", name: "Spring", star: "lettuce", tint: "#bfe3b4", sky: "#cfeef7" },
  { id: "summer", name: "Summer", star: "sunflower", tint: "#ffe08a", sky: "#fff3c4" },
  { id: "autumn", name: "Autumn", star: "pumpkin", tint: "#f6c177", sky: "#ffe8c2" },
  { id: "winter", name: "Winter", star: "berry", tint: "#cdd7f6", sky: "#e6ecf7" },
];

export const DAYS_PER_SEASON = 7;
export const SEASONS_PER_YEAR = 4;

export function seasonOf(dayIndex) {
  const seasonPos = Math.floor(dayIndex / DAYS_PER_SEASON) % SEASONS_PER_YEAR;
  return SEASONS[seasonPos];
}

export function dayInSeason(dayIndex) {
  return (dayIndex % DAYS_PER_SEASON) + 1;
}

export function seasonYear(dayIndex) {
  return Math.floor(dayIndex / (DAYS_PER_SEASON * SEASONS_PER_YEAR)) + 1;
}

// Small deterministic RNG so screenshot presets always roll the same weather.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const WEATHERS = [
  { id: "sunny", name: "Sunny", icon: "☀", water: 0, note: "Clear skies. Beds dry a little." },
  { id: "cloudy", name: "Cloudy", icon: "☁", water: 0, note: "Soft light. Gentle growth." },
  { id: "rain", name: "Rain", icon: "☂", water: 60, note: "Rain waters every bed!" },
  { id: "heat", name: "Heatwave", icon: "♨", water: 0, note: "Scorching! Moisture drains fast." },
];

export function rollWeather(dayIndex) {
  const rand = mulberry32(1200 + dayIndex * 97);
  const roll = rand();
  if (roll < 0.45) return WEATHERS[0];
  if (roll < 0.7) return WEATHERS[1];
  if (roll < 0.9) return WEATHERS[2];
  return WEATHERS[3];
}
