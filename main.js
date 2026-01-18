const MAX_LEVEL = 10;

// 2 medium, 2 high, 3 really high, 3 hottest
const TIERS = [
  "medium", "medium",
  "high", "high",
  "really high", "really high", "really high",
  "hottest", "hottest", "hottest"
];

// Tune these to match your wing.png (percent positions within stage)
const ANCHORS = [
  { x: 18, y: 78 }, // 1
  { x: 24, y: 72 }, // 2
  { x: 31, y: 65 }, // 3
  { x: 38, y: 58 }, // 4
  { x: 45, y: 51 }, // 5
  { x: 52, y: 44 }, // 6
  { x: 59, y: 37 }, // 7
  { x: 66, y: 30 }, // 8
  { x: 73, y: 23 }, // 9
  { x: 80, y: 16 }, // 10
];

// Your players (edit to match your folder)
let players = [
  { id: 1,  name: "Francisco",  face: "assets/faces/francisco.png",  level: 0 },
  { id: 2,  name: "Margarida",  face: "assets/faces/margarida.png",  level: 0 },
  { id: 3,  name: "Simone",     face: "assets/faces/simone.png",     level: 0 },
  { id: 4,  name: "Bianca",     face: "assets/faces/bianca.png",     level: 0 },
  { id: 5,  name: "Karina",     face: "assets/faces/karina.png",     level: 0 },
  { id: 6,  name: "Benoit",     face: "assets/faces/benoit.png",     level: 0 },
  { id: 7,  name: "Dave",       face: "assets/faces/dave.png",       level: 0 },
  { id: 8,  name: "Stewart",    face: "assets/faces/stewarth.png",   level: 0 },
  { id: 9,  name: "Sankeerth",  face: "assets/faces/sankeerth.png",  level: 0 },
  { id: 10, name: "Janice",     face: "assets/faces/janice.png",     level: 0 },
  { id: 11, name: "Javier",     face: "assets/faces/javier.png",     level: 0 },
];

function $(id) {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing element #${id} in index.html`);
  return el;
}

function clamp(n, a, b) {
  return Math.max(a, Math.min(b, n));
}

function initials(name) {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? "?";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

function tierForLevel(level) {
  if (level <= 0) return "start";
  return TIERS[clamp(level, 1, MAX_LEVEL) - 1];
}

function tierClass(tier) {
  // convert "really high" to class "really"
  if (tier === "really high") return "really";
  return tier; // medium/high/hottest/start
}

function levelToPos(level) {
  if (level <= 0) {
    return { x: 10, y: 86, tier: "start" };
  }
  const i = clamp(level, 1, MAX_LEVEL) - 1;
  return { x: ANCHORS[i].x, y: ANCHORS[i].y, tier: TIERS[i] };
}

/* =======================
   Persistence
   ======================= */

function save() {
  localStorage.setItem("wing-ladder-state", JSON.stringify(players));
}

function load() {
  const raw = localStorage.getItem("wing-ladder-state");
  if (!raw) return;
  try {
    const loaded = JSON.parse(raw);
    const byId = new Map(loaded.map(p => [p.id, p]));
    players = players.map(p => ({
      ...p,
      level: clamp(byId.get(p.id)?.level ?? p.level, 0, MAX_LEVEL),
    }));
  } catch (e) {
    console.warn("Failed to load saved state:", e);
  }
}

/* =======================
   Rendering
   ======================= */

function renderAvatars() {
  const avatars = $("avatars");
  avatars.innerHTML = "";

  players.forEach((p, idx) => {
    const { x, y, tier } = levelToPos(p.level);

    const wrap = document.createElement("div");
    wrap.className = "avatar";
    wrap.style.left = `${x}%`;
    wrap.style.top = `${y}%`;

    // Spread people slightly so ties don't overlap perfectly
    const spread = (idx - (players.length - 1) / 2) * 10;
    wrap.style.marginLeft = `${spread}px`;

    wrap.title = `${p.name} • level ${p.level} • ${tier}`;

    const img = document.createElement("img");
    img.src = p.face;
    img.alt = p.name;

    const fallback = document.createElement("div");
    fallback.className = "initials";
    fallback.textContent = initials(p.name);

    img.onerror = () => {
      img.remove();
      wrap.appendChild(fallback);
    };

    wrap.appendChild(img);
    avatars.appendChild(wrap);
  });
}

function renderRanking() {
  const ranking = $("ranking");
  const sorted = [...players].sort((a, b) => b.level - a.level);

  ranking.innerHTML = sorted.map((p, i) => {
    const tier = tierForLevel(p.level); // medium/high/really high/hottest/start
    const cls = tierClass(tier);        // medium/high/really/hottest/start

    return `
      <div class="rank-row ${cls}">
        <div class="rank-num">${i + 1}.</div>
        <div class="rank-name">${p.name}</div>
        <div class="tier-pill ${cls}">${tier}</div>
      </div>
    `;
  }).join("");
}

function renderControls() {
  const controls = $("controls");
  controls.innerHTML = "";

  players.forEach(p => {
    const row = document.createElement("div");
    row.className = "row";

    const label = document.createElement("div");
    label.className = "player-name";
    label.innerHTML = `<strong>${p.name}</strong><div class="small">level ${p.level}</div>`;

    const plus = document.createElement("button");
    plus.textContent = "+ wing";
    plus.onclick = () => {
      p.level = clamp(p.level + 1, 0, MAX_LEVEL);
      save();
      rerender();
    };

    const minus = document.createElement("button");
    minus.textContent = "- wing";
    minus.onclick = () => {
      p.level = clamp(p.level - 1, 0, MAX_LEVEL);
      save();
      rerender();
    };

    row.appendChild(label);
    row.appendChild(plus);
    row.appendChild(minus);
    controls.appendChild(row);
  });
}

function rerender() {
  renderAvatars();
  renderRanking();
  renderControls();
}

/* =======================
   Init
   ======================= */

window.addEventListener("DOMContentLoaded", () => {
  console.log("Wing Ladder: main.js loaded");
  load();
  rerender();

  $("reset").onclick = () => {
    players.forEach(p => p.level = 0);
    save();
    rerender();
  };
});