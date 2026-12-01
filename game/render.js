// render.js — everything the garden looks like: beds, plants, the can, the well.
// One clear job: drawing on a canvas. No game rules, no DOM, no sound here.
import { cropById, growthStage, isReady } from "./crops.js";
import { BED_COLS, BED_ROWS } from "./state.js";

export const TILE = 150;
export const GAP = 12;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function bedRect(index) {
  const col = index % BED_COLS;
  const row = Math.floor(index / BED_COLS);
  return {
    x: GAP + col * (TILE + GAP),
    y: GAP + row * (TILE + GAP),
    w: TILE,
    h: TILE,
  };
}

function drawSprout(ctx, cx, cy, s, leaf) {
  ctx.strokeStyle = "#2e7d32";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.quadraticCurveTo(cx - 3, cy - 10 * s, cx - 8 * s, cy - 14 * s);
  ctx.moveTo(cx, cy);
  ctx.quadraticCurveTo(cx + 3, cy - 10 * s, cx + 8 * s, cy - 14 * s);
  ctx.stroke();
  ctx.fillStyle = leaf;
  ctx.beginPath();
  ctx.ellipse(cx - 9 * s, cy - 15 * s, 7 * s, 4 * s, -0.6, 0, Math.PI * 2);
  ctx.ellipse(cx + 9 * s, cy - 15 * s, 7 * s, 4 * s, 0.6, 0, Math.PI * 2);
  ctx.fill();
}

function drawBush(ctx, cx, cy, s, leaf, fruit, stage) {
  ctx.fillStyle = leaf;
  for (const [dx, dy, r] of [[-14, -8, 12], [0, -16, 14], [14, -8, 12], [-7, -18, 11], [8, -18, 11]]) {
    ctx.beginPath();
    ctx.arc(cx + dx * s, cy + dy * s, r * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = "#5d4037";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx, cy - 10 * s);
  ctx.stroke();
  if (stage >= 2) {
    ctx.fillStyle = fruit;
    const spots = stage >= 3 ? [[-12, -10], [6, -18], [12, -6]] : [[0, -16]];
    for (const [dx, dy] of spots) {
      ctx.beginPath();
      ctx.arc(cx + dx * s, cy + dy * s, 6 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.beginPath();
      ctx.arc(cx + (dx - 2) * s, cy + (dy - 2) * s, 2 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = fruit;
    }
  }
}

function drawSunflower(ctx, cx, cy, s, stage) {
  const h = stage === 0 ? 18 : stage === 1 ? 34 : stage === 2 ? 52 : 66;
  ctx.strokeStyle = "#33691e";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx, cy - h * s);
  ctx.stroke();
  ctx.fillStyle = "#558b2f";
  ctx.beginPath();
  ctx.ellipse(cx - 10 * s, cy - h * 0.45 * s, 9 * s, 4 * s, -0.5, 0, Math.PI * 2);
  ctx.fill();
  const top = cy - h * s;
  if (stage === 0) {
    drawSprout(ctx, cx, cy, s, "#7cb342");
    return;
  }
  ctx.fillStyle = "#ffd60a";
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(cx + Math.cos(a) * 15 * s, top + Math.sin(a) * 15 * s, 7 * s, 4 * s, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#6d4c41";
  ctx.beginPath();
  ctx.arc(cx, top, 11 * s, 0, Math.PI * 2);
  ctx.fill();
}

function drawPlant(ctx, crop, grown, cx, cy, s) {
  const stage = growthStage(crop, grown);
  const ready = isReady(crop, grown);
  if (crop.id === "sunflower") {
    drawSunflower(ctx, cx, cy, s, stage);
  } else if (stage === 0) {
    drawSprout(ctx, cx, cy, s, crop.leaf);
  } else {
    drawBush(ctx, cx, cy, s, crop.leaf, crop.fruit, stage);
    if (crop.id === "carrot" && stage >= 2) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.moveTo(cx - 5 * s, cy - 2);
      ctx.lineTo(cx + 5 * s, cy - 2);
      ctx.lineTo(cx, cy + 12 * s);
      ctx.closePath();
      ctx.fill();
    }
    if (crop.id === "pumpkin" && stage >= 2) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(cx, cy - 8 * s, 16 * s, 11 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#7a4a00";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 18 * s);
      ctx.quadraticCurveTo(cx + 4 * s, cy - 26 * s, cx + 8 * s, cy - 24 * s);
      ctx.stroke();
    }
  }
  if (ready) {
    ctx.save();
    ctx.globalAlpha = 0.55 + 0.25 * Math.sin(Date.now() / 280);
    ctx.strokeStyle = "#ffd60a";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy - 18 * s, 30 * s, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function drawMoistureBar(ctx, x, y, w, moisture) {
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  roundRect(ctx, x, y, w, 8, 4);
  ctx.fill();
  ctx.fillStyle = moisture >= 60 ? "#29b6f6" : moisture >= 30 ? "#ffb300" : "#e53935";
  roundRect(ctx, x, y, Math.max(4, (w * moisture) / 100), 8, 4);
  ctx.fill();
}

export function drawGarden(ctx, state, hover, cursorCell) {
  const W = GAP + BED_COLS * (TILE + GAP);
  const H = GAP + BED_ROWS * (TILE + GAP);
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = "#8bc34a";
  roundRect(ctx, 0, 0, W, H, 18);
  ctx.fill();
  // Grass tufts for texture.
  ctx.strokeStyle = "rgba(46,125,50,0.5)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const x = ((i * 97) % (W - 20)) + 10;
    const y = ((i * 61) % (H - 20)) + 10;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 3, y - 7);
    ctx.moveTo(x + 4, y);
    ctx.lineTo(x + 7, y - 7);
    ctx.stroke();
  }
  for (let i = 0; i < state.beds.length; i++) {
    const bed = state.beds[i];
    const r = bedRect(i);
    ctx.fillStyle = bed.moisture >= 60 ? "#6d4c41" : "#8d6e63";
    roundRect(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.18)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(r.x + 10, r.y + r.h / 3);
    ctx.lineTo(r.x + r.w - 10, r.y + r.h / 3);
    ctx.moveTo(r.x + 10, r.y + (2 * r.h) / 3);
    ctx.lineTo(r.x + r.w - 10, r.y + (2 * r.h) / 3);
    ctx.stroke();
    if (bed.cropId) {
      const crop = cropById(bed.cropId);
      drawPlant(ctx, crop, bed.grown, r.x + r.w / 2, r.y + r.h - 34, 1.15);
      ctx.fillStyle = "#fffde7";
      ctx.font = "bold 13px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(crop.name, r.x + r.w / 2, r.y + r.h - 8);
    } else {
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.font = "13px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("empty bed", r.x + r.w / 2, r.y + r.h / 2);
    }
    drawMoistureBar(ctx, r.x + 12, r.y + 8, r.w - 24, bed.moisture);
    if (cursorCell === i || hover === i) {
      ctx.strokeStyle = state.tool === "water" ? "#29b6f6" : state.tool === "harvest" ? "#ffd60a" : "#ffffff";
      ctx.lineWidth = 3;
      roundRect(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 10);
      ctx.stroke();
    }
  }
}

// The watering can in hand: drawn at the mouse position over the garden.
export function drawCanCursor(ctx, x, y, water) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "#78909c";
  roundRect(ctx, -6, -14, 26, 18, 5);
  ctx.fill();
  ctx.fillStyle = "#546e7a";
  ctx.beginPath();
  ctx.moveTo(20, -10);
  ctx.lineTo(34, -16);
  ctx.lineTo(34, -4);
  ctx.lineTo(20, -2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#455a64";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-8, -5, 9, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = "#29b6f6";
  ctx.font = "bold 11px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(`${water}/${6}`, 2, 18);
  if (water > 0) {
    ctx.fillStyle = "rgba(41,182,246,0.85)";
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(36 + i * 3, -14 + i * 8, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// The stone well the can refills from.
export function drawWell(ctx, x, y) {
  ctx.fillStyle = "#90a4ae";
  roundRect(ctx, x, y, 64, 46, 8);
  ctx.fill();
  ctx.fillStyle = "#37474f";
  roundRect(ctx, x + 6, y + 6, 52, 16, 6);
  ctx.fill();
  ctx.fillStyle = "#4fc3f7";
  roundRect(ctx, x + 9, y + 9, 46, 10, 5);
  ctx.fill();
  ctx.fillStyle = "#eceff1";
  ctx.font = "bold 11px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("WELL · refill", x + 32, y + 40);
}
