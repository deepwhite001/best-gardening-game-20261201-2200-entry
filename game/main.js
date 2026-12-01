// main.js — Sunpatch Garden bootstrap: input, HUD, and the game loop.
// One clear job: wire state + rendering + sound together. Rules live in
// state.js, drawing in render.js, crops in crops.js, seasons in seasons.js.
import { CROPS, cropById } from "./crops.js";
import {
  createGarden,
  applyTool,
  buySeed,
  sellHarvest,
  refillCan,
  endDay,
  dayLabel,
  starCrop,
  totalWorth,
  harvestValue,
  GOAL_COINS,
  CAN_CAPACITY,
  applyShotPreset,
} from "./state.js";
import { seasonOf, dayInSeason, DAYS_PER_SEASON } from "./seasons.js";
import { drawGarden, drawCanCursor, bedRect, TILE, GAP } from "./render.js";
import { soundFor, setSoundOn, isSoundOn, startAmbient, blip } from "./audio.js";

const canvas = document.getElementById("garden");
const ctx = canvas.getContext("2d");
const state = createGarden();

let hoverBed = -1;
let cursorCell = 0;
let mouse = null;

const params = new URLSearchParams(window.location.search);
const shot = Number(params.get("shot") || 0);
if (shot >= 1 && shot <= 4) applyShotPreset(state, shot);

function $(id) {
  return document.getElementById(id);
}

function bedAt(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const x = ((clientX - rect.left) / rect.width) * canvas.width;
  const y = ((clientY - rect.top) / rect.height) * canvas.height;
  for (let i = 0; i < 12; i++) {
    const r = bedRect(i);
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return i;
  }
  return -1;
}

function renderSeeds() {
  const list = $("seedList");
  list.innerHTML = "";
  for (const crop of CROPS) {
    const row = document.createElement("div");
    row.className = "seed-row" + (state.selectedCrop === crop.id && state.tool === "seed" ? " selected" : "");
    const swatch = document.createElement("span");
    swatch.className = "swatch";
    swatch.style.background = crop.fruit;
    const name = document.createElement("span");
    name.className = "name";
    name.textContent = crop.name;
    const count = document.createElement("span");
    count.className = "count";
    count.textContent = `×${state.seeds[crop.id] || 0}`;
    const price = document.createElement("span");
    price.className = "price";
    price.textContent = `${crop.seedPrice}c`;
    const buy = document.createElement("button");
    buy.className = "buy";
    buy.textContent = "Buy";
    buy.title = `Buy one ${crop.name} seed for ${crop.seedPrice} coins`;
    buy.addEventListener("click", (e) => {
      e.stopPropagation();
      const ok = buySeed(state, crop.id, 1);
      soundFor(ok ? "coin" : "error");
      refreshHUD();
    });
    row.addEventListener("click", () => {
      state.selectedCrop = crop.id;
      state.tool = "seed";
      state.message = `${crop.name}: ${crop.blurb} Grows in ${crop.growDays} days, sells for ${crop.sellPrice}c.`;
      refreshHUD();
    });
    row.append(swatch, name, count, price, buy);
    list.appendChild(row);
  }
}

function renderHarvest() {
  const list = $("harvestList");
  list.innerHTML = "";
  const entries = Object.entries(state.harvest).filter(([, n]) => n > 0);
  if (entries.length === 0) {
    const empty = document.createElement("div");
    empty.className = "harvest-row";
    empty.textContent = "Basket is empty — harvest a ripe crop!";
    list.appendChild(empty);
    return;
  }
  for (const [id, count] of entries) {
    const crop = cropById(id);
    const row = document.createElement("div");
    row.className = "harvest-row";
    const swatch = document.createElement("span");
    swatch.className = "swatch";
    swatch.style.background = crop.fruit;
    const name = document.createElement("span");
    name.className = "name";
    name.textContent = crop.name;
    const value = document.createElement("span");
    value.className = "count";
    value.textContent = `×${count} · ${crop.sellPrice * count}c`;
    row.append(swatch, name, value);
    list.appendChild(row);
  }
}

function renderCalendar() {
  const cal = $("calendar");
  cal.innerHTML = "";
  const season = seasonOf(state.dayIndex);
  const star = starCrop(state);
  const name = document.createElement("span");
  name.className = "season-name";
  name.textContent = `${season.name} · ⭐ ${star.name.split(" ").pop()}`;
  cal.appendChild(name);
  const today = dayInSeason(state.dayIndex);
  for (let d = 1; d <= DAYS_PER_SEASON; d++) {
    const cell = document.createElement("div");
    cell.className = "day-cell" + (d === today ? " today" : d < today ? " past" : "");
    cell.textContent = d;
    const dot = document.createElement("span");
    dot.className = "dot";
    dot.textContent = d === today ? "●" : "·";
    cell.appendChild(dot);
    cal.appendChild(cell);
  }
}

function refreshHUD() {
  $("coins").textContent = `🪙 ${state.coins} coins`;
  const worth = state.coins;
  $("goal").textContent =
    worth >= GOAL_COINS
      ? `🎉 Goal reached! ${worth} coins — master gardener!`
      : `Goal: ${worth}/300c`;
  $("weather").textContent = `${state.weather.icon} ${state.weather.name}`;
  $("canGauge").textContent = `💧 Can: ${state.canWater}/${CAN_CAPACITY}`;
  $("message").textContent = state.message;
  for (const btn of document.querySelectorAll(".tool-btn")) {
    btn.classList.toggle("active", btn.dataset.tool === state.tool);
  }
  $("soundBtn").textContent = isSoundOn() ? "🔊 Sound: on" : "🔇 Sound: off";
  renderSeeds();
  renderHarvest();
  renderCalendar();
}

function setTool(tool) {
  state.tool = tool;
  state.message =
    tool === "seed"
      ? `Planting ${cropById(state.selectedCrop).name} — click an empty bed.`
      : tool === "water"
        ? "Watering can in hand — click a bed to water it."
        : "Harvest hands ready — click a glowing ripe crop.";
  refreshHUD();
}

canvas.addEventListener("mousemove", (e) => {
  const rect = canvas.getBoundingClientRect();
  mouse = {
    x: ((e.clientX - rect.left) / rect.width) * canvas.width,
    y: ((e.clientY - rect.top) / rect.height) * canvas.height,
  };
  hoverBed = bedAt(e.clientX, e.clientY);
});

canvas.addEventListener("mouseleave", () => {
  mouse = null;
  hoverBed = -1;
});

canvas.addEventListener("click", (e) => {
  startAmbient();
  const bed = bedAt(e.clientX, e.clientY);
  if (bed < 0) return;
  const before = JSON.stringify(state.beds[bed]);
  const ok = applyTool(state, bed);
  if (ok) {
    soundFor(state.tool === "seed" ? "plant" : state.tool === "water" ? "water" : "harvest");
    if (state.tool === "harvest") setTimeout(() => soundFor("coin"), 150);
  } else if (JSON.stringify(state.beds[bed]) === before) {
    soundFor("error");
  }
  refreshHUD();
});

document.querySelectorAll(".tool-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    startAmbient();
    setTool(btn.dataset.tool);
  });
});

$("wellBtn").addEventListener("click", () => {
  const ok = refillCan(state);
  soundFor(ok ? "water" : "error");
  refreshHUD();
});

$("endDayBtn").addEventListener("click", () => {
  endDay(state);
  blip(440, 0.15, "triangle");
  setTimeout(() => blip(330, 0.2, "triangle"), 120);
  refreshHUD();
});

$("sellBtn").addEventListener("click", () => {
  const ok = sellHarvest(state);
  soundFor(ok ? "coin" : "error");
  refreshHUD();
});

$("soundBtn").addEventListener("click", () => {
  setSoundOn(!isSoundOn());
  refreshHUD();
});

window.addEventListener("keydown", (e) => {
  if (e.key === "1") setTool("seed");
  else if (e.key === "2") setTool("water");
  else if (e.key === "3") setTool("harvest");
  else if (e.key === "n" || e.key === "N") {
    endDay(state);
    refreshHUD();
  } else if (e.key === "r" || e.key === "R") {
    refillCan(state);
    refreshHUD();
  } else if (e.key.startsWith("Arrow")) {
    e.preventDefault();
    const col = cursorCell % 4;
    const row = Math.floor(cursorCell / 4);
    if (e.key === "ArrowLeft") cursorCell = row * 4 + Math.max(0, col - 1);
    if (e.key === "ArrowRight") cursorCell = row * 4 + Math.min(3, col + 1);
    if (e.key === "ArrowUp") cursorCell = Math.max(0, row - 1) * 4 + col;
    if (e.key === "ArrowDown") cursorCell = Math.min(2, row + 1) * 4 + col;
  } else if (e.key === " " || e.key === "Enter") {
    e.preventDefault();
    const ok = applyTool(state, cursorCell);
    soundFor(ok ? (state.tool === "seed" ? "plant" : state.tool === "water" ? "water" : "harvest") : "error");
    refreshHUD();
  }
});

function frame() {
  drawGarden(ctx, state, hoverBed, cursorCell);
  if (mouse && state.tool === "water") {
    drawCanCursor(ctx, mouse.x, mouse.y, state.canWater);
  }
  requestAnimationFrame(frame);
}

refreshHUD();
requestAnimationFrame(frame);
