const DRINK_ICON_SRC = "assets/glass.png";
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

// Your players
let players = [
  { id: 1,  name: "Francisco",  face: "assets/faces/francisco.png",  level: 0, drinks: 0 },
  { id: 2,  name: "Margarida",  face: "assets/faces/margarida.png",  level: 0, drinks: 0 },
  { id: 3,  name: "Simone",     face: "assets/faces/simone.png",     level: 0, drinks: 0 },
  { id: 4,  name: "Bianca",     face: "assets/faces/bianca.png",     level: 0, drinks: 0 },
  { id: 5,  name: "Karina",     face: "assets/faces/karina.png",     level: 0, drinks: 0 },
  { id: 6,  name: "Benoit",     face: "assets/faces/benoit.png",     level: 0, drinks: 0 },
  { id: 7,  name: "Dave",       face: "assets/faces/dave.png",       level: 0, drinks: 0 },
  { id: 8,  name: "Stewart",    face: "assets/faces/stewart.png",    level: 0, drinks: 0 },
  { id: 9,  name: "Sankeerth",  face: "assets/faces/sankeerth.png",  level: 0, drinks: 0 },
  { id: 10, name: "Janice",     face: "assets/faces/janice.png",     level: 0, drinks: 0 },
  { id: 11, name: "Javier",     face: "assets/faces/javier.png",     level: 0, drinks: 0 },
];

function $(id) {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing element #${id} in index.html`);
  return el;
}

function clamp(n, a, b) {
  return Math.max(a, Math.min(b, n));
}

function tierForLevel(level) {
  if (level <= 0) return "start";
  return TIERS[clamp(level, 1, MAX_LEVEL) - 1];
}

function tierClass(tier) {
  if (tier === "really high") return "really";
  return tier; // medium/high/hottest/start
}

// Match the ruler: ruler spans from 5% to 95% of stage height.
// Each level occupies 1/10 of that span, and the dashed line is centered in each band.
// Level 10 is near the top, Level 1 near the bottom.
function levelToRulerY(level) {
  const L = clamp(level, 1, MAX_LEVEL);
  // y% = 5% + ((idx + 0.5)/10)*90%, where idx = 10 - L
  // simplifies to: y% = 99.5 - 9*L
  return 99.5 - 9 * L;
}

function levelToPos(level) {
  if (level <= 0) {
    // start area slightly below level 1 line
    return { x: 10, y: 95, tier: "start" };
  }
  const i = clamp(level, 1, MAX_LEVEL) - 1;
  // x follows the wing path; y is locked to the ruler so faces align with 1..10 marks
  return { x: ANCHORS[i].x, y: levelToRulerY(level), tier: TIERS[i] };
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
      drinks: Math.max(0, byId.get(p.id)?.drinks ?? p.drinks ?? 0),
    }));
  } catch (e) {
    console.warn("Failed to load saved state:", e);
  }
}

/* =======================
   Level ruler creation
   ======================= */

function renderLevelRuler() {
  const ruler = $("level-ruler");
  ruler.innerHTML = "";

  // Create 10 ticks, 10 at top down to 1 at bottom
  for (let lvl = 10; lvl >= 1; lvl--) {
    const tick = document.createElement("div");
    tick.className = "level-tick";

    const num = document.createElement("div");
    num.className = "level-num";
    num.textContent = String(lvl);

    tick.appendChild(num);
    ruler.appendChild(tick);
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

    wrap.appendChild(img);
    avatars.appendChild(wrap);
  });
}

function renderRanking() {
  const ranking = $("ranking");
  const sorted = [...players].sort((a, b) => b.level - a.level);

  ranking.innerHTML = sorted.map((p, i) => {
    const tier = tierForLevel(p.level);
    const cls = tierClass(tier);
    const levelLabel = p.level; // show the wing number next to tier

    const glasses = Array.from({ length: p.drinks }, () => {
      return `<img class="drink-icon" src="${DRINK_ICON_SRC}" alt="drink">`;
    }).join("");

    return `
      <div class="rank-row ${cls}">
        <div class="rank-num">${i + 1}.</div>
        <div class="rank-name">${p.name}</div>
        <div class="rank-drinks">${glasses}</div>
        <div class="tier-pill ${cls}">${tier} ${levelLabel}</div>
      </div>
    `;
  }).join("");
}

function renderControls() {
  const controls = $("controls");
  controls.innerHTML = "";

  players.forEach(p => {
    const card = document.createElement("div");
    card.className = "control-card";

     const name = document.createElement("div");
    name.className = "control-name";
    name.textContent = p.name;

    const btnRow = document.createElement("div");
    btnRow.className = "control-buttons";

    const plus = document.createElement("button");
    plus.className = "btn-small";
    plus.textContent = "+";
    plus.title = "+ wing";
    plus.onclick = () => {
      p.level = clamp(p.level + 1, 0, MAX_LEVEL);
      save();
      rerender();
    };

    const minus = document.createElement("button");
    minus.className = "btn-small";
    minus.textContent = "-";
    minus.title = "- wing";
    minus.onclick = () => {
      p.level = clamp(p.level - 1, 0, MAX_LEVEL);
      save();
      rerender();
    };

    const drink = document.createElement("button");
    drink.className = "drink-btn btn-small";
    drink.title = "add drink";
    const drinkImg = document.createElement("img");
    drinkImg.src = DRINK_ICON_SRC;
    drinkImg.alt = "drink";
    drinkImg.className = "drink-btn-icon";
    drink.appendChild(drinkImg);
    drink.onclick = () => {
      p.drinks = (p.drinks ?? 0) + 1;
      save();
      rerender();
    };

    btnRow.append(plus, minus, drink);
    card.append(name, btnRow);
    controls.appendChild(card);
  });
}

function rerender() {
  renderLevelRuler();
  renderAvatars();
  renderRanking();
  renderControls();
}

/* =======================
   Init
   ======================= */

window.addEventListener("DOMContentLoaded", () => {
  load();
  rerender();

  $("reset").onclick = () => {
    players.forEach(p => {
        p.level = 0;
        p.drinks = 0;
    });
    save();
    rerender();
  };
});