// crops.js — every crop Sunpatch Garden grows: its schedule, price and look.
// One clear job: crop data only. No DOM, no canvas, no game flow here.
export const CROPS = [
  {
    id: "lettuce",
    name: "Moon Lettuce",
    seedPrice: 2,
    sellPrice: 5,
    growDays: 2,
    yield: 2,
    leaf: "#7ec850",
    fruit: "#a8e063",
    blurb: "Fast and forgiving. Ready in two days.",
  },
  {
    id: "carrot",
    name: "Ember Carrot",
    seedPrice: 3,
    sellPrice: 8,
    growDays: 3,
    yield: 2,
    leaf: "#4da64d",
    fruit: "#ff8c42",
    blurb: "Sweet roots. Loves a good soak.",
  },
  {
    id: "tomato",
    name: "Lantern Tomato",
    seedPrice: 5,
    sellPrice: 14,
    growDays: 4,
    yield: 3,
    leaf: "#3e8e41",
    fruit: "#e63946",
    blurb: "Glows red when ripe. Worth the wait.",
  },
  {
    id: "sunflower",
    name: "Sunny Sunflower",
    seedPrice: 6,
    sellPrice: 18,
    growDays: 5,
    yield: 2,
    leaf: "#558b2f",
    fruit: "#ffd60a",
    blurb: "Tall, cheerful, and pays for the fence.",
  },
  {
    id: "pumpkin",
    name: "Pocket Pumpkin",
    seedPrice: 8,
    sellPrice: 26,
    growDays: 6,
    yield: 2,
    leaf: "#2e7d32",
    fruit: "#ff7b00",
    blurb: "Slow giant. One vine, one big prize.",
  },
  {
    id: "berry",
    name: "Dusk Berry",
    seedPrice: 10,
    sellPrice: 34,
    growDays: 7,
    yield: 3,
    leaf: "#6a4c93",
    fruit: "#9b5de5",
    blurb: "The season's diva. Plant early, reap late.",
  },
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id) || null;
}

// Growth stage 0..3 from days grown vs growDays, plus "ready" at the end.
export function growthStage(crop, grown) {
  if (grown >= crop.growDays) return 3;
  const frac = grown / crop.growDays;
  if (frac < 0.34) return 0;
  if (frac < 0.67) return 1;
  return 2;
}

export function isReady(crop, grown) {
  return grown >= crop.growDays;
}

export function growthLabel(crop, grown) {
  if (isReady(crop, grown)) return "Ready to harvest!";
  return `Day ${grown + 1} of ${crop.growDays}`;
}
