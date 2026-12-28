/* Wspólna część GameHub: zapis, profile, trofea, nawigacja, pauza, dźwięk. */
const GAMES = ["tictactoe", "pong", "connect4", "snake", "battleship", "checkers", "airhockey", "memo"];
const $ = (id) => document.getElementById(id);

// ── Zapis w przeglądarce ───────────────────────────────────────
function safeGetJSON(key, fallback) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key));
    return parsed !== null && typeof parsed === "object" ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function safeSetJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Tryb prywatny lub brak miejsca: gra działa dalej bez zapisu
  }
}

// ── Stan ───────────────────────────────────────────────────────
let activeGame = "";
let gameSessionId = 0;
let isPaused = false;
let snakeWrapWalls = false;
let memoPairCount = 8;

const savedPrefs = safeGetJSON("gamehub_prefs", {});
let soundEnabled = savedPrefs.sound !== false;
let isSinglePlayer = savedPrefs.solo === true;
let aiDifficulty = ["easy", "medium", "hard"].includes(savedPrefs.level) ? savedPrefs.level : "medium";
const savePrefs = () => safeSetJSON("gamehub_prefs", { sound: soundEnabled, solo: isSinglePlayer, level: aiDifficulty });

const rawScores = safeGetJSON("gamehub_scores", [0, 0]);
let globalScores = [0, 1].map((i) => Math.max(0, Number(rawScores[i]) || 0));

// ── Profile ────────────────────────────────────────────────────
const AVATARS = ["👾", "🐉", "🦊", "⚡", "🤖", "👑", "🚀", "💀"];
const rawProfiles = safeGetJSON("gamehub_profiles", {});
const profiles = Object.fromEntries([1, 2].map((n) => {
  const saved = rawProfiles[n] || {};
  const name = typeof saved.name === "string" ? saved.name.trim().slice(0, 12) : "";
  return [n, {
    // Pusta nazwa oznacza domyślną, w bieżącym języku
    name: /^(player|gracz) ?\d$/i.test(name) ? "" : name,
    avatar: AVATARS.includes(saved.avatar) ? saved.avatar : AVATARS[n === 1 ? 0 : 2],
  }];
}));
let editingProfile = 1;
let pickedAvatar = "";

function getPlayerName(n) {
  if (n === 2 && isSinglePlayer) return t("cpu");
  return profiles[n].name || t("player", n);
}
const getPlayerAvatar = (n) => (n === 2 && isSinglePlayer ? "🤖" : profiles[n].avatar);

function updateProfilesUI() {
  document.querySelectorAll("[data-pname]").forEach((el) => { el.textContent = getPlayerName(Number(el.dataset.pname)); });
  document.querySelectorAll("[data-pavatar]").forEach((el) => { el.textContent = getPlayerAvatar(Number(el.dataset.pavatar)); });
  document.body.classList.toggle("solo", isSinglePlayer);
}

function selectAvatar(emoji) {
  pickedAvatar = emoji;
  document.querySelectorAll(".avatar-opt").forEach((btn) => btn.classList.toggle("selected", btn.dataset.arg === emoji));
}

function openProfile(n) {
  editingProfile = Number(n);
  if (editingProfile === 2 && isSinglePlayer) return;
  $("profile-title").textContent = t("profileTitle", getPlayerName(editingProfile));
  $("profile-name").value = profiles[editingProfile].name;
  $("profile-name").placeholder = t("player", editingProfile);
  selectAvatar(profiles[editingProfile].avatar);
  openModal("profile-modal");
  $("profile-name").focus();
}

function saveProfile() {
  profiles[editingProfile] = { name: $("profile-name").value.trim().slice(0, 12), avatar: pickedAvatar };
  safeSetJSON("gamehub_profiles", profiles);
  updateProfilesUI();
  closeModals();
  showToast(t("profileSaved"));
}

// ── Okna i powiadomienia ───────────────────────────────────────
function openModal(id) {
  if (REALTIME[activeGame]?.state()?.running) togglePause();
  $(id).classList.remove("hidden");
}
function closeModals() {
  document.querySelectorAll(".modal-backdrop").forEach((m) => m.classList.add("hidden"));
}

function showToast(msg) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = msg;
  $("toast-container").appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// ── Trofea i wynik ─────────────────────────────────────────────
const ACHIEVEMENT_IDS = Object.keys(GAME_TEXT.en.achievements);
const rawAch = safeGetJSON("gamehub_achievements", []);
const unlocked = new Set(Array.isArray(rawAch) ? rawAch.filter((id) => ACHIEVEMENT_IDS.includes(id)) : []);

function updateScoresUI() {
  $("global-s1").textContent = globalScores[0];
  $("global-s2").textContent = globalScores[1];
  $("trophy-count").textContent = `${unlocked.size}/${ACHIEVEMENT_IDS.length}`;
}

function unlockAchievement(id) {
  if (unlocked.has(id)) return;
  unlocked.add(id);
  safeSetJSON("gamehub_achievements", [...unlocked]);
  updateScoresUI();
  synth.play("win");
  showToast(t("unlocked", dict().achievements[id][0]));
}

function showTrophies() {
  $("trophy-grid").replaceChildren(...ACHIEVEMENT_IDS.map((id) => {
    const [name, desc] = dict().achievements[id];
    const card = document.createElement("div");
    card.className = "trophy" + (unlocked.has(id) ? " unlocked" : "");
    const icon = document.createElement("span");
    icon.className = "ico ico-trophy";
    const info = document.createElement("div");
    const title = document.createElement("b");
    title.textContent = name;
    const text = document.createElement("p");
    text.textContent = desc;
    info.append(title, text);
    card.append(icon, info);
    return card;
  }));
  openModal("trophy-modal");
}

/** Koniec gry: wynik ogólny, trofea, dźwięk. Konfetti tylko wtedy, gdy wygrał człowiek. */
function finishGame(winner) {
  globalScores[winner - 1]++;
  safeSetJSON("gamehub_scores", globalScores);
  updateScoresUI();
  if (winner === 2 && isSinglePlayer) {
    synth.play("lose");
    return;
  }
  synth.play("win");
  launchConfetti();
  unlockAchievement("first_win");
  if (isSinglePlayer && aiDifficulty === "hard") unlockAchievement("master_bot");
}

function resetScores() {
  globalScores = [0, 0];
  safeSetJSON("gamehub_scores", globalScores);
  updateScoresUI();
  showToast(t("scoresReset"));
}

// ── Pętla i pauza gier zręcznościowych ─────────────────────────
const STEP = 1000 / 60;

/** Stałe 60 kroków na sekundę niezależnie od odświeżania monitora. */
function runLoop(state, update, draw) {
  const id = (state.loopId = (state.loopId || 0) + 1);
  let last = performance.now();
  let acc = 0;
  const frame = (now) => {
    if (!state.running || state.loopId !== id) return;
    acc = Math.min(acc + Math.max(0, now - last), 100);
    last = now;
    while (acc >= STEP - 0.5 && state.running) {
      acc -= STEP;
      update();
    }
    draw();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

const REALTIME = {
  pong: { prefix: "pong", state: () => pongState, resume: () => runLoop(pongState, pongUpdate, pongDraw), start: () => pongStart() },
  snake: { prefix: "snake", state: () => snakeState, resume: () => snakeRun(), start: () => snakeStart() },
  airhockey: { prefix: "ah", state: () => ahState, resume: () => runLoop(ahState, ahUpdate, ahDraw), start: () => ahStart() },
};

function showOverlay(prefix, msg, btn) {
  $(`${prefix}-overlay-msg`).textContent = msg;
  $(`${prefix}-overlay-btn`).textContent = btn;
  $(`${prefix}-overlay`).classList.remove("hidden");
}
const hideOverlay = (prefix) => $(`${prefix}-overlay`).classList.add("hidden");

function togglePause() {
  const game = REALTIME[activeGame];
  const state = game?.state();
  if (!state || isCountdownRunning) return;
  if (state.running) {
    isPaused = true;
    state.running = false;
    if (state.keys) state.keys = {};
    clearInterval(snakeInterval);
    showOverlay(game.prefix, t("paused"), t("resume"));
  } else if (isPaused) {
    isPaused = false;
    hideOverlay(game.prefix);
    state.running = true;
    game.resume();
  }
}

/** Przycisk na planszy: wznawia pauzę albo zaczyna rundę. */
function overlayStart() {
  const game = REALTIME[activeGame];
  if (!game || isCountdownRunning) return;
  if (isPaused) togglePause();
  else game.start();
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden && REALTIME[activeGame]?.state()?.running) togglePause();
});
window.addEventListener("blur", () => {
  if (pongState) pongState.keys = {};
  if (ahState) ahState.keys = {};
});

function triggerShake(elementId) {
  const el = $(elementId);
  el.classList.remove("shake");
  void el.offsetWidth;
  el.classList.add("shake");
}

// ── Dźwięk ─────────────────────────────────────────────────────
const synth = {
  ctx: null,
  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
  },
  play(type) {
    if (!soundEnabled) return;
    try {
      this.init();
      if (this.ctx.state === "suspended") {
        this.ctx.resume();
      }
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      const now = this.ctx.currentTime;

      if (type === "click") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(100, now + 0.1);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
      } else if (type === "hit") {
        const pitchVar = (Math.random() - 0.5) * 40;
        osc.type = "triangle";
        osc.frequency.setValueAtTime(150 + pitchVar, now);
        osc.frequency.exponentialRampToValueAtTime(320 + pitchVar, now + 0.12);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.12);
      } else if (type === "score") {
        const pitchVar = (Math.random() - 0.5) * 100;
        osc.type = "sine";
        osc.frequency.setValueAtTime(450 + pitchVar, now);
        osc.frequency.setValueAtTime(670 + pitchVar, now + 0.08);
        osc.frequency.setValueAtTime(900 + pitchVar, now + 0.16);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.25);
      } else if (type === "win") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(261.63, now);
        osc.frequency.setValueAtTime(329.63, now + 0.1);
        osc.frequency.setValueAtTime(392.0, now + 0.2);
        osc.frequency.setValueAtTime(523.25, now + 0.3);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.65);
        osc.start(now);
        osc.stop(now + 0.65);
      } else if (type === "draw" || type === "lose") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.linearRampToValueAtTime(80, now + 0.45);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.45);
        osc.start(now);
        osc.stop(now + 0.45);
      } else if (type === "countdown_beep") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.exponentialRampToValueAtTime(1100, now + 0.12);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
      } else if (type === "countdown_go") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.08);
        osc.frequency.setValueAtTime(783.99, now + 0.16);
        osc.frequency.setValueAtTime(1046.5, now + 0.24);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.45);
        osc.start(now);
        osc.stop(now + 0.45);
      }
    } catch (e) {
      console.warn("AudioContext blocked or failed", e);
    }
  },
};

// ── Odliczanie ─────────────────────────────────────────────────
let isCountdownRunning = false;
let countdownTimerId = null;

function cancelCountdown() {
  clearTimeout(countdownTimerId);
  isCountdownRunning = false;
  $("countdown-overlay").classList.add("hidden");
}

function startCountdown(onComplete) {
  if (isCountdownRunning) return;
  isCountdownRunning = true;
  updateProfilesUI();
  $("countdown-overlay").classList.remove("hidden");

  let step = 0;
  const run = () => {
    if (step === 4) {
      cancelCountdown();
      onComplete();
      return;
    }
    const isGo = step === 3;
    const num = $("cd-number");
    num.textContent = isGo ? t("go") : String(3 - step);
    num.className = "countdown-number";
    void num.offsetWidth;
    num.classList.add("pop");
    num.classList.toggle("go", isGo);
    $("cd-subtext").textContent = dict().countdown[step];
    synth.play(isGo ? "countdown_go" : "countdown_beep");
    step++;
    countdownTimerId = setTimeout(run, isGo ? 450 : 700);
  };
  run();
}

// ── Konfetti ───────────────────────────────────────────────────
let confettiTimer = null;
function launchConfetti() {
  const box = $("confetti-container");
  const colors = ["#2b62a8", "#cf4f2e", "#e2a93b", "#3d7d4f", "#4d9c97"];
  clearTimeout(confettiTimer);
  box.replaceChildren(...Array.from({ length: 90 }, (_, i) => {
    const p = document.createElement("div");
    const size = 5 + Math.random() * 9;
    p.className = "confetti-piece";
    p.style.left = `${Math.random() * 100}%`;
    p.style.background = colors[i % colors.length];
    p.style.width = p.style.height = `${size}px`;
    p.style.borderRadius = Math.random() > 0.5 ? "50%" : "3px";
    p.style.animationDelay = `${Math.random() * 0.8}s`;
    p.style.animationDuration = `${1.5 + Math.random() * 2}s`;
    return p;
  }));
  confettiTimer = setTimeout(() => box.replaceChildren(), 5000);
}

// ── Nawigacja ──────────────────────────────────────────────────
function leaveGame() {
  gameSessionId++;
  isPaused = false;
  cancelCountdown();
  pongStop();
  snakeStop();
  ahStop();
  $("bs-turn-overlay").classList.add("hidden");
}

function showScreen(id) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.toggle("active", s.id === id));
  window.scrollTo({ top: 0 });
}

const GAME_INIT = {
  tictactoe: () => tttInit(), pong: () => pongInit(), connect4: () => c4Init(), snake: () => snakeInit(),
  battleship: () => bsInit(), checkers: () => chkInit(), airhockey: () => ahInit(), memo: () => memoInit(),
};

function launchGame(name) {
  leaveGame();
  activeGame = name;
  updateProfilesUI();
  showScreen(`${name}-screen`);
  GAME_INIT[name]();
}

function goBack() {
  leaveGame();
  activeGame = "";
  showScreen("menu-screen");
}

function restartGame() {
  leaveGame();
  GAME_INIT[activeGame]?.();
}

// ── Zasady ─────────────────────────────────────────────────────
let rulesGame = "tictactoe";
function renderRules() {
  const data = dict().tutorial[rulesGame];
  $("rules-title").textContent = dict().cards[rulesGame][0];
  $("rules-body").replaceChildren(...["rules", "controls", "tips"].flatMap((part) => {
    const heading = document.createElement("h4");
    heading.textContent = t(part);
    const list = document.createElement("ul");
    // Treść pochodzi wyłącznie z i18n.js
    list.innerHTML = data[part].map((item) => `<li>${item}</li>`).join("");
    return [heading, list];
  }));
}
function showRules() {
  rulesGame = activeGame || rulesGame;
  renderRules();
  openModal("rules-modal");
}

// ── Ustawienia ─────────────────────────────────────────────────
function renderPrefs() {
  document.body.classList.toggle("is-muted", !soundEnabled);
  $("ai-toggle").checked = isSinglePlayer;
  document.querySelectorAll(".diff-btn").forEach((btn) => btn.classList.toggle("active", btn.dataset.arg === aiDifficulty));
  updateProfilesUI();
}

function toggleSound() {
  soundEnabled = !soundEnabled;
  savePrefs();
  renderPrefs();
}

function setDifficulty(level) {
  aiDifficulty = level;
  savePrefs();
  renderPrefs();
  showToast(t("level", t(level)));
}

function toggleWalls() {
  snakeWrapWalls = !snakeWrapWalls;
  $("snake-walls-btn").textContent = t(snakeWrapWalls ? "wallsWrap" : "wallsSolid");
}

function setMemoSize(pairs) {
  memoPairCount = Number(pairs);
  document.querySelectorAll('[data-action="memoSize"]').forEach((btn) => btn.classList.toggle("active", Number(btn.dataset.arg) === memoPairCount));
  memoReset();
}

function filterGames() {
  const q = $("game-search").value.toLowerCase().trim();
  let shown = 0;
  document.querySelectorAll(".game-card").forEach((card) => {
    const match = card.textContent.toLowerCase().includes(q);
    card.classList.toggle("hidden", !match);
    if (match) shown++;
  });
  $("no-results").classList.toggle("hidden", shown > 0);
}

function applyGameLang() {
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll("[data-game-title]").forEach((el) => { el.textContent = dict().cards[el.dataset.gameTitle][0]; });
  document.querySelectorAll("[data-game-tag]").forEach((el) => { el.textContent = dict().cards[el.dataset.gameTag][1]; });
  $("game-search").placeholder = t("search");
  $("game-search").setAttribute("aria-label", t("search"));
  $("snake-walls-btn").textContent = t(snakeWrapWalls ? "wallsWrap" : "wallsSolid");
  updateProfilesUI();
  filterGames();
}

// ── Obsługa kliknięć i klawiatury ──────────────────────────────
const ACTIONS = {
  launch: launchGame,
  random: () => launchGame(GAMES[Math.floor(Math.random() * GAMES.length)]),
  back: goBack, restart: restartGame, pause: togglePause, rules: showRules, sound: toggleSound,
  trophies: showTrophies, profile: openProfile, avatar: selectAvatar, saveProfile, closeModals,
  resetScores, difficulty: setDifficulty, overlayStart, walls: toggleWalls, memoSize: setMemoSize,
  bsRotate: () => bsToggleRotate(), bsAuto: () => bsAutoPlace(), bsClear: () => bsClearPlacement(),
  bsReady: () => bsReady(), bsTurn: () => bsStartTurn(),
};

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-action]");
  if (!el) return;
  // Tło okna zamyka je tylko przy kliknięciu poza kartą
  if (el.classList.contains("modal-backdrop") && e.target !== el) return;
  synth.play("click");
  ACTIONS[el.dataset.action](el.dataset.arg);
});

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeModals();
    return;
  }
  if (e.target.closest?.("input, textarea, select")) {
    if (e.key === "Enter" && e.target.id === "profile-name") saveProfile();
    return;
  }
  if (document.querySelector(".modal-backdrop:not(.hidden)")) return;

  const key = e.key.toLowerCase();
  if (key === "p" && !e.repeat) togglePause();
  if (key === "r" && activeGame === "battleship" && bsState.phase.startsWith("place")) bsToggleRotate();

  if (e.key === " " || e.key === "Enter") {
    const game = REALTIME[activeGame];
    if (isCountdownRunning || (game && !$(`${game.prefix}-overlay`).classList.contains("hidden"))) {
      e.preventDefault();
      if (!e.repeat) overlayStart();
    } else if (!$("bs-turn-overlay").classList.contains("hidden")) {
      e.preventDefault();
      if (!e.repeat) bsStartTurn();
    }
  }
});

function setupTouch() {
  document.querySelectorAll("[data-key]").forEach((btn) => {
    btn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      snakeKey({ key: btn.dataset.key, preventDefault() {} });
    });
  });

  const bindZone = (id, player, canvasId, getState, move) => {
    const handler = (e) => {
      const st = getState();
      const touch = e.targetTouches[0];
      if (!st?.running || !touch || (player === 2 && isSinglePlayer)) return;
      e.preventDefault();
      const canvas = $(canvasId);
      const rect = canvas.getBoundingClientRect();
      move(st, (touch.clientX - rect.left) * (canvas.width / rect.width), (touch.clientY - rect.top) * (canvas.height / rect.height));
    };
    $(id).addEventListener("touchstart", handler, { passive: false });
    $(id).addEventListener("touchmove", handler, { passive: false });
  };
  const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
  const movePaddle = (n) => (st, x, y) => { const p = st[`p${n}`]; p.y = clamp(y - p.padH / 2, 0, st.H - p.padH); };
  const moveMallet = (n) => (st, x, y) => {
    const m = st[`m${n}`];
    m.y = clamp(y, m.r, st.H - m.r);
    m.x = n === 1 ? clamp(x, m.r, st.W / 2 - m.r) : clamp(x, st.W / 2 + m.r, st.W - m.r);
  };
  bindZone("pong-zone-1", 1, "pong-canvas", () => pongState, movePaddle(1));
  bindZone("pong-zone-2", 2, "pong-canvas", () => pongState, movePaddle(2));
  bindZone("ah-zone-1", 1, "ah-canvas", () => ahState, moveMallet(1));
  bindZone("ah-zone-2", 2, "ah-canvas", () => ahState, moveMallet(2));
}

document.addEventListener("DOMContentLoaded", () => {
  $("ai-toggle").addEventListener("change", (e) => {
    isSinglePlayer = e.target.checked;
    savePrefs();
    renderPrefs();
    showToast(t(isSinglePlayer ? "solo" : "duo"));
  });
  $("game-search").addEventListener("input", filterGames);
  VibeLang.onChange(applyGameLang);
  setupTouch();
  renderPrefs();
  updateScoresUI();
  applyGameLang();
});
