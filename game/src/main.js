// SPDX-License-Identifier: MIT
// main.js — Twin Postcards game flow: two panels, seven shifts per postcard,
// a countdown with wrong-guess penalties, hints, streak scoring, keyboard
// ring play, and a six-postcard campaign with star ratings.

import { LEVELS, twinElements } from "./scenes.js";
import { sceneSvg, markerSvg } from "./render.js";
import { sound } from "./audio.js";

const $ = (id) => document.getElementById(id);
const panels = [$("panel-left"), $("panel-right")];
const LEVEL_ICONS = ["⚓", "🌲", "🏮", "❄️", "🌴", "🪸"];

const game = {
  level: 0, found: new Set(), score: 0, levelScore: 0, streak: 0,
  misses: 0, hints: 3, timeLeft: 0, playing: false, paused: false,
  done: new Set(), lastTick: 0, hintAt: null,
  cursor: { panel: 0, x: 240, y: 180, shown: false },
};

function level() { return LEVELS[game.level]; }
function remaining() { return level().shifts.length - game.found.size; }

/* ---------- rendering ---------- */

function overlaySvg(panelIdx) {
  const r = level().radius;
  let marks = "";
  for (const i of game.found) {
    const sh = level().shifts[i];
    marks += markerSvg(sh.x, sh.y, r, sh.justFound === panelIdx || sh.justFound === 2);
  }
  if (game.hintAt) {
    marks += `<circle class="hint-ring" cx="${game.hintAt.x}" cy="${game.hintAt.y}" r="${r + 16}"/>`;
  }
  if (game.cursor.shown && game.cursor.panel === panelIdx && game.playing) {
    marks += `<circle class="cursor-ring" cx="${game.cursor.x}" cy="${game.cursor.y}" r="20"/>
      <circle cx="${game.cursor.x}" cy="${game.cursor.y}" r="2.6" fill="#173f3a"/>`;
  }
  return `<svg viewBox="0 0 480 360" preserveAspectRatio="xMidYMid slice"
    style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none">${marks}</svg>`;
}

function drawPanels() {
  const lv = level();
  panels[0].innerHTML = sceneSvg(lv, lv.els, "l") + overlaySvg(0);
  panels[1].innerHTML = sceneSvg(lv, twinElements(lv), "r") + overlaySvg(1);
}

function drawHud() {
  const lv = level();
  $("level-name").textContent = `${game.level + 1} · ${lv.name}`;
  $("remain-count").textContent = remaining();
  $("total-count").textContent = lv.shifts.length;
  $("found-dots").innerHTML = lv.shifts
    .map((_, i) => `<i class="${game.found.has(i) ? "on" : ""}"></i>`).join("");
  $("score").textContent = game.score;
  $("streak").textContent = game.streak > 1 ? `streak ×${game.streak} 🔥` : "streak ×1";
  $("hints-left").textContent = `(${game.hints})`;
  $("btn-hint").disabled = !game.playing || game.hints <= 0 || remaining() === 0;
  const t = Math.max(0, Math.ceil(game.timeLeft));
  $("clock").textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
  $("clock").classList.toggle("low", game.playing && game.timeLeft <= 20);
  const fill = $("time-fill");
  fill.style.width = `${Math.max(0, (game.timeLeft / lv.time) * 100)}%`;
  fill.classList.toggle("low", game.timeLeft <= 20);
  document.querySelectorAll("#level-strip button").forEach((b, i) => {
    b.classList.toggle("current", i === game.level);
    b.innerHTML = LEVEL_ICONS[i] + (game.done.has(i) ? '<span class="done-star">★</span>' : "");
  });
}

let toastTimer = 0;
function toast(text, ms = 2600) {
  const el = $("toast");
  el.textContent = text;
  el.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add("hidden"), ms);
}

/* ---------- flow ---------- */

function startLevel(idx, keepScore = true) {
  if (!keepScore) game.score = 0;
  else game.score -= game.levelScore;
  game.level = idx;
  game.found = new Set();
  game.levelScore = 0;
  game.streak = 0;
  game.misses = 0;
  game.hints = 3;
  game.timeLeft = level().time;
  game.playing = true;
  game.paused = false;
  game.hintAt = null;
  game.cursor.shown = false;
  $("overlay").classList.add("hidden");
  $("btn-pause").innerHTML = "⏸ Pause <kbd>P</kbd>";
  drawPanels();
  drawHud();
  toast(`Postcard ${idx + 1}: ${level().name} — ${level().place}. Find ${level().shifts.length} shifts!`, 3200);
}

function finishLevel(won) {
  game.playing = false;
  $("toast").classList.add("hidden");
  game.hintAt = null;
  const lv = level();
  if (won) {
    const bonus = Math.ceil(game.timeLeft) * 5;
    game.score += bonus;
    game.levelScore += bonus;
    game.done.add(game.level);
    sound.win();
    const stars = game.misses === 0 && game.hints >= 2 ? 3 : game.misses <= 3 ? 2 : 1;
    $("overlay-kicker").textContent = `Postcard ${game.level + 1} of ${LEVELS.length} complete`;
    $("overlay-title").textContent = game.level === LEVELS.length - 1 && game.done.size === LEVELS.length
      ? "The whole atlas, stamped!" : "Every shift found!";
    $("overlay-text").textContent =
      `${lv.name} solved with ${Math.ceil(game.timeLeft)}s to spare (+${bonus} time bonus), ` +
      `${game.misses} wrong guess${game.misses === 1 ? "" : "es"}. Score ${game.score}.`;
    $("overlay-stars").textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
    $("btn-next").textContent = game.level < LEVELS.length - 1 ? "Next postcard →" : "Back to Harbor Dawn ↺";
  } else {
    sound.lose();
    $("overlay-kicker").textContent = "The postman came too soon";
    $("overlay-title").textContent = "Out of time!";
    $("overlay-text").textContent =
      `${remaining()} shift${remaining() === 1 ? "" : "s"} still hiding on ${lv.name}. ` +
      `The rings stay where you left them — try the postcard again.`;
    $("overlay-stars").textContent = "☆☆☆";
    $("btn-next").textContent = "Try this postcard again";
  }
  drawPanels();
  drawHud();
  $("overlay").classList.remove("hidden");
  $("btn-next").focus();
}

/* ---------- guessing ---------- */

function guess(panelIdx, x, y) {
  if (!game.playing || game.paused) return "idle";
  const lv = level();
  let best = -1, bestDist = Infinity;
  lv.shifts.forEach((sh, i) => {
    if (game.found.has(i)) return;
    const d = Math.hypot(sh.x - x, sh.y - y);
    if (d < bestDist) { bestDist = d; best = i; }
  });
  if (best >= 0 && bestDist <= lv.radius + 8) {
    const sh = lv.shifts[best];
    sh.justFound = 2;
    game.found.add(best);
    game.streak += 1;
    const points = 100 + (game.streak - 1) * 25;
    game.score += points;
    game.levelScore += points;
    game.hintAt = null;
    sound.found(game.streak);
    drawPanels();
    drawHud();
    burst(panelIdx, sh.x, sh.y, points);
    setTimeout(() => { sh.justFound = -1; }, 600);
    if (remaining() === 0) { finishLevel(true); return "won"; }
    toast(`✓ Found — ${sh.label}. ${remaining()} still hiding.`);
    return "found";
  }
  // Wrong guess: five seconds off the clock, streak reset, red X where clicked.
  game.misses += 1;
  game.streak = 0;
  game.timeLeft = Math.max(0, game.timeLeft - 5);
  sound.miss();
  panels[panelIdx].classList.remove("shake");
  void panels[panelIdx].offsetWidth;
  panels[panelIdx].classList.add("shake");
  drawPanels();
  drawHud();
  wrongMark(panelIdx, x, y);
  toast(`✗ Nothing shifted there — 5 seconds gone. ${remaining()} still hiding.`, 2000);
  if (game.timeLeft <= 0) finishLevel(false);
  return "miss";
}

function fxLayer(panelIdx) {
  const svg = document.createElementNS(panels[panelIdx].querySelector("svg").namespaceURI, "svg");
  svg.setAttribute("viewBox", "0 0 480 360");
  svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
  svg.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none";
  panels[panelIdx].appendChild(svg);
  return svg;
}

function burst(panelIdx, x, y, points) {
  const svg = fxLayer(panelIdx);
  let sparks = "";
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    sparks += `<circle class="spark" cx="${x}" cy="${y}" r="${3 + (i % 3)}"
      style="--dx:${Math.cos(a) * 46}px;--dy:${Math.sin(a) * 46}px"/>`;
  }
  svg.innerHTML = sparks + `<text class="float-score" x="${x}" y="${y - level().radius - 8}">+${points}</text>`;
  setTimeout(() => svg.remove(), 1050);
}

function wrongMark(panelIdx, x, y) {
  const svg = fxLayer(panelIdx);
  svg.innerHTML = `<path class="wrong-x" d="M ${x - 13} ${y - 13} L ${x + 13} ${y + 13} M ${x + 13} ${y - 13} L ${x - 13} ${y + 13}"/>`;
  setTimeout(() => svg.remove(), 750);
}

function useHint() {
  if (!game.playing || game.paused || game.hints <= 0 || remaining() === 0) return;
  const open = level().shifts.filter((_, i) => !game.found.has(i));
  const sh = open[Math.floor(Math.random() * open.length)];
  game.hints -= 1;
  game.score = Math.max(0, game.score - 50);
  game.levelScore -= 50;
  game.hintAt = { x: sh.x, y: sh.y };
  sound.hint();
  drawPanels();
  drawHud();
  toast("💡 The dashed ring circles a hiding shift (−50).");
  setTimeout(() => { if (game.hintAt) { game.hintAt = null; drawPanels(); } }, 2600);
}

function togglePause() {
  if (!game.playing) return;
  game.paused = !game.paused;
  $("btn-pause").innerHTML = game.paused ? "▶ Resume <kbd>P</kbd>" : "⏸ Pause <kbd>P</kbd>";
  toast(game.paused ? "Paused — the postcards wait." : "Back to the hunt!");
}

/* ---------- clock ---------- */

setInterval(() => {
  const now = performance.now();
  const dt = Math.min(0.5, (now - (game.lastTick || now)) / 1000);
  game.lastTick = now;
  if (!game.playing || game.paused) return;
  const before = Math.ceil(game.timeLeft);
  game.timeLeft -= dt;
  if (game.timeLeft <= 10 && Math.ceil(game.timeLeft) !== before && game.timeLeft > 0) sound.tick();
  if (game.timeLeft <= 0) { game.timeLeft = 0; drawHud(); finishLevel(false); return; }
  drawHud();
}, 200);

/* ---------- input ---------- */

panels.forEach((panel, idx) => {
  panel.addEventListener("pointerdown", (ev) => {
    const rect = panel.getBoundingClientRect();
    const x = ((ev.clientX - rect.left) / rect.width) * 480;
    const y = ((ev.clientY - rect.top) / rect.height) * 360;
    game.cursor = { panel: idx, x, y, shown: false };
    guess(idx, x, y);
  });
  panel.addEventListener("focus", () => { game.cursor.panel = idx; });
});

document.addEventListener("keydown", (ev) => {
  const key = ev.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) ev.preventDefault();
  if (key.startsWith("arrow")) {
    const step = ev.shiftKey ? 6 : 18;
    game.cursor.shown = true;
    if (key === "arrowleft") game.cursor.x -= step;
    if (key === "arrowright") game.cursor.x += step;
    if (key === "arrowup") game.cursor.y -= step;
    if (key === "arrowdown") game.cursor.y += step;
    game.cursor.x = Math.min(472, Math.max(8, game.cursor.x));
    game.cursor.y = Math.min(352, Math.max(8, game.cursor.y));
    drawPanels();
  } else if (key === "enter" || key === " ") {
    if (document.activeElement?.tagName === "BUTTON") return;
    game.cursor.shown = true;
    guess(game.cursor.panel, game.cursor.x, game.cursor.y);
  } else if (key === "h") useHint();
  else if (key === "p") togglePause();
  else if (key === "r") startLevel(game.level);
  else if (key === "m") toggleSound();
  else if (key >= "1" && key <= String(LEVELS.length)) startLevel(Number(key) - 1);
});

function toggleSound() {
  const muted = sound.toggle();
  $("btn-sound").innerHTML = muted ? "🔇 Muted <kbd>M</kbd>" : "🔊 Sound <kbd>M</kbd>";
}

$("btn-hint").addEventListener("click", useHint);
$("btn-pause").addEventListener("click", togglePause);
$("btn-restart").addEventListener("click", () => startLevel(game.level));
$("btn-sound").addEventListener("click", toggleSound);
$("btn-replay").addEventListener("click", () => startLevel(game.level));
$("btn-next").addEventListener("click", () => {
  if (game.playing) return;
  const won = remaining() === 0;
  startLevel(won ? (game.level + 1) % LEVELS.length : game.level);
});

const strip = $("level-strip");
LEVELS.forEach((lv, i) => {
  const b = document.createElement("button");
  b.title = `Postcard ${i + 1}: ${lv.name} (${i + 1})`;
  b.setAttribute("aria-label", b.title);
  b.addEventListener("click", () => startLevel(i));
  strip.appendChild(b);
});

startLevel(0, false);
panels[0].focus();

// Small test hook: lets automated checks drive real guesses and read state.
window.__twinPostcards = {
  guess, startLevel, useHint,
  state: () => ({
    level: game.level, found: game.found.size, remaining: remaining(),
    score: game.score, misses: game.misses, hints: game.hints,
    playing: game.playing, timeLeft: Math.round(game.timeLeft),
    shifts: level().shifts.map((s) => ({ x: s.x, y: s.y, label: s.label })),
  }),
};
