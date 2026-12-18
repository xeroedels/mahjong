const tiles = [];
let selected = null;

const history = [];
let hintPair = null;
let helpOpener = null;
let sparkPair = null;

const board = document.getElementById("board");
const boardViewport = document.getElementById("boardViewport");
let U = 30;
let portrait = false;
let layoutPortrait = false;

let elapsed = 0;
let lastTick = Date.now();
let moves = 0;
let gameStarted = false;
let layoutResetNotice = false;

function isRackTile(tile) {
  return tile.slot != null;
}

function rackTiles() {
  return tiles.filter((t) => !t.removed && isRackTile(t));
}

function rackSnapshot() {
  return rackTiles().map((t) => ({ id: t.id, slot: t.slot }));
}

function restoreRack(snapshot) {
  tiles.forEach((t) => {
    if (!t.removed) t.slot = null;
  });
  snapshot.forEach(({ id, slot }) => {
    const tile = tiles.find((t) => t.id === id);
    if (tile && !tile.removed) tile.slot = slot;
  });
}

function compactRack() {
  rackTiles()
    .sort((a, b) => a.slot - b.slot)
    .forEach((t, i) => {
      t.slot = i;
    });
}

function firstOpenRackSlot() {
  const occupied = new Set(rackTiles().map((t) => t.slot));
  for (let slot = 0; slot < 4; slot++) {
    if (!occupied.has(slot)) return slot;
  }
  return -1;
}

function isCovered(tile) {
  return tiles.some(
    (t) =>
      !t.removed &&
      !isRackTile(t) &&
      t.z === tile.z + 1 &&
      Math.abs(t.x - tile.x) < 2 &&
      Math.abs(t.y - tile.y) < 2
  );
}

function isSideBlocked(tile, dx) {
  return tiles.some(
    (t) =>
      !t.removed &&
      !isRackTile(t) &&
      t.z === tile.z &&
      t.x === tile.x + dx &&
      Math.abs(t.y - tile.y) < 2
  );
}

function isFree(tile) {
  if (tile.removed || isRackTile(tile) || isCovered(tile)) return false;
  return !isSideBlocked(tile, -2) || !isSideBlocked(tile, 2);
}

function buildLayout() {
  if (layoutPortrait) return buildPortraitLayout();
  const pos = [];
  const rows = [
    [0, 1, 12],
    [1, 3, 10],
    [2, 2, 11],
    [3, 1, 12],
    [4, 1, 12],
    [5, 2, 11],
    [6, 3, 10],
    [7, 1, 12]
  ];
  rows.forEach(([row, from, to]) => {
    for (let c = from; c <= to; c++) pos.push({ x: c * 2, y: row * 2, z: 0 });
  });
  for (let r = 1; r <= 6; r++)
    for (let c = 4; c <= 9; c++) pos.push({ x: c * 2, y: r * 2, z: 1 });
  for (let r = 2; r <= 5; r++)
    for (let c = 5; c <= 8; c++) pos.push({ x: c * 2, y: r * 2, z: 2 });
  if (theme.count === 144) {
    pos.push({ x: 0, y: 7, z: 0 });
    pos.push({ x: 26, y: 7, z: 0 });
    pos.push({ x: 28, y: 7, z: 0 });
    for (let r = 3; r <= 4; r++)
      for (let c = 6; c <= 7; c++) pos.push({ x: c * 2, y: r * 2, z: 3 });
    pos.push({ x: 13, y: 7, z: 4 });
    return pos;
  }
  return pos.map((p) => ({ x: p.x - 2, y: p.y, z: p.z }));
}

function buildPortraitLayout() {
  const pos = [];
  for (let c = 0; c < 6; c++)
    for (let r = 0; r < 9; r++) {
      const corner = (c === 0 || c === 5) && (r === 0 || r === 8);
      if (!corner) pos.push({ x: c * 2, y: r * 2, z: 0 });
    }
  for (let c = 1; c < 5; c++)
    for (let r = 2; r < 8; r++) pos.push({ x: c * 2, y: r * 2, z: 1 });
  for (let c = 2; c < 4; c++)
    for (let r = 3; r < 6; r++) pos.push({ x: c * 2, y: r * 2, z: 2 });
  return pos;
}

const themes = {
  riichi: {
    folder: "tiles/",
    ext: ".svg",
    full: false,
    count: 144,
    names: [
      "Man1",
      "Man2",
      "Man3",
      "Man4",
      "Man5",
      "Man6",
      "Man7",
      "Man8",
      "Man9",
      "Pin1",
      "Pin2",
      "Pin3",
      "Pin4",
      "Pin5",
      "Pin6",
      "Pin7",
      "Pin8",
      "Pin9",
      "Sou1",
      "Sou2",
      "Sou3",
      "Sou4",
      "Sou5",
      "Sou6",
      "Sou7",
      "Sou8",
      "Sou9",
      "Ton",
      "Nan",
      "Shaa",
      "Pei",
      "Haku",
      "Hatsu",
      "Chun"
    ],
    flowers: ["Plum", "Orchid", "Chrysanthemum", "Bamboo"],
    seasons: ["Spring", "Summer", "Autumn", "Winter"]
  },
  inferno: {
    folder: "tiles2/",
    ext: ".png",
    full: true,
    count: 144,
    names: [
      "bamboo1",
      "bamboo2",
      "bamboo3",
      "bamboo4",
      "bamboo5",
      "bamboo6",
      "bamboo7",
      "bamboo8",
      "bamboo9",
      "circle1",
      "circle2",
      "circle3",
      "circle4",
      "circle5",
      "circle6",
      "circle7",
      "circle8",
      "circle9",
      "pinyin1",
      "pinyin2",
      "pinyin3",
      "pinyin4",
      "pinyin5",
      "pinyin6",
      "pinyin7",
      "pinyin8",
      "pinyin9",
      "pinyin10",
      "pinyin11",
      "pinyin12",
      "pinyin13",
      "pinyin14",
      "pinyin15",
      "haku"
    ],
    flowers: ["chrysanthemum", "lotus", "orchid", "peony"],
    seasons: ["spring", "summer", "fall", "winter"]
  }
};

let theme = themes.riichi;

function makePairs() {
  const pairs = [];
  theme.names.forEach((name) => {
    const file = theme.folder + name + theme.ext;
    for (let i = 0; i < 2; i++) pairs.push({ a: file, b: file, group: name });
  });
  const addMixed = (list, group) => {
    const files = list.map((n) => theme.folder + n + theme.ext);
    for (let i = 0; i + 1 < files.length; i += 2)
      pairs.push({ a: files[i], b: files[i + 1], group: group });
  };
  addMixed(theme.flowers, "flower");
  addMixed(theme.seasons, "season");
  return pairs;
}

function pickPairs(count) {
  const all = makePairs();
  const byGroup = {};
  all.forEach((p) => {
    (byGroup[p.group] = byGroup[p.group] || []).push(p);
  });
  const groups = shuffle(Object.keys(byGroup));
  const chosen = [];
  for (const g of groups) {
    if (chosen.length >= count) break;
    chosen.push(...byGroup[g]);
  }
  return shuffle(chosen).slice(0, count);
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function assignTypes() {
  const pairs = pickPairs(tiles.length / 2);
  let left = tiles.length;
  let p = 0;
  while (left > 0) {
    const free = tiles.filter((t) => !t.removed && isFree(t));
    if (free.length < 2) return false;
    const a = free.splice(Math.floor(Math.random() * free.length), 1)[0];
    const b = free.splice(Math.floor(Math.random() * free.length), 1)[0];
    a.type = pairs[p].a;
    a.group = pairs[p].group;
    b.type = pairs[p].b;
    b.group = pairs[p].group;
    a.removed = true;
    b.removed = true;
    p++;
    left -= 2;
  }
  return true;
}

function formatTime(ms) {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  return String(m).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
}

function updateHud() {
  const hud = document.getElementById("hud");
  if (hud)
    hud.textContent =
      formatTime(elapsed) + " · " + moves + (moves === 1 ? " move" : " moves");
}

function isPlaying() {
  if (document.hidden || !tiles.length) return false;
  if (tiles.every((t) => t.removed)) return false;
  return ["start", "menu", "win", "stuck"].every((id) => {
    const el = document.getElementById(id);
    return !el || el.hidden;
  });
}

setInterval(() => {
  const now = Date.now();
  if (isPlaying()) elapsed += now - lastTick;
  lastTick = now;
  updateHud();
  if (isPlaying() && elapsed % 5000 < 200) saveProgress();
}, 200);

function bestKey() {
  return "mahjongBest" + (layoutPortrait ? "Portrait" : "Landscape");
}

function readBest() {
  try {
    return Number(localStorage.getItem(bestKey())) || 0;
  } catch (e) {
    return 0;
  }
}

function saveBest(ms) {
  try {
    localStorage.setItem(bestKey(), String(ms));
  } catch (e) {}
}

const progressKey = "mahjongProgress";

function saveProgress() {
  if (!tiles.length || sparkPair || tiles.every((t) => t.removed)) return;
  gameStarted = true;
  try {
    localStorage.setItem(
      progressKey,
      JSON.stringify({
        started: gameStarted,
        layoutPortrait,
        theme: theme === themes.riichi ? "riichi" : "inferno",
        elapsed,
        moves,
        tiles: tiles.map((t) => ({
          id: t.id,
          x: t.x,
          y: t.y,
          z: t.z,
          type: t.type,
          group: t.group,
          removed: t.removed,
          slot: t.slot
        })),
        history: history.map((action) => {
          if (Array.isArray(action))
            return { type: "match", ids: action.map((t) => t.id) };
          return {
            type: action.type,
            tileId: action.tile.id,
            matchedTileId: action.matchedTile ? action.matchedTile.id : null,
            slot: action.slot,
            trayBefore: action.trayBefore
          };
        })
      })
    );
  } catch (e) {}
}

function clearProgress() {
  try {
    localStorage.removeItem(progressKey);
  } catch (e) {}
  gameStarted = false;
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(progressKey);
    if (!raw) return false;
    const state = JSON.parse(raw);
    if (!Array.isArray(state.tiles) || state.tiles.length === 0) return false;
    const hasActivity =
      Number(state.moves) > 0 ||
      Number(state.elapsed) > 0 ||
      state.tiles.some((t) => t.removed || t.slot != null) ||
      (Array.isArray(state.history) && state.history.length > 0);
    if (state.started !== true && !hasActivity) {
      clearProgress();
      return false;
    }
    if (state.tiles.every((t) => t.removed)) {
      clearProgress();
      return false;
    }

    const savedPortrait =
      typeof state.layoutPortrait === "boolean"
        ? state.layoutPortrait
        : state.tiles.length === buildPortraitLayout().length;
    if (portrait !== savedPortrait) {
      theme = themes.riichi;
      clearProgress();
      layoutResetNotice = true;
      newGame();
      return true;
    }

    gameStarted = true;
    theme = themes.riichi;
    layoutPortrait = savedPortrait;
    tiles.length = 0;
    state.tiles.forEach((t) => {
      tiles.push({
        id: t.id,
        x: t.x,
        y: t.y,
        z: t.z,
        type: t.type,
        group: t.group,
        removed: Boolean(t.removed),
        slot:
          Number.isInteger(t.slot) && t.slot >= 0 && t.slot < 4 ? t.slot : null
      });
    });
    elapsed = Number(state.elapsed) || 0;
    moves = Number(state.moves) || 0;
    history.length = 0;
    if (Array.isArray(state.history)) {
      state.history.forEach((action) => {
        if (Array.isArray(action) && action.length === 2) {
          const a = tiles.find((t) => t.id === action[0]);
          const b = tiles.find((t) => t.id === action[1]);
          if (a && b) history.push([a, b]);
          return;
        }
        if (!action || typeof action !== "object") return;
        if (action.type === "match" && Array.isArray(action.ids)) {
          const a = tiles.find((t) => t.id === action.ids[0]);
          const b = tiles.find((t) => t.id === action.ids[1]);
          if (a && b) history.push([a, b]);
          return;
        }
        if (action.type === "add") {
          const tile = tiles.find((t) => t.id === action.tileId);
          const matchedTile =
            action.matchedTileId == null
              ? null
              : tiles.find((t) => t.id === action.matchedTileId);
          const trayBefore = Array.isArray(action.trayBefore)
            ? action.trayBefore.filter(
                (entry) =>
                  entry &&
                  Number.isInteger(entry.id) &&
                  Number.isInteger(entry.slot) &&
                  entry.slot >= 0 &&
                  entry.slot < 4
              )
            : [];
          if (tile)
            history.push({ type: "add", tile, matchedTile, trayBefore });
          return;
        }
        if (action.type === "store") {
          const tile = tiles.find((t) => t.id === action.tileId);
          if (
            tile &&
            Number.isInteger(action.slot) &&
            action.slot >= 0 &&
            action.slot < 4
          )
            history.push({ type: "store", tile, slot: action.slot });
        }
        if (action.type === "return") {
          const tile = tiles.find((t) => t.id === action.tileId);
          const trayBefore = Array.isArray(action.trayBefore)
            ? action.trayBefore.filter(
                (entry) =>
                  entry &&
                  Number.isInteger(entry.id) &&
                  Number.isInteger(entry.slot) &&
                  entry.slot >= 0 &&
                  entry.slot < 4
              )
            : null;
          if (
            tile &&
            Number.isInteger(action.slot) &&
            action.slot >= 0 &&
            action.slot < 4
          ) {
            history.push({
              type: "return",
              tile,
              slot: action.slot,
              trayBefore
            });
          }
        }
      });
    }
    selected = null;
    hintPair = null;
    lastTick = Date.now();
    updateHud();
    fitBoard();
    return true;
  } catch (e) {
    clearProgress();
    tiles.length = 0;
    history.length = 0;
    return false;
  }
}

function showStart() {
  const best = readBest();
  const el = document.getElementById("best");
  if (el) {
    const messages = [];
    if (best) messages.push("Best time: " + formatTime(best));
    if (layoutResetNotice)
      messages.push("A new game was prepared to fit this screen.");
    el.textContent = messages.join(" · ");
  }
  const canContinue = gameStarted && tiles.some((t) => !t.removed);
  document.getElementById("continueGame").hidden = !canContinue;
  document.getElementById("continueGame").textContent = layoutResetNotice
    ? "Start game"
    : "Continue game";
  document.getElementById("play").textContent = canContinue ? "New game" : "Play";
  document.getElementById("start").hidden = false;
}

function showWin() {
  const best = readBest();
  const isBest = !best || elapsed < best;
  if (isBest) saveBest(elapsed);
  clearProgress();
  document.getElementById("winStats").textContent =
    formatTime(elapsed) +
    " · " +
    moves +
    (moves === 1 ? " move" : " moves") +
    (isBest ? " · New best!" : "");
  document.getElementById("win").hidden = false;
}

function showStuck(message) {
  const msg = document.getElementById("stuckMsg");
  if (msg) msg.textContent = message;
  document.getElementById("stuck").hidden = false;
}

function showRackFull() {
  showStuck("The rack is full. Use Undo or Shuffle to keep playing.");
}

function showHelp(opener) {
  helpOpener = opener;
  document.getElementById("help").hidden = false;
  document.getElementById("closeHelp").focus();
}

function hideHelp() {
  document.getElementById("help").hidden = true;
  if (helpOpener) helpOpener.focus();
  helpOpener = null;
}

function newGame() {
  clearProgress();
  sparkPair = null;
  gameStarted = true;
  portrait = window.innerHeight > window.innerWidth;
  layoutPortrait = portrait;
  let ok = false;
  while (!ok) {
    tiles.length = 0;
    buildLayout().forEach((p, i) =>
      tiles.push({
        id: i,
        x: p.x,
        y: p.y,
        z: p.z,
        type: null,
        group: null,
        removed: false,
        slot: null
      })
    );
    ok = assignTypes();
  }
  tiles.forEach((t) => (t.removed = false));
  selected = null;
  history.length = 0;
  hintPair = null;
  boardViewport.scrollTop = 0;
  boardViewport.scrollLeft = 0;
  elapsed = 0;
  moves = 0;
  lastTick = Date.now();
  updateHud();
  saveProgress();
  document.getElementById("win").hidden = true;
  document.getElementById("stuck").hidden = true;
  fitBoard();
}

function fitBoard() {
  const wasPortrait = portrait;
  portrait = window.innerHeight > window.innerWidth;
  if (!tiles.length) layoutPortrait = portrait;
  const cols = layoutPortrait ? 12 : theme.count === 144 ? 30 : 24;
  const rows = layoutPortrait ? 23.4 : 21;
  const byWidth = (window.innerWidth * 0.96) / cols;
  const byHeight = (boardViewport.clientHeight - 24) / rows;
  U = Math.max(12, Math.min(60, Math.floor(Math.min(byWidth, byHeight))));
  document.documentElement.style.setProperty("--u", U + "px");
  board.style.width = cols * U + "px";
  board.style.height = rows * U + "px";
  render();
  if (portrait !== wasPortrait) saveProgress();
}

window.addEventListener("resize", fitBoard);

document.addEventListener("keydown", (e) => {
  const menu = document.getElementById("menu");
  const start = document.getElementById("start");
  const key = e.key.toLowerCase();
  if (!document.getElementById("help").hidden) {
    if (key === "escape") hideHelp();
    else if (key === "tab") {
      e.preventDefault();
      document.getElementById("closeHelp").focus();
    }
    return;
  }
  if (!start.hidden) {
    if (key === "enter") {
      start.hidden = true;
      layoutResetNotice = false;
      newGame();
    }
    return;
  }
  if (key === "p") {
    menu.hidden = !menu.hidden;
    return;
  }
  if (key === "escape") {
    if (!menu.hidden) menu.hidden = true;
    else {
      selected = null;
      render();
    }
    return;
  }
  if (!menu.hidden) return;
  if (key === "n") newGame();
  if (key === "u") undo();
  if (key === "h") showHint();
  if (key === "s") shuffleTiles();
});

function undo() {
  if (sparkPair) return;
  const last = history.pop();
  if (!last) return;
  if (Array.isArray(last)) {
    last[0].removed = false;
    last[1].removed = false;
    last[0].vanishing = false;
    last[1].vanishing = false;
  } else if (last.type === "store") {
    last.tile.slot = null;
  } else if (last.type === "return") {
    if (last.trayBefore) restoreRack(last.trayBefore);
    else last.tile.slot = last.slot;
  } else if (last.type === "add") {
    last.tile.removed = false;
    last.tile.vanishing = false;
    last.tile.slot = null;
    if (last.matchedTile) {
      last.matchedTile.removed = false;
      last.matchedTile.vanishing = false;
    }
    restoreRack(last.trayBefore);
  }
  moves = Math.max(0, moves - 1);
  selected = null;
  hintPair = null;
  document.getElementById("win").hidden = true;
  document.getElementById("stuck").hidden = true;
  updateHud();
  saveProgress();
  render();
}

function hasMoves() {
  const held = rackTiles();
  const free = tiles.filter(isFree);
  if (free.some((t) => held.some((r) => r.group === t.group))) return true;
  return held.length < 4 && free.length > 0;
}

function shuffleTiles() {
  if (sparkPair) return;
  const rest = tiles.filter((t) => !t.removed);
  if (rest.length < 2) return;

  const backup = rest.map((t) => ({
    type: t.type,
    group: t.group,
    slot: t.slot
  }));

  const buckets = {};
  rest.forEach((t) => {
    (buckets[t.group] = buckets[t.group] || []).push({
      type: t.type,
      group: t.group
    });
  });
  const pairs = [];
  Object.values(buckets).forEach((list) => {
    for (let i = 0; i + 1 < list.length; i += 2)
      pairs.push([list[i], list[i + 1]]);
  });
  if (pairs.length * 2 !== rest.length) return;

  let ok = false;
  let tries = 0;
  while (!ok && tries < 300) {
    tries++;
    shuffle(pairs);
    rest.forEach((t) => {
      t.removed = false;
      t.slot = null;
    });
    let left = rest.length;
    let p = 0;
    let placed = true;
    while (left > 0) {
      const free = rest.filter((t) => !t.removed && isFree(t));
      if (free.length < 2) {
        placed = false;
        break;
      }
      const a = free.splice(Math.floor(Math.random() * free.length), 1)[0];
      const b = free.splice(Math.floor(Math.random() * free.length), 1)[0];
      a.type = pairs[p][0].type;
      a.group = pairs[p][0].group;
      b.type = pairs[p][1].type;
      b.group = pairs[p][1].group;
      a.removed = true;
      b.removed = true;
      p++;
      left -= 2;
    }
    ok = placed;
  }

  rest.forEach((t) => (t.removed = false));
  if (!ok) {
    rest.forEach((t, i) => {
      t.type = backup[i].type;
      t.group = backup[i].group;
      t.slot = backup[i].slot;
    });
  }

  history.length = 0;
  selected = null;
  hintPair = null;
  sparkPair = null;
  document.getElementById("stuck").hidden = true;
  saveProgress();
  render();
  if (!hasMoves() && tiles.some((t) => !t.removed))
    showStuck("Shuffle can't fix this position. Try Undo or start a new game.");
}

function showHint() {
  if (sparkPair) return;
  const held = rackTiles();
  const free = tiles.filter(isFree);
  for (const boardTile of free) {
    const storedMatch = held.find((t) => t.group === boardTile.group);
    if (storedMatch) {
      hintPair = [boardTile, storedMatch];
      selected = null;
      render();
      return;
    }
  }
  if (held.length < 4) {
    for (let i = 0; i < free.length; i++) {
      for (let j = i + 1; j < free.length; j++) {
        if (free[i].group === free[j].group) {
          hintPair = [free[i], free[j]];
          selected = null;
          render();
          return;
        }
      }
    }
  }
  if (free.length && rackTiles().length < 4) {
    hintPair = [free[0]];
    selected = null;
    render();
    return;
  }
  hintPair = null;
  selected = null;
  render();
  showStuck("There are no matching pairs or free tiles to store.");
}

function render() {
  board.innerHTML = "";
  tiles.forEach((t) => {
    if (t.removed || isRackTile(t)) return;
    const el = document.createElement("button");
    el.type = "button";
    el.disabled = !isFree(t) || Boolean(t.vanishing);
    el.setAttribute(
      "aria-label",
      (isFree(t) ? "Available " : "Blocked ") + (t.group || "mahjong") + " tile"
    );
    el.setAttribute("aria-pressed", selected === t ? "true" : "false");
    el.className =
      "tile" +
      (isFree(t) ? "" : " blocked") +
      (selected === t ? " selected" : "") +
      (selected && selected !== t && isFree(t) && t.group === selected.group
        ? " match"
        : "") +
      (hintPair && hintPair.includes(t) ? " hint" : "") +
      (t.vanishing ? " vanish" : "") +
      (sparkPair && sparkPair.includes(t) ? " spark" : "") +
      (t.group === "Haku" || t.group === "haku" ? " haku" : "") +
      (theme.full ? " full" : "");
    el.style.backgroundImage = 'url("' + t.type + '")';
    el.style.left = t.x * U - t.z * U * 0.15 + "px";
    el.style.top = t.y * U * 1.3 - t.z * U * 0.15 + "px";
    el.style.zIndex = t.z * 100 + t.x;
    el.addEventListener("click", () => onTileClick(t));
    board.appendChild(el);
  });
  renderRack();
}

function renderRack() {
  const slots = document.querySelectorAll(".rack-slot");
  const returnButton = document.getElementById("rackReturn");
  returnButton.hidden = !(selected && isRackTile(selected));
  document.getElementById("rackCount").textContent =
    rackTiles().length + "/4";
  slots.forEach((slotEl) => {
    const slot = Number(slotEl.dataset.slot);
    const tile = tiles.find((t) => !t.removed && t.slot === slot);
    slotEl.className = "rack-slot";
    slotEl.style.backgroundImage = tile ? 'url("' + tile.type + '")' : "none";
    slotEl.disabled = !tile || Boolean(tile.vanishing);
    slotEl.setAttribute(
      "aria-label",
      tile
        ? "Stored " + tile.group + " tile, slot " + (slot + 1) + " of 4"
        : "Empty holding slot " + (slot + 1) + " of 4"
    );
    slotEl.setAttribute(
      "aria-pressed",
      tile && selected === tile ? "true" : "false"
    );

    if (!tile) return;
    slotEl.classList.add("occupied");
    if (selected === tile) slotEl.classList.add("selected");
    if (selected && selected !== tile && selected.group === tile.group)
      slotEl.classList.add("match");
    if (tile.group === "Haku" || tile.group === "haku")
      slotEl.classList.add("haku");
    if (hintPair && hintPair.includes(tile)) slotEl.classList.add("hint");
    if (tile.vanishing) slotEl.classList.add("vanish");
    if (sparkPair && sparkPair.includes(tile)) slotEl.classList.add("spark");
    if (theme.full) slotEl.classList.add("full");
  });

  if (selected) {
    document.getElementById("rackMessage").textContent = isRackTile(selected)
      ? "Select a free tile to add it, or return this tile to the board."
      : "Select a free tile to add it to the rack.";
  } else if (hintPair && hintPair.length === 1 && isFree(hintPair[0])) {
    document.getElementById("rackMessage").textContent =
      "No open match yet. Select the highlighted tile to add it to the rack.";
  } else {
    document.getElementById("rackMessage").textContent =
      "Select a free tile. Matching pairs clear automatically.";
  }
}

function onTileClick(t) {
  if (sparkPair || !isFree(t) || t.vanishing) return;
  const trayBefore = rackSnapshot();
  const matching = rackTiles().find((held) => held.group === t.group);
  const slot = firstOpenRackSlot();
  if (slot < 0 && !matching) {
    showRackFull();
    return;
  }

  if (slot >= 0) t.slot = slot;
  const action = {
    type: "add",
    tile: t,
    matchedTile: matching || null,
    slot: slot >= 0 ? slot : null,
    trayBefore
  };
  history.push(action);
  moves++;
  updateHud();
  selected = null;
  hintPair = null;
  document.getElementById("stuck").hidden = true;

  if (!matching) {
    render();
    saveProgress();
    if (rackTiles().length === 4) showRackFull();
    return;
  }

  t.vanishing = true;
  matching.vanishing = true;
  sparkPair = [t, matching];
  render();
  const sparkDuration = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? 0
    : 420;
  setTimeout(() => {
    if (!tiles.includes(t) || !tiles.includes(matching)) {
      sparkPair = null;
      return;
    }
    t.removed = true;
    matching.removed = true;
    t.slot = null;
    matching.slot = null;
    t.vanishing = false;
    matching.vanishing = false;
    sparkPair = null;
    compactRack();
    saveProgress();
    render();
    if (tiles.every((tile) => tile.removed)) {
      showWin();
    } else if (!hasMoves()) {
      showStuck("No matching pairs are available and no free tile can be added.");
    }
  }, sparkDuration);
}

function onRackSlotClick(slot) {
  if (sparkPair) return;
  const stored = tiles.find((t) => !t.removed && t.slot === slot);
  if (!stored) return;
  selected = selected === stored ? null : stored;
  hintPair = null;
  render();
}

function returnSelectedTile() {
  if (sparkPair || !selected || !isRackTile(selected)) return;
  const tile = selected;
  const slot = tile.slot;
  const trayBefore = rackSnapshot();
  tile.slot = null;
  compactRack();
  history.push({ type: "return", tile, slot, trayBefore });
  moves++;
  selected = null;
  hintPair = null;
  document.getElementById("stuck").hidden = true;
  updateHud();
  saveProgress();
  render();
}

document.getElementById("menuBtn")?.addEventListener("click", () => {
  document.getElementById("menu").hidden = false;
});
document.querySelectorAll(".rack-slot").forEach((slot) => {
  slot.addEventListener("click", () =>
    onRackSlotClick(Number(slot.dataset.slot))
  );
});
document.getElementById("rackReturn")?.addEventListener("click", returnSelectedTile);
document.getElementById("howToPlay")?.addEventListener("click", (e) => {
  showHelp(e.currentTarget);
});
document.getElementById("menuHelp")?.addEventListener("click", (e) => {
  showHelp(e.currentTarget);
});
document.getElementById("closeHelp")?.addEventListener("click", hideHelp);
document.getElementById("resume")?.addEventListener("click", () => {
  document.getElementById("menu").hidden = true;
});
document.getElementById("menuNew")?.addEventListener("click", () => {
  document.getElementById("menu").hidden = true;
  newGame();
});
document.getElementById("menuShuffle")?.addEventListener("click", () => {
  document.getElementById("menu").hidden = true;
  shuffleTiles();
});
document.getElementById("menuHome")?.addEventListener("click", () => {
  document.getElementById("menu").hidden = true;
  showStart();
});
document.getElementById("play")?.addEventListener("click", () => {
  document.getElementById("start").hidden = true;
  layoutResetNotice = false;
  newGame();
});
document.getElementById("continueGame")?.addEventListener("click", () => {
  document.getElementById("start").hidden = true;
  layoutResetNotice = false;
  lastTick = Date.now();
  render();
  if (rackTiles().length === 4) showRackFull();
});
document.getElementById("undo")?.addEventListener("click", undo);
document.getElementById("hint")?.addEventListener("click", showHint);
document.getElementById("barShuffle")?.addEventListener("click", shuffleTiles);
document.getElementById("again")?.addEventListener("click", newGame);
document.getElementById("shuffle")?.addEventListener("click", shuffleTiles);
document.getElementById("stuckUndo")?.addEventListener("click", undo);
document.getElementById("stuckNew")?.addEventListener("click", newGame);
fitBoard();
loadProgress();
showStart();

window.addEventListener("pagehide", saveProgress);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) saveProgress();
});
