/* Osiem gier GameHub. Gracz 1 jest zawsze niebieski, gracz 2 czerwony. */
const P1_COLOR = "#2b62a8";
const P2_COLOR = "#cf4f2e";
const TABLE_COLOR = "#3f7a5c"; // stół do ping-ponga
const GRASS_COLORS = ["#a9c77f", "#a1c077"];
const ICE_COLOR = "#eaf3f6";

/* ====================================================================
   1. TIC-TAC-TOE
   ==================================================================== */
let tttBoard,
  tttCurrent,
  tttScores = [0, 0, 0],
  tttOver;
const TTT_WINS = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function tttInit() {
  tttBoard = Array(9).fill(null);
  tttCurrent = "X";
  tttOver = false;
  updateTTTStatus();
  renderTTTBoard();
  $("ttt-s1").textContent = tttScores[0];
  $("ttt-sd").textContent = tttScores[1];
  $("ttt-s2").textContent = tttScores[2];
}
function renderTTTBoard(winCells = []) {
  const el = $("ttt-board");
  el.innerHTML = "";
  tttBoard.forEach((val, i) => {
    const cell = document.createElement("div");
    cell.className =
      "ttt-cell" +
      (val ? " taken " + val.toLowerCase() : "") +
      (winCells.includes(i) ? " win" : "");
    cell.textContent = val || "";
    if (!val && !tttOver) {
      cell.onclick = () => {
        if (isSinglePlayer && tttCurrent === "O") return;
        synth.play("click");
        tttPlay(i);
      };
    }
    el.appendChild(cell);
  });
  $("ttt-p1")
    .classList.toggle("active", tttCurrent === "X" && !tttOver);
  $("ttt-p2")
    .classList.toggle("active", tttCurrent === "O" && !tttOver);
}
function tttPlay(i) {
  if (tttBoard[i] || tttOver) return;
  tttBoard[i] = tttCurrent;
  const w = TTT_WINS.find((combo) =>
    combo.every((c) => tttBoard[c] === tttCurrent),
  );
  if (w) {
    tttOver = true;
    const idx = tttCurrent === "X" ? 0 : 2;
    tttScores[idx]++;
    $(
      tttCurrent === "X" ? "ttt-s1" : "ttt-s2",
    ).textContent = tttScores[idx];
    $("ttt-status").textContent =
      t("wins", getPlayerName(tttCurrent === "X" ? 1 : 2));
    renderTTTBoard(w);
    finishGame(tttCurrent === "X" ? 1 : 2);
    return;
  }
  if (tttBoard.every(Boolean)) {
    tttOver = true;
    tttScores[1]++;
    $("ttt-sd").textContent = tttScores[1];
    $("ttt-status").textContent = t("draw");
    renderTTTBoard();
    synth.play("draw");
    return;
  }
  tttCurrent = tttCurrent === "X" ? "O" : "X";
  updateTTTStatus();
  renderTTTBoard();

  if (isSinglePlayer && tttCurrent === "O" && !tttOver) {
    const sid = gameSessionId;
    setTimeout(() => {
      if (sid === gameSessionId) tttAIPlay();
    }, 400 + Math.random() * 400);
  }
}

function tttAIPlay() {
  if (tttOver || tttCurrent !== "O") return;
  let move = -1;
  const empty = tttBoard
    .map((v, i) => (v === null ? i : -1))
    .filter((i) => i !== -1);
  if (empty.length === 0) return;

  if (aiDifficulty === "easy") {
    if (Math.random() < 0.7) {
      move = empty[Math.floor(Math.random() * empty.length)];
    } else {
      move = tttFindTacticalMove();
    }
  } else if (aiDifficulty === "medium") {
    if (Math.random() < 0.25) {
      move = empty[Math.floor(Math.random() * empty.length)];
    } else {
      move = tttFindTacticalMove();
    }
  } else {
    let bestScore = -Infinity;
    for (let i of empty) {
      tttBoard[i] = "O";
      let score = tttMinimax(tttBoard, 0, false);
      tttBoard[i] = null;
      if (score > bestScore) {
        bestScore = score;
        move = i;
      }
    }
  }

  if (move === -1) move = empty[Math.floor(Math.random() * empty.length)];
  tttPlay(move);
}

function tttFindTacticalMove() {
  const empty = tttBoard.map((v, i) => (v === null ? i : -1)).filter((i) => i !== -1);
  const findWin = (player) => {
    for (let i of empty) {
      tttBoard[i] = player;
      const w = TTT_WINS.find((combo) => combo.every((c) => tttBoard[c] === player));
      tttBoard[i] = null;
      if (w) return i;
    }
    return -1;
  };
  let m = findWin("O");
  if (m === -1) m = findWin("X");
  if (m === -1 && tttBoard[4] === null) m = 4;
  return m;
}

function tttMinimax(board, depth, isMaximizing) {
  const winner = tttCheckWinner(board);
  if (winner === "O") return 10 - depth;
  if (winner === "X") return depth - 10;
  if (board.every(Boolean)) return 0;

  const empty = board.map((v, i) => (v === null ? i : -1)).filter((i) => i !== -1);

  if (isMaximizing) {
    let maxScore = -Infinity;
    for (let i of empty) {
      board[i] = "O";
      let score = tttMinimax(board, depth + 1, false);
      board[i] = null;
      maxScore = Math.max(score, maxScore);
    }
    return maxScore;
  } else {
    let minScore = Infinity;
    for (let i of empty) {
      board[i] = "X";
      let score = tttMinimax(board, depth + 1, true);
      board[i] = null;
      minScore = Math.min(score, minScore);
    }
    return minScore;
  }
}

function tttCheckWinner(board) {
  for (let combo of TTT_WINS) {
    if (board[combo[0]] && board[combo[0]] === board[combo[1]] && board[combo[0]] === board[combo[2]]) {
      return board[combo[0]];
    }
  }
  return null;
}
function updateTTTStatus() {
  $("ttt-status").textContent =
    `${t("turn", getPlayerName(tttCurrent === "X" ? 1 : 2))} (${tttCurrent})`;
}
function tttReset() {
  gameSessionId++;
  tttInit();
}

/* ====================================================================
   2. PONG  (+ particles, power-ups, ball trail)
   ==================================================================== */
let pongState,
  pongParticles = [];

function pongInit() {
  showOverlay("pong", t("pongIntro"), t("start"));
  pongStop();
  pongParticles = [];
  $("pong-s1").textContent = 0;
  $("pong-s2").textContent = 0;
  pongState = {
    ball: { x: 400, y: 225, vx: 0, vy: 0, r: 10, trail: [] },
    p1: { y: 175, score: 0, padH: 100 },
    p2: { y: 175, score: 0, padH: 100 },
    powerups: [],
    keys: {},
    running: false,
    W: 800,
    H: 450,
    PAD_W: 14,
    SPEED: 8,
    puTimer: 0,
    lastHitBy: 1,
    speedBoostActive: false,
    roundId: 0,
  };
  pongDraw();
}
function executePongStart() {
  const st = pongState;
  if (!st) return;

  if (st.p1.score >= 7 || st.p2.score >= 7) {
    st.p1.score = 0;
    st.p2.score = 0;
    $("pong-s1").textContent = 0;
    $("pong-s2").textContent = 0;
  }

  st.p1.padH = 100;
  st.p2.padH = 100;
  st.powerups = [];
  st.puTimer = 0;
  st.speedBoostActive = false;
  st.roundId++;

  st.ball.x = st.W / 2;
  st.ball.y = st.H / 2;
  st.ball.trail = [];
  const a = ((Math.random() * 60 - 30) * Math.PI) / 180,
    d = Math.random() < 0.5 ? 1 : -1;
  st.lastHitBy = d > 0 ? 1 : 2;
  st.ball.vx = d * 4 * Math.cos(a);
  st.ball.vy = 4 * Math.sin(a);
  st.running = true;
  document.removeEventListener("keydown", pongKey);
  document.removeEventListener("keyup", pongKeyUp);
  document.addEventListener("keydown", pongKey);
  document.addEventListener("keyup", pongKeyUp);
  runLoop(st, pongUpdate, pongDraw);
}

function pongStart() {
  hideOverlay("pong");
  startCountdown(executePongStart);
}
/** Litery zawsze małe, żeby Shift lub Caps Lock nie „zaciął” klawisza. */
const keyName = (e) => (e.key.length === 1 ? e.key.toLowerCase() : e.key);
function pongKey(e) {
  if (pongState) pongState.keys[keyName(e)] = true;
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key))
    e.preventDefault();
}
function pongKeyUp(e) {
  if (pongState) pongState.keys[keyName(e)] = false;
}
function pongUpdate() {
  const st = pongState,
    ks = st.keys;
  if (ks["w"]) st.p1.y = Math.max(0, st.p1.y - st.SPEED);
  if (ks["s"])
    st.p1.y = Math.min(st.H - st.p1.padH, st.p1.y + st.SPEED);

  if (isSinglePlayer) {
    let speedMult = 0.5;
    let maxWiggle = 50;
    if (aiDifficulty === "medium") {
      speedMult = 0.75;
      maxWiggle = 25;
    } else if (aiDifficulty === "hard") {
      speedMult = 0.95;
      maxWiggle = 5;
    }

    let targetY = st.ball.y - st.p2.padH / 2;
    if (st.ball.vx > 0 && aiDifficulty === "hard") {
      let timeToReach = (st.W - st.PAD_W - 20 - st.ball.x) / st.ball.vx;
      let predictedY = st.ball.y + st.ball.vy * timeToReach;
      while (predictedY < 0 || predictedY > st.H) {
        if (predictedY < 0) predictedY = -predictedY;
        if (predictedY > st.H) predictedY = 2 * st.H - predictedY;
      }
      targetY = predictedY - st.p2.padH / 2;
    }

    const errorY = Math.sin(performance.now() / 400) * maxWiggle;
    if (st.p2.y < targetY + errorY - 8)
      st.p2.y = Math.min(st.H - st.p2.padH, st.p2.y + st.SPEED * speedMult);
    else if (st.p2.y > targetY + errorY + 8)
      st.p2.y = Math.max(0, st.p2.y - st.SPEED * speedMult);
  } else {
    if (ks["ArrowUp"]) st.p2.y = Math.max(0, st.p2.y - st.SPEED);
    if (ks["ArrowDown"])
      st.p2.y = Math.min(st.H - st.p2.padH, st.p2.y + st.SPEED);
  }

  st.ball.trail.push({ x: st.ball.x, y: st.ball.y });
  if (st.ball.trail.length > 10) st.ball.trail.shift();
  st.ball.x += st.ball.vx;
  st.ball.y += st.ball.vy;

  if (st.ball.y - st.ball.r <= 0) {
    st.ball.y = st.ball.r;
    st.ball.vy *= -1;
    synth.play("hit");
  }
  if (st.ball.y + st.ball.r >= st.H) {
    st.ball.y = st.H - st.ball.r;
    st.ball.vy *= -1;
    synth.play("hit");
  }

  if (
    st.ball.vx < 0 &&
    st.ball.x - st.ball.r <= st.PAD_W + 20 &&
    st.ball.y >= st.p1.y &&
    st.ball.y <= st.p1.y + st.p1.padH
  ) {
    st.ball.x = st.PAD_W + 20 + st.ball.r;
    const rel = (st.ball.y - (st.p1.y + st.p1.padH / 2)) / (st.p1.padH / 2);
    let paddleVy = 0;
    if (ks["w"]) paddleVy = -2;
    if (ks["s"]) paddleVy = 2;
    st.lastHitBy = 1;
    st.ball.vx = Math.min(Math.abs(st.ball.vx) * 1.05, 12);
    st.ball.vy = rel * 6 + paddleVy;
    pongAddPart(st.ball.x, st.ball.y, P1_COLOR);
    synth.play("hit");
    if (Math.abs(st.ball.vx) > 9) triggerShake("pong-arena");
  }
  if (
    st.ball.vx > 0 &&
    st.ball.x + st.ball.r >= st.W - st.PAD_W - 20 &&
    st.ball.y >= st.p2.y &&
    st.ball.y <= st.p2.y + st.p2.padH
  ) {
    st.ball.x = st.W - st.PAD_W - 20 - st.ball.r;
    const rel = (st.ball.y - (st.p2.y + st.p2.padH / 2)) / (st.p2.padH / 2);
    let paddleVy = 0;
    if (!isSinglePlayer && ks["ArrowUp"]) paddleVy = -2;
    if (!isSinglePlayer && ks["ArrowDown"]) paddleVy = 2;
    st.lastHitBy = 2;
    st.ball.vx = -Math.min(Math.abs(st.ball.vx) * 1.05, 12);
    st.ball.vy = rel * 6 + paddleVy;
    pongAddPart(st.ball.x, st.ball.y, P2_COLOR);
    synth.play("hit");
    if (Math.abs(st.ball.vx) > 9) triggerShake("pong-arena");
  }

  // power-ups
  st.puTimer++;
  if (st.puTimer > 280 && st.powerups.length < 2) {
    st.puTimer = 0;
    const types = [
      { e: "⚡", ef: "speed", c: "#facc15" },
      { e: "🔷", ef: "grow", c: "#06b6d4" },
      { e: "💊", ef: "shrink", c: "#ef6f8f" },
    ];
    const t = types[Math.floor(Math.random() * types.length)];
    st.powerups.push({
      x: 180 + Math.random() * 440,
      y: 40 + Math.random() * 370,
      r: 18,
      pulse: 0,
      ...t,
    });
  }
  st.powerups = st.powerups.filter((pu) => {
    const dx = st.ball.x - pu.x,
      dy = st.ball.y - pu.y;
    if (Math.sqrt(dx * dx + dy * dy) < pu.r + st.ball.r) {
      synth.play("score");
      const rid = st.roundId;
      const benefactor = st.lastHitBy === 2 ? st.p2 : st.p1;
      const opponent = st.lastHitBy === 2 ? st.p1 : st.p2;
      if (pu.ef === "speed") {
        const s = Math.sqrt(st.ball.vx ** 2 + st.ball.vy ** 2);
        const ns = Math.min(s * 1.25, 11);
        st.ball.vx = (st.ball.vx / s) * ns;
        st.ball.vy = (st.ball.vy / s) * ns;
        st.speedBoostActive = true;
      } else if (pu.ef === "grow") {
        benefactor.padH = Math.min(180, benefactor.padH + 30);
        setTimeout(() => {
          if (pongState === st && st.roundId === rid) {
            benefactor.padH = Math.max(100, benefactor.padH - 30);
          }
        }, 7000);
      } else if (pu.ef === "shrink") {
        opponent.padH = Math.max(50, opponent.padH - 25);
        setTimeout(() => {
          if (pongState === st && st.roundId === rid) {
            opponent.padH = Math.min(100, opponent.padH + 25);
          }
        }, 5000);
      }
      pongAddPart(pu.x, pu.y, pu.c);
      return false;
    }
    pu.pulse += 0.05;
    return true;
  });
  pongParticles = pongParticles.filter((p) => {
    p.x += p.vx;
    p.y += p.vy;
    p.life -= 0.04;
    p.vy += 0.1;
    return p.life > 0;
  });

  if (st.ball.x + st.ball.r < 0) {
    st.p2.score++;
    $("pong-s2").textContent = st.p2.score;
    pongScored(2);
  } else if (st.ball.x - st.ball.r > st.W) {
    st.p1.score++;
    $("pong-s1").textContent = st.p1.score;
    if (st.speedBoostActive) unlockAchievement("pong_speed");
    pongScored(1);
  }
}
function pongAddPart(x, y, color) {
  for (let i = 0; i < 10; i++) {
    const a = Math.random() * Math.PI * 2,
      s = 1 + Math.random() * 5;
    pongParticles.push({
      x,
      y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s,
      life: 1,
      color,
      size: 2 + Math.random() * 4,
    });
  }
}
function pongScored(scorer) {
  const st = pongState;
  st.running = false;
  document.removeEventListener("keydown", pongKey);
  document.removeEventListener("keyup", pongKeyUp);
  if (st.p1.score >= 7 || st.p2.score >= 7) {
    const winner = st.p1.score >= 7 ? 1 : 2;
    showOverlay("pong", t("wins", getPlayerName(winner)), t("again"));
    finishGame(winner);
  } else {
    synth.play("score");
    st.powerups = [];
    showOverlay("pong", t("point", getPlayerName(scorer)), t("next"));
  }
}
function drawTable(ctx, w, h) {
  ctx.fillStyle = TABLE_COLOR;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#f4f6f3";
  ctx.fillRect(0, 0, w, 5);
  ctx.fillRect(0, h - 5, w, 5);
  ctx.fillRect(0, h / 2 - 1, w, 2);
  ctx.fillRect(w / 2 - 2, 0, 4, h);
}
function pongDraw() {
  const st = pongState,
    ctx = $("pong-canvas").getContext("2d");
  drawTable(ctx, st.W, st.H);

  st.ball.trail.forEach((t, i) => {
    const a = (i / st.ball.trail.length) * 0.3,
      r = st.ball.r * (i / st.ball.trail.length) * 0.8;
    ctx.fillStyle = `rgba(255,255,255,${a})`;
    ctx.beginPath();
    ctx.arc(t.x, t.y, r, 0, Math.PI * 2);
    ctx.fill();
  });

  st.powerups.forEach((pu) => {
    ctx.save();
    ctx.translate(pu.x, pu.y);
    const sc = 1 + Math.sin(pu.pulse) * 0.1;
    ctx.scale(sc, sc);
    ctx.font = "22px serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(pu.e, 0, 0);
    ctx.restore();
  });

  pongParticles.forEach((p) => {
    ctx.globalAlpha = p.life;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;

  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 2;
  ctx.fillStyle = P1_COLOR;
  roundRect(ctx, 20, st.p1.y, st.PAD_W, st.p1.padH, 4);
  ctx.stroke();
  ctx.fillStyle = P2_COLOR;
  roundRect(ctx, st.W - 20 - st.PAD_W, st.p2.y, st.PAD_W, st.p2.padH, 4);
  ctx.stroke();

  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(st.ball.x, st.ball.y, st.ball.r, 0, Math.PI * 2);
  ctx.fill();
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.fill();
}
function pongStop() {
  if (pongState) pongState.running = false;
  document.removeEventListener("keydown", pongKey);
  document.removeEventListener("keyup", pongKeyUp);
}

/* ====================================================================
   3. CONNECT 4 (+ drop animation)
   ==================================================================== */
let c4Board,
  c4Current,
  c4Over,
  c4Scores = [0, 0],
  c4Anim = false;
function c4Init() {
  c4Board = Array.from({ length: 6 }, () => Array(7).fill(0));
  c4Current = 1;
  c4Over = false;
  c4Anim = false;
  $("c4-status").textContent = t("turn", getPlayerName(1));
  $("c4-s1").textContent = c4Scores[0];
  $("c4-s2").textContent = c4Scores[1];
  renderC4();
}
function renderC4(ar = -1, ac = -1) {
  const btnEl = $("c4-col-btns");
  btnEl.innerHTML = "";
  for (let c = 0; c < 7; c++) {
    const b = document.createElement("button");
    b.className = "c4-col-btn";
    b.classList.add(c4Current === 1 ? "p1" : "p2");
    b.setAttribute("aria-label", String(c + 1));
    b.onclick = () => {
      if (!c4Anim && !c4Over && !(isSinglePlayer && c4Current === 2)) {
        synth.play("click");
        c4Drop(c);
      }
    };
    if (c4Over || c4Anim || c4Board[0][c] !== 0) b.disabled = true;
    btnEl.appendChild(b);
  }
  const el = $("c4-board");
  el.innerHTML = "";
  const wins = c4Over ? getC4WinCells() : [];
  for (let r = 0; r < 6; r++)
    for (let c = 0; c < 7; c++) {
      const cell = document.createElement("div");
      cell.className = "c4-cell";
      if (c4Board[r][c] === 1) {
        cell.classList.add("p1");
        if (r === ar && c === ac) cell.classList.add("dropping");
      }
      if (c4Board[r][c] === 2) {
        cell.classList.add("p2");
        if (r === ar && c === ac) cell.classList.add("dropping");
      }
      if (wins.some(([wr, wc]) => wr === r && wc === c))
        cell.classList.add("win");
      if (!c4Over && !c4Anim) {
        cell.onclick = () => {
          if (!(isSinglePlayer && c4Current === 2)) {
            synth.play("click");
            c4Drop(c);
          }
        };
      }
      el.appendChild(cell);
    }
  $("c4-p1i")
    .classList.toggle("active", c4Current === 1 && !c4Over);
  $("c4-p2i")
    .classList.toggle("active", c4Current === 2 && !c4Over);
}
function c4Drop(col) {
  if (c4Over || c4Anim) return;
  const sid = gameSessionId;
  for (let r = 5; r >= 0; r--) {
    if (!c4Board[r][col]) {
      c4Board[r][col] = c4Current;
      c4Anim = true;
      renderC4(r, col);
      setTimeout(() => {
        if (sid !== gameSessionId) return;
        c4Anim = false;
        if (c4CheckWin(r, col, c4Current)) {
          c4Over = true;
          const idx = c4Current - 1;
          c4Scores[idx]++;
          $(
            c4Current === 1 ? "c4-s1" : "c4-s2",
          ).textContent = c4Scores[idx];
          $("c4-status").textContent =
            t("wins", getPlayerName(c4Current));
          renderC4();
          finishGame(c4Current);
          return;
        }
        if (c4Board[0].every((val) => val !== 0)) {
          c4Over = true;
          $("c4-status").textContent = t("draw");
          renderC4();
          synth.play("draw");
          return;
        }
        c4Current = c4Current === 1 ? 2 : 1;
        $("c4-status").textContent =
          t("turn", getPlayerName(c4Current));
        renderC4();

        if (isSinglePlayer && c4Current === 2 && !c4Over) {
          setTimeout(() => {
            if (sid === gameSessionId) c4AIPlay();
          }, 450);
        }
      }, 380);
      return;
    }
  }
}
function c4AIPlay() {
  if (c4Over || c4Current !== 2) return;

  const validCols = [];
  for (let c = 0; c < 7; c++) if (!c4Board[0][c]) validCols.push(c);
  if (validCols.length === 0) return;

  const getTargetRow = (col) => {
    for (let r = 5; r >= 0; r--) {
      if (!c4Board[r][col]) return r;
    }
    return -1;
  };

  const canWin = (player) => {
    for (let c of validCols) {
      const r = getTargetRow(c);
      if (r !== -1) {
        c4Board[r][c] = player;
        const w = c4CheckWin(r, c, player);
        c4Board[r][c] = 0;
        if (w) return c;
      }
    }
    return -1;
  };

  let move = -1;

  if (aiDifficulty === "easy") {
    if (Math.random() < 0.7) {
      move = validCols[Math.floor(Math.random() * validCols.length)];
    } else {
      move = canWin(2);
      if (move === -1) move = canWin(1);
    }
  } else if (aiDifficulty === "medium") {
    if (Math.random() < 0.2) {
      move = validCols[Math.floor(Math.random() * validCols.length)];
    } else {
      move = canWin(2);
      if (move === -1) move = canWin(1);
    }
  } else {
    // Hard / Master
    move = canWin(2); // 1. Win if possible
    if (move === -1) move = canWin(1); // 2. Block opponent win if possible

    if (move === -1) {
      let bestScore = -999;
      const colWeights = [1, 2, 4, 6, 4, 2, 1]; // Prefer center columns

      for (let c of validCols) {
        const r = getTargetRow(c);
        let score = colWeights[c];

        c4Board[r][c] = 2;

        if (r > 0) {
          c4Board[r - 1][c] = 1;
          if (c4CheckWin(r - 1, c, 1)) {
            score -= 100;
          }
          c4Board[r - 1][c] = 0;
        }

        c4Board[r][c] = 0;

        if (score > bestScore) {
          bestScore = score;
          move = c;
        }
      }
    }
  }

  if (move === -1 || !validCols.includes(move)) {
    move = validCols[Math.floor(Math.random() * validCols.length)];
  }

  c4Drop(move);
}
function c4CheckWin(r, c, player = c4Current) {
  const p = player;
  return [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ].some(([dr, dc]) => {
    let n = 1;
    for (let d = 1; d < 4; d++) {
      const nr = r + dr * d,
        nc = c + dc * d;
      if (nr < 0 || nr >= 6 || nc < 0 || nc >= 7 || c4Board[nr][nc] !== p)
        break;
      n++;
    }
    for (let d = 1; d < 4; d++) {
      const nr = r - dr * d,
        nc = c - dc * d;
      if (nr < 0 || nr >= 6 || nc < 0 || nc >= 7 || c4Board[nr][nc] !== p)
        break;
      n++;
    }
    return n >= 4;
  });
}
function getC4WinCells() {
  const cells = [];
  [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ].forEach(([dr, dc]) => {
    for (let r = 0; r < 6; r++)
      for (let c = 0; c < 7; c++) {
        const p = c4Board[r][c];
        if (!p) continue;
        let line = [[r, c]];
        for (let d = 1; d < 4; d++) {
          const nr = r + dr * d,
            nc = c + dc * d;
          if (nr < 0 || nr >= 6 || nc < 0 || nc >= 7 || c4Board[nr][nc] !== p)
            break;
          line.push([nr, nc]);
        }
        if (line.length >= 4) cells.push(...line);
      }
  });
  return cells;
}
function c4Reset() {
  gameSessionId++;
  c4Init();
}

/* ====================================================================
   4. SNAKE (+ power-ups: apple, star, bolt, shield)
   ==================================================================== */
const CELL = 20,
  COLS = 30,
  ROWS = 30;
let snakeInterval, snakeState;
const FOOD_TYPES = [
  { e: "🍎", type: "apple", pts: 1, c: "#ef4444", w: 5 },
  { e: "⭐", type: "star", pts: 3, c: "#f59e0b", w: 2 },
  { e: "⚡", type: "bolt", pts: 1, c: "#facc15", w: 1 },
  { e: "🛡", type: "shield", pts: 1, c: "#60a5fa", w: 1 },
];

function snakeInit() {
  snakeStop();
  $("snake-s1").textContent = 0;
  $("snake-s2").textContent = 0;
  showOverlay("snake", t("snakeIntro"), t("start"));
  snakeDrawStatic();
}
function executeSnakeStart() {
  snakeStop();
  $("snake-s1").textContent = 0;
  $("snake-s2").textContent = 0;
  snakeState = {
    s1: {
      body: [
        { x: 8, y: 15 },
        { x: 7, y: 15 },
        { x: 6, y: 15 },
      ],
      dir: { x: 1, y: 0 },
      moveQueue: [],
      alive: true,
      shield: 0,
      boost: 0,
      moveTimer: 0,
      moveCooldown: 5,
    },
    s2: {
      body: [
        { x: 22, y: 15 },
        { x: 23, y: 15 },
        { x: 24, y: 15 },
      ],
      dir: { x: -1, y: 0 },
      moveQueue: [],
      alive: true,
      shield: 0,
      boost: 0,
      moveTimer: 0,
      moveCooldown: 5,
    },
    foods: [],
    score1: 0,
    score2: 0,
    running: true,
  };
  for (let i = 0; i < 3; i++) snakeSpawnFood();
  document.addEventListener("keydown", snakeKey);
  snakeRun();
}
function snakeRun() {
  clearInterval(snakeInterval);
  snakeInterval = setInterval(snakeTick, 35);
}

function snakeStart() {
  hideOverlay("snake");
  startCountdown(executeSnakeStart);
}
function snakeSpawnFood() {
  const st = snakeState,
    occ = [...st.s1.body, ...st.s2.body, ...st.foods];
  let tot = FOOD_TYPES.reduce((a, b) => a + b.w, 0),
    rnd = Math.random() * tot,
    ft = FOOD_TYPES[0];
  for (const f of FOOD_TYPES) {
    rnd -= f.w;
    if (rnd <= 0) {
      ft = f;
      break;
    }
  }
  let pos,
    at = 0;
  do {
    pos = {
      x: Math.floor(Math.random() * COLS),
      y: Math.floor(Math.random() * ROWS),
    };
    at++;
  } while (at < 100 && occ.some((c) => c.x === pos.x && c.y === pos.y));
  st.foods.push({ ...pos, ...ft, anim: 0 });
}
function snakeKey(e) {
  if (e.key.startsWith("Arrow")) e.preventDefault();
  if (!snakeState?.running) return;
  const s1 = snakeState.s1,
    s2 = snakeState.s2;
  
  const getDir1 = () => s1.moveQueue.length > 0 ? s1.moveQueue[s1.moveQueue.length - 1] : s1.dir;
  const getDir2 = () => s2.moveQueue.length > 0 ? s2.moveQueue[s2.moveQueue.length - 1] : s2.dir;

  if (s1.moveQueue.length < 3) {
    const d1 = getDir1();
    if ((e.key === "w" || e.key === "W") && d1.x !== 0) s1.moveQueue.push({ x: 0, y: -1 });
    if ((e.key === "s" || e.key === "S") && d1.x !== 0) s1.moveQueue.push({ x: 0, y: 1 });
    if ((e.key === "a" || e.key === "A") && d1.y !== 0) s1.moveQueue.push({ x: -1, y: 0 });
    if ((e.key === "d" || e.key === "D") && d1.y !== 0) s1.moveQueue.push({ x: 1, y: 0 });
  }

  if (!isSinglePlayer && s2.moveQueue.length < 3) {
    const d2 = getDir2();
    if (e.key === "ArrowUp" && d2.x !== 0) { s2.moveQueue.push({ x: 0, y: -1 }); }
    if (e.key === "ArrowDown" && d2.x !== 0) { s2.moveQueue.push({ x: 0, y: 1 }); }
    if (e.key === "ArrowLeft" && d2.y !== 0) { s2.moveQueue.push({ x: -1, y: 0 }); }
    if (e.key === "ArrowRight" && d2.y !== 0) { s2.moveQueue.push({ x: 1, y: 0 }); }
  }
}
function snakeTick() {
  const st = snakeState;
  if (!st.running) return;
  const s1 = st.s1,
    s2 = st.s2;

  if (s1.boost > 0) {
    s1.boost--;
    s1.moveCooldown = 3;
  } else {
    s1.moveCooldown = 5;
  }
  if (s2.boost > 0) {
    s2.boost--;
    s2.moveCooldown = 3;
  } else {
    s2.moveCooldown = 5;
  }

  if (s1.shield > 0) s1.shield--;
  if (s2.shield > 0) s2.shield--;

  s1.moveTimer++;
  s2.moveTimer++;

  let s1Moved = false,
    s2Moved = false;
  let h1 = null,
    h2 = null;

  if (s1.alive && s1.moveTimer >= s1.moveCooldown) {
    if (s1.moveQueue && s1.moveQueue.length > 0) {
      s1.dir = s1.moveQueue.shift();
    }
    h1 = { x: s1.body[0].x + s1.dir.x, y: s1.body[0].y + s1.dir.y };
    s1Moved = true;
    s1.moveTimer = 0;
  }
  if (s2.alive && s2.moveTimer >= s2.moveCooldown) {
    if (isSinglePlayer) {
      let head = s2.body[0];
      let bestDir = s2.dir;
      let targetFood = st.foods[0] || { x: Math.floor(COLS / 2), y: Math.floor(ROWS / 2) };
      for (let f of st.foods) {
        const distF = Math.abs(f.x - head.x) + Math.abs(f.y - head.y) - (aiDifficulty === "hard" && f.type === "star" ? 4 : 0);
        const distT = Math.abs(targetFood.x - head.x) + Math.abs(targetFood.y - head.y) - (aiDifficulty === "hard" && targetFood.type === "star" ? 4 : 0);
        if (distF < distT) targetFood = f;
      }
      const dirs = [
        { x: 0, y: -1 },
        { x: 0, y: 1 },
        { x: -1, y: 0 },
        { x: 1, y: 0 },
      ];
      const isSafe = (nx, ny) => {
        if (snakeWrapWalls) {
          nx = (nx + COLS) % COLS;
          ny = (ny + ROWS) % ROWS;
        } else if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) {
          return false;
        }
        if (s2.body.slice(0, -1).some((c) => c.x === nx && c.y === ny))
          return false;
        if (s1.alive && s1.body.some((c) => c.x === nx && c.y === ny))
          return false;
        return true;
      };
      const safeDirs = dirs.filter((d) => {
        if (d.x === -s2.dir.x && d.y === -s2.dir.y) return false;
        return isSafe(head.x + d.x, head.y + d.y);
      });
      if (aiDifficulty === "easy" && safeDirs.length > 0 && Math.random() < 0.35) {
        bestDir = safeDirs[Math.floor(Math.random() * safeDirs.length)];
      } else {
        let bestScore = -9999;
        for (let d of safeDirs) {
          let nx = head.x + d.x,
            ny = head.y + d.y;
          let score = -(Math.abs(nx - targetFood.x) + Math.abs(ny - targetFood.y));
          if (aiDifficulty === "hard") {
            let exits = 0;
            for (let nd of dirs) {
              if (isSafe(nx + nd.x, ny + nd.y)) exits++;
            }
            if (exits === 0) score -= 50;
            else score += exits * 2;
          }
          if (score > bestScore) {
            bestScore = score;
            bestDir = d;
          }
        }
      }
      s2.moveQueue = [bestDir];
    }
    if (s2.moveQueue && s2.moveQueue.length > 0) {
      s2.dir = s2.moveQueue.shift();
    }
    h2 = { x: s2.body[0].x + s2.dir.x, y: s2.body[0].y + s2.dir.y };
    s2Moved = true;
    s2.moveTimer = 0;
  }

  if (!s1Moved && !s2Moved) {
    st.foods.forEach((f) => (f.anim += 0.1));
    snakeDraw();
    return;
  }

  const oob = (h) => h.x < 0 || h.x >= COLS || h.y < 0 || h.y >= ROWS;
  const hit = (h, arr) => arr.some((c) => c.x === h.x && c.y === h.y);

  let d1 = false,
    d2 = false;

  if (s1Moved) {
    if (snakeWrapWalls) {
      h1.x = (h1.x + COLS) % COLS;
      h1.y = (h1.y + ROWS) % ROWS;
    } else if (oob(h1) && s1.shield > 0) {
      h1.x = (h1.x + COLS) % COLS;
      h1.y = (h1.y + ROWS) % ROWS;
      s1.shield = 0;
      synth.play("hit");
    }
    d1 =
      oob(h1) ||
      hit(h1, s1.body.slice(0, -1)) ||
      (s2.alive && hit(h1, s2.body.slice(0, -1)));
    if (d1 && s1.shield > 0) {
      d1 = false;
      s1.shield = 0;
      synth.play("hit");
    }
  }
  if (s2Moved) {
    if (snakeWrapWalls) {
      h2.x = (h2.x + COLS) % COLS;
      h2.y = (h2.y + ROWS) % ROWS;
    } else if (oob(h2) && s2.shield > 0) {
      h2.x = (h2.x + COLS) % COLS;
      h2.y = (h2.y + ROWS) % ROWS;
      s2.shield = 0;
      synth.play("hit");
    }
    d2 =
      oob(h2) ||
      hit(h2, s2.body.slice(0, -1)) ||
      (s1.alive && hit(h2, s1.body.slice(0, -1)));
    if (d2 && s2.shield > 0) {
      d2 = false;
      s2.shield = 0;
      synth.play("hit");
    }
  }

  if (s1Moved && s2Moved && h1.x === h2.x && h1.y === h2.y) {
    d1 = true;
    d2 = true;
  }
  if (d1) s1.alive = false;
  if (d2) s2.alive = false;

  if (!s1.alive && !s2.alive) {
    synth.play("draw");
    snakeGameOver(t("draw"));
    return;
  }
  if (!s1.alive) {
    snakeGameOver(t("wins", getPlayerName(2)));
    finishGame(2);
    return;
  }
  if (!s2.alive) {
    snakeGameOver(t("wins", getPlayerName(1)));
    finishGame(1);
    return;
  }

  if (s1Moved) s1.body.unshift(h1);
  if (s2Moved) s2.body.unshift(h2);

  let a1 = false,
    a2 = false;
  st.foods = st.foods.filter((food) => {
    if (s1Moved && h1.x === food.x && h1.y === food.y) {
      a1 = true;
      snakeApply(s1, food, 1);
      return false;
    }
    if (s2Moved && h2.x === food.x && h2.y === food.y) {
      a2 = true;
      snakeApply(s2, food, 2);
      return false;
    }
    return true;
  });

  // Dopiero po filtrowaniu: dodane w trakcie jedzenie ginęło razem ze starą listą.
  while (st.foods.length < 3) snakeSpawnFood();

  if (s1Moved && !a1) s1.body.pop();
  if (s2Moved && !a2) s2.body.pop();

  st.foods.forEach((f) => (f.anim += 0.1));
  $("snake-s1").textContent = st.score1;
  $("snake-s2").textContent = st.score2;
  if (st.score1 >= 15) unlockAchievement("snake_king");
  snakeDraw();
}
function snakeApply(snake, food, p) {
  const st = snakeState;
  synth.play("score");
  if (food.type === "apple") {
    p === 1 ? (st.score1 += food.pts) : (st.score2 += food.pts);
  } else if (food.type === "star") {
    p === 1 ? (st.score1 += food.pts) : (st.score2 += food.pts);
    const l = snake.body[snake.body.length - 1];
    snake.body.push({ ...l }, { ...l });
  } else if (food.type === "bolt") {
    snake.boost = 60;
    p === 1 ? st.score1++ : st.score2++;
  } else if (food.type === "shield") {
    snake.shield = 140;
    p === 1 ? st.score1++ : st.score2++;
  }
}
function snakeGameOver(msg) {
  clearInterval(snakeInterval);
  snakeState.running = false;
  snakeDraw();
  showOverlay("snake", msg, t("again"));
  document.removeEventListener("keydown", snakeKey);
}
function drawGrass(ctx) {
  for (let y = 0; y < ROWS; y++)
    for (let x = 0; x < COLS; x++) {
      ctx.fillStyle = GRASS_COLORS[(x + y) % 2];
      ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
    }
}
function snakeDraw() {
  const ctx = $("snake-canvas").getContext("2d");
  drawGrass(ctx);
  const st = snakeState;
  if (!st) return;
  st.foods.forEach((food) => {
    const sc = 1 + Math.sin(food.anim) * 0.12;
    ctx.save();
    ctx.translate(food.x * CELL + CELL / 2, food.y * CELL + CELL / 2);
    ctx.scale(sc, sc);
    ctx.font = `${CELL - 2}px serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(food.e, 0, 0);
    ctx.restore();
  });
  drawSnakePiece(ctx, st.s1, "#173d70", P1_COLOR);
  drawSnakePiece(ctx, st.s2, "#8a2c14", P2_COLOR);
}
function drawSnakePiece(ctx, snake, headColor, bodyColor) {
  snake.body.forEach((seg, i) => {
    ctx.fillStyle = i === 0 ? headColor : bodyColor;
    ctx.beginPath();
    ctx.roundRect(seg.x * CELL + 1, seg.y * CELL + 1, CELL - 2, CELL - 2, 4);
    ctx.fill();
    if (i === 0) {
      // Biała obwódka oznacza aktywną tarczę
      if (snake.shield > 0) {
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      ctx.fillStyle = "#fff";
      ctx.fillRect(seg.x * CELL + 5, seg.y * CELL + 6, 3, 4);
      ctx.fillRect(seg.x * CELL + 12, seg.y * CELL + 6, 3, 4);
    }
  });
}
function snakeDrawStatic() {
  drawGrass($("snake-canvas").getContext("2d"));
}
function snakeStop() {
  clearInterval(snakeInterval);
  document.removeEventListener("keydown", snakeKey);
  if (snakeState) snakeState.running = false;
}

/* ====================================================================
   5. BATTLESHIP (+ auto-place, ship status, emojis)
   ==================================================================== */
const SHIPS = [
  { name: "Aircraft Carrier", size: 5, e: "🛸" },
  { name: "Battleship", size: 4, e: "🚢" },
  { name: "Cruiser", size: 3, e: "⛴" },
  { name: "Destroyer", size: 2, e: "🛥" },
  { name: "Patrol Boat", size: 1, e: "🚤" },
];
let bsState;
const shipName = (ship) => dict().ships[SHIPS.findIndex((s) => s.name === ship.name)];

function bsInit() {
  bsState = {
    phase: "place1",
    boards: [
      { ships: [], shots: [] },
      { ships: [], shots: [] },
    ],
    placing: { ships: [...SHIPS], currentIdx: 0, rotate: false, player: 0 },
  };
  setupPlacement(0);
}
function setupPlacement(pi) {
  bsState.placing.player = pi;
  bsState.placing.ships = [...SHIPS];
  bsState.placing.currentIdx = 0;
  bsState.placing.rotate = false;
  bsState.boards[pi] = { ships: [], shots: [] };
  $("bs-phase-msg").textContent =
    t("deploy", getPlayerName(pi + 1));
  $("bs-left-title").textContent =
    `${t("yourBoard")} (${getPlayerName(pi + 1)})`;
  $("bs-right-title").textContent =
    `${t("enemyBoard")} (${getPlayerName(pi === 0 ? 2 : 1)})`;
  $("bs-container").classList.add("placing");
  $("bs-ready-btn").classList.add("hidden");
  $("bs-rotate-btn").classList.remove("hidden");
  $("bs-auto-btn").classList.remove("hidden");
  $("bs-clear-btn").classList.remove("hidden");
  $("bs-rotate-btn").textContent = t("horizontal");
  $("bs-ship-selector").classList.remove("hidden");
  $("bs-ship-status").textContent = "";
  renderShipSelector();
  renderBsMyBoard();
  renderBsEnemyBoard(true);

  if (isSinglePlayer && pi === 1) {
    const sid = gameSessionId;
    setTimeout(() => {
      if (sid !== gameSessionId) return;
      bsAutoPlace();
      bsReady();
    }, 350);
  }
}
function renderShipSelector() {
  const el = $("bs-ship-selector");
  el.innerHTML = "";
  const placed = bsState.boards[bsState.placing.player].ships.map(
    (s) => s.name,
  );
  SHIPS.forEach((ship, i) => {
    const btn = document.createElement("button");
    btn.className =
      "ship-btn" +
      (placed.includes(ship.name) ? " placed" : "") +
      (i === bsState.placing.currentIdx ? " selected" : "");
    btn.textContent = `${ship.e} ${shipName(ship)} (${ship.size})`;
    btn.onclick = () => {
      synth.play("click");
      bsState.placing.currentIdx = i;
      renderShipSelector();
    };
    el.appendChild(btn);
  });
}
function bsToggleRotate() {
  bsState.placing.rotate = !bsState.placing.rotate;
  $("bs-rotate-btn").textContent = t(bsState.placing.rotate ? "vertical" : "horizontal");
}
function bsClearPlacement() {
  if (!bsState || (bsState.phase !== "place1" && bsState.phase !== "place2")) return;
  synth.play("click");
  const p = bsState.placing.player;
  bsState.boards[p] = { ships: [], shots: [] };
  bsState.placing.currentIdx = 0;
  $("bs-ready-btn").classList.add("hidden");
  renderShipSelector();
  renderBsMyBoard();
}
function bsAutoPlace() {
  synth.play("click");
  const p = bsState.placing.player;
  bsState.boards[p] = { ships: [], shots: [] };
  SHIPS.forEach((ship) => {
    let ok = false,
      at = 0;
    while (!ok && at < 300) {
      at++;
      const rot = Math.random() > 0.5,
        r = Math.floor(Math.random() * 10),
        c = Math.floor(Math.random() * 10);
      let cells = [];
      for (let k = 0; k < ship.size; k++)
        cells.push(rot ? [r + k, c] : [r, c + k]);
      if (!cells.every(([cr, cc]) => cr >= 0 && cr < 10 && cc >= 0 && cc < 10))
        continue;
      if (
        cells.some(([cr, cc]) =>
          bsState.boards[p].ships.some((s) =>
            s.cells.some(([sr, sc]) => sr === cr && sc === cc),
          ),
        )
      )
        continue;
      bsState.boards[p].ships.push({
        name: ship.name,
        size: ship.size,
        cells,
        e: ship.e,
      });
      ok = true;
    }
  });
  bsState.placing.currentIdx = SHIPS.length - 1;
  renderShipSelector();
  renderBsMyBoard();
  $("bs-ready-btn").classList.remove("hidden");
}
function bsShipCells(r, c) {
  const { currentIdx, rotate } = bsState.placing;
  return Array.from({ length: SHIPS[currentIdx].size }, (_, k) => (rotate ? [r + k, c] : [r, c + k]));
}
function bsFits(board, cells) {
  return cells.every(([r, c]) => r < 10 && c < 10
    && !board.ships.some((s) => s.cells.some(([sr, sc]) => sr === r && sc === c)));
}
function renderBsMyBoard() {
  const el = $("bs-my-board");
  el.innerHTML = "";
  const board = bsState.boards[bsState.placing.player];
  const isPlaced = () => board.ships.some((s) => s.name === SHIPS[bsState.placing.currentIdx].name);
  const clearPreview = () => el.querySelectorAll(".preview, .invalid").forEach((x) => x.classList.remove("preview", "invalid"));
  for (let r = 0; r < 10; r++)
    for (let c = 0; c < 10; c++) {
      const cell = document.createElement("div");
      cell.className = "bs-cell";
      const onShip = board.ships.find((s) => s.cells.some(([sr, sc]) => sr === r && sc === c));
      if (onShip) {
        cell.classList.add("ship");
        cell.textContent = onShip.e;
      }
      // Podgląd zmienia tylko klasy; przebudowa planszy pod kursorem gubiła kliknięcia.
      cell.onmouseenter = () => {
        clearPreview();
        if (isPlaced()) return;
        const cells = bsShipCells(r, c);
        const cls = bsFits(board, cells) ? "preview" : "invalid";
        cells.filter(([cr, cc]) => cr < 10 && cc < 10).forEach(([cr, cc]) => el.children[cr * 10 + cc].classList.add(cls));
      };
      cell.onmouseleave = clearPreview;
      cell.onclick = () => bsPlaceShip(r, c);
      el.appendChild(cell);
    }
  if (board.ships.length === SHIPS.length) $("bs-ready-btn").classList.remove("hidden");
}
function bsPlaceShip(r, c) {
  const board = bsState.boards[bsState.placing.player];
  const ship = SHIPS[bsState.placing.currentIdx];
  const cells = bsShipCells(r, c);
  if (board.ships.some((s) => s.name === ship.name) || !bsFits(board, cells)) return;
  board.ships.push({ name: ship.name, size: ship.size, cells, e: ship.e });
  synth.play("click");
  const next = SHIPS.findIndex(
    (s, i) =>
      i !== bsState.placing.currentIdx &&
      !board.ships.map((x) => x.name).includes(s.name),
  );
  if (next !== -1) bsState.placing.currentIdx = next;
  renderShipSelector();
  renderBsMyBoard();
}
function bsReady() {
  synth.play("click");
  if (bsState.placing.player === 0) {
    bsState.phase = "place2";
    bsState.placing.player = 1;
    if (!isSinglePlayer) showBsTurnOverlay(1);
    setupPlacement(1);
  } else {
    bsState.phase = "battle1";
    bsState.activePlayer = 0;
    if (!isSinglePlayer) showBsTurnOverlay(0);
    startBattle();
  }
}
function startBattle() {
  bsState.activePlayer = 0;
  $("bs-container").classList.remove("placing");
  $("bs-ship-selector").classList.add("hidden");
  $("bs-rotate-btn").classList.add("hidden");
  $("bs-auto-btn").classList.add("hidden");
  $("bs-clear-btn").classList.add("hidden");
  $("bs-ready-btn").classList.add("hidden");
  renderBattleView();
}
function renderBattleView() {
  const ap = bsState.activePlayer,
    ep = 1 - ap;
  $("bs-phase-msg").textContent =
    t("fire", getPlayerName(ap + 1));
  $("bs-left-title").textContent =
    `${t("yourBoard")} (${getPlayerName(ap + 1)})`;
  $("bs-right-title").textContent =
    `${t("enemyBoard")} (${getPlayerName(ep + 1)})`;
  renderOwnBoardBattle(ap);
  renderEnemyBoardBattle(ep);
  renderShipStatus(ep);
}
function renderShipStatus(ep) {
  const el = $("bs-ship-status");
  el.textContent = `${t("fleet")}:`;
  const board = bsState.boards[ep];
  SHIPS.forEach((ship) => {
    const my = board.ships.find((s) => s.name === ship.name);
    if (!my) return;
    const sunk = my.cells.every(([sr, sc]) =>
      board.shots.some(([shr, shc]) => shr === sr && shc === sc),
    );
    const div = document.createElement("div");
    div.className = "ship-status-item" + (sunk ? " sunk-ship" : "");
    div.textContent = `${ship.e} ${shipName(ship)}`;
    el.appendChild(div);
  });
}
function renderOwnBoardBattle(p) {
  const el = $("bs-my-board");
  el.innerHTML = "";
  const board = bsState.boards[p];
  for (let r = 0; r < 10; r++)
    for (let c = 0; c < 10; c++) {
      const cell = document.createElement("div");
      cell.className = "bs-cell locked-cell";
      const onShip = board.ships.find((s) =>
        s.cells.some(([sr, sc]) => sr === r && sc === c),
      );
      if (onShip) cell.classList.add("ship");
      const shot = board.shots.find(([sr, sc]) => sr === r && sc === c);
      if (shot) {
        cell.textContent = onShip ? "💥" : "💧";
        cell.classList.add(onShip ? "hit" : "miss");
      }
      el.appendChild(cell);
    }
}
function renderEnemyBoardBattle(ep) {
  const el = $("bs-enemy-board");
  el.className = "bs-grid";
  el.innerHTML = "";
  const board = bsState.boards[ep];
  const isAITurn = isSinglePlayer && bsState.activePlayer === 1;
  for (let r = 0; r < 10; r++)
    for (let c = 0; c < 10; c++) {
      const cell = document.createElement("div");
      const as = board.shots.some(([sr, sc]) => sr === r && sc === c);
      cell.className = "bs-cell" + (as ? " shot" : "");
      const shot = board.shots.find(([sr, sc]) => sr === r && sc === c);
      if (shot) {
        const hit = board.ships.some((s) =>
          s.cells.some(([sr, sc]) => sr === r && sc === c),
        );
        cell.textContent = hit ? "💥" : "💧";
        cell.classList.add(hit ? "hit" : "miss");
      }
      if (!as && !isAITurn) cell.onclick = () => bsShoot(ep, r, c);
      el.appendChild(cell);
    }
}
function bsShoot(ep, r, c) {
  const board = bsState.boards[ep];
  if (bsState.phase !== "battle1" || board.shots.some(([sr, sc]) => sr === r && sc === c)) return;
  const sid = gameSessionId;
  board.shots.push([r, c]);

  const hitShip = board.ships.find((s) =>
    s.cells.some(([sr, sc]) => sr === r && sc === c),
  );
  if (hitShip) {
    const justSunk = hitShip.cells.every(([sr, sc]) =>
      board.shots.some(([shr, shc]) => shr === sr && shc === sc),
    );
    if (justSunk) {
      showToast(t("sunk", shipName(hitShip)));
      if (bsState.activePlayer === 0) unlockAchievement("sea_wolf");
    }
  }

  const allSunk = board.ships.every((ship) =>
    ship.cells.every(([sr, sc]) =>
      board.shots.some(([shr, shc]) => shr === sr && shc === sc),
    ),
  );
  if (allSunk) {
    const w = bsState.activePlayer + 1;
    bsState.phase = "over";
    $("bs-phase-msg").textContent =
      t("wins", getPlayerName(w));
    renderOwnBoardBattle(bsState.activePlayer);
    renderFinalEnemyBoard(ep);
    finishGame(w);
    return;
  }
  if (hitShip) {
    synth.play("hit");
    renderBattleView();
    if (isSinglePlayer && bsState.activePlayer === 1) {
      setTimeout(() => {
        if (sid === gameSessionId) bsAIShoot();
      }, 500);
    }
  } else {
    synth.play("score");
    bsState.activePlayer = 1 - bsState.activePlayer;
    if (!isSinglePlayer) showBsTurnOverlay(bsState.activePlayer);
    renderBattleView();
    if (isSinglePlayer && bsState.activePlayer === 1) {
      setTimeout(() => {
        if (sid === gameSessionId) bsAIShoot();
      }, 500);
    }
  }
}
function bsAIShoot() {
  if (bsState.activePlayer !== 1 || bsState.phase !== "battle1") return;
  const board = bsState.boards[0];
  const unshot = [];
  const hits = [];

  for (let i = 0; i < 10; i++) {
    for (let j = 0; j < 10; j++) {
      if (!board.shots.some(([sr, sc]) => sr === i && sc === j)) {
        unshot.push([i, j]);
      } else {
        const hitShip = board.ships.find((s) =>
          s.cells.some(([cr, cc]) => cr === i && cc === j),
        );
        if (hitShip) {
          const isSunk = hitShip.cells.every(([cr, cc]) =>
            board.shots.some(([shr, shc]) => shr === cr && shc === cc),
          );
          if (!isSunk) hits.push([i, j]);
        }
      }
    }
  }
  if (unshot.length === 0) return;

  let r, c;

  if (aiDifficulty === "easy") {
    const pick = unshot[Math.floor(Math.random() * unshot.length)];
    r = pick[0];
    c = pick[1];
  } else if (aiDifficulty === "medium") {
    if (hits.length > 0) {
      const adj = [];
      hits.forEach(([hr, hc]) => {
        [
          [hr - 1, hc],
          [hr + 1, hc],
          [hr, hc - 1],
          [hr, hc + 1],
        ].forEach(([ar, ac]) => {
          if (
            ar >= 0 &&
            ar < 10 &&
            ac >= 0 &&
            ac < 10 &&
            !board.shots.some(([sr, sc]) => sr === ar && sc === ac)
          ) {
            adj.push([ar, ac]);
          }
        });
      });
      if (adj.length > 0) {
        const pick = adj[Math.floor(Math.random() * adj.length)];
        r = pick[0];
        c = pick[1];
      }
    }
    if (r === undefined) {
      const pick = unshot[Math.floor(Math.random() * unshot.length)];
      r = pick[0];
      c = pick[1];
    }
  } else {
    // Hard / Master
    if (hits.length > 1) {
      const lineAdj = [];
      for (let i = 0; i < hits.length; i++) {
        for (let j = i + 1; j < hits.length; j++) {
          if (hits[i][0] === hits[j][0]) {
            const hr = hits[i][0];
            const minC = Math.min(hits[i][1], hits[j][1]);
            const maxC = Math.max(hits[i][1], hits[j][1]);
            if (minC - 1 >= 0 && !board.shots.some(([sr, sc]) => sr === hr && sc === minC - 1)) lineAdj.push([hr, minC - 1]);
            if (maxC + 1 < 10 && !board.shots.some(([sr, sc]) => sr === hr && sc === maxC + 1)) lineAdj.push([hr, maxC + 1]);
          } else if (hits[i][1] === hits[j][1]) {
            const hc = hits[i][1];
            const minR = Math.min(hits[i][0], hits[j][0]);
            const maxR = Math.max(hits[i][0], hits[j][0]);
            if (minR - 1 >= 0 && !board.shots.some(([sr, sc]) => sr === minR - 1 && sc === hc)) lineAdj.push([minR - 1, hc]);
            if (maxR + 1 < 10 && !board.shots.some(([sr, sc]) => sr === maxR + 1 && sc === hc)) lineAdj.push([maxR + 1, hc]);
          }
        }
      }
      if (lineAdj.length > 0) {
        const pick = lineAdj[Math.floor(Math.random() * lineAdj.length)];
        r = pick[0];
        c = pick[1];
      }
    }

    if (r === undefined && hits.length > 0) {
      const adj = [];
      hits.forEach(([hr, hc]) => {
        [
          [hr - 1, hc],
          [hr + 1, hc],
          [hr, hc - 1],
          [hr, hc + 1],
        ].forEach(([ar, ac]) => {
          if (
            ar >= 0 &&
            ar < 10 &&
            ac >= 0 &&
            ac < 10 &&
            !board.shots.some(([sr, sc]) => sr === ar && sc === ac)
          ) {
            adj.push([ar, ac]);
          }
        });
      });
      if (adj.length > 0) {
        const pick = adj[Math.floor(Math.random() * adj.length)];
        r = pick[0];
        c = pick[1];
      }
    }

    if (r === undefined) {
      const parityUnshot = unshot.filter(([ur, uc]) => (ur + uc) % 2 === 0);
      const candidates = parityUnshot.length > 0 ? parityUnshot : unshot;
      const pick = candidates[Math.floor(Math.random() * candidates.length)];
      r = pick[0];
      c = pick[1];
    }
  }

  bsShoot(0, r, c);
}
function renderFinalEnemyBoard(ep) {
  const el = $("bs-enemy-board");
  el.innerHTML = "";
  const board = bsState.boards[ep];
  for (let r = 0; r < 10; r++)
    for (let c = 0; c < 10; c++) {
      const cell = document.createElement("div");
      const onS = board.ships.some((s) =>
        s.cells.some(([sr, sc]) => sr === r && sc === c),
      );
      const shot = board.shots.some(([sr, sc]) => sr === r && sc === c);
      cell.className = "bs-cell locked-cell";
      if (onS && shot) {
        cell.classList.add("sunk");
        cell.textContent = "💥";
      } else if (shot) {
        cell.classList.add("miss");
        cell.textContent = "💧";
      } else if (onS) cell.classList.add("ship");
      el.appendChild(cell);
    }
}
function renderBsEnemyBoard(lock) {
  const el = $("bs-enemy-board");
  el.className = "bs-grid" + (lock ? " locked" : "");
  el.innerHTML = "";
  for (let r = 0; r < 10; r++)
    for (let c = 0; c < 10; c++) {
      const cell = document.createElement("div");
      cell.className = "bs-cell";
      el.appendChild(cell);
    }
}
function bsReset() {
  gameSessionId++;
  const overlay = $("bs-turn-overlay");
  if (overlay) overlay.classList.add("hidden");
  bsInit();
}

// Hotseat helpers
function showBsTurnOverlay(playerIdx) {
  const overlay = $("bs-turn-overlay");
  $("bs-overlay-player-title").textContent = t("turn", getPlayerName(playerIdx + 1));
  overlay.classList.remove("hidden");
}
function bsStartTurn() {
  const overlay = $("bs-turn-overlay");
  overlay.classList.add("hidden");
  if (bsState && bsState.phase === "battle1") {
    renderBattleView();
  }
}

/* ====================================================================
   6. CHECKERS / WARCABY
   ==================================================================== */
// 0=empty, 1=p1, 2=p2, 3=p1king, 4=p2king. Dark squares: (r+c)%2===1
// p1 starts rows 0-2 moves DOWN, p2 starts rows 5-7 moves UP
let chkBoard,
  chkCurrent,
  chkSelected,
  chkScores = [0, 0],
  chkOver,
  chkMulti,
  chkQuiet = 0; // ruchy z rzędu bez bicia

function chkInit() {
  chkBoard = Array.from({ length: 8 }, () => Array(8).fill(0));
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 8; c++) if ((r + c) % 2 === 1) chkBoard[r][c] = 1;
  for (let r = 5; r < 8; r++)
    for (let c = 0; c < 8; c++) if ((r + c) % 2 === 1) chkBoard[r][c] = 2;
  chkCurrent = 1;
  chkSelected = null;
  chkOver = false;
  chkMulti = null;
  chkQuiet = 0;
  $("chk-s1").textContent = chkScores[0];
  $("chk-s2").textContent = chkScores[1];
  chkUpdateStatus();
  chkRender();
}
function chkMoves(r, c, board, capOnly = false) {
  const piece = board[r][c];
  if (!piece) return [];
  const player = piece <= 2 ? piece : piece - 2,
    isKing = piece > 2;
  const allDirs = [
    [1, -1],
    [1, 1],
    [-1, -1],
    [-1, 1],
  ];
  const mv = [];
  allDirs.forEach(([dr, dc]) => {
    const nr = r + dr,
      nc = c + dc;
    if (nr < 0 || nr >= 8 || nc < 0 || nc >= 8) return;
    if (board[nr][nc] === 0) {
      if (!capOnly) {
        const isForward =
          (player === 1 && dr === 1) || (player === 2 && dr === -1);
        if (isKing || isForward) {
          mv.push({ from: [r, c], to: [nr, nc], cap: null });
        }
      }
    } else {
      const tp = board[nr][nc] <= 2 ? board[nr][nc] : board[nr][nc] - 2;
      if (tp !== player) {
        const jr = r + 2 * dr,
          jc = c + 2 * dc;
        if (jr >= 0 && jr < 8 && jc >= 0 && jc < 8 && board[jr][jc] === 0) {
          mv.push({ from: [r, c], to: [jr, jc], cap: [nr, nc] });
        }
      }
    }
  });
  return mv;
}
function chkAllMoves(player, board) {
  const all = [],
    caps = [];
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p) continue;
      const pp = p <= 2 ? p : p - 2;
      if (pp !== player) continue;
      const ms = chkMoves(r, c, board);
      all.push(...ms);
      caps.push(...ms.filter((m) => m.cap));
    }
  return caps.length > 0 ? caps : all;
}
function chkRender(validMoves = []) {
  const el = $("chk-board");
  el.innerHTML = "";
  const av = chkMulti
    ? chkMoves(chkMulti[0], chkMulti[1], chkBoard, true)
    : chkAllMoves(chkCurrent, chkBoard);
  const showMoves = !chkOver && !(isSinglePlayer && chkCurrent === 2);
  const movable = new Set(!showMoves ? [] : av.map((m) => m.from[0] * 8 + m.from[1]));
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++) {
      const dark = (r + c) % 2 === 1,
        cell = document.createElement("div");
      cell.className = "chk-cell " + (dark ? "chk-dark" : "chk-light");
      if (validMoves.some((m) => m.to[0] === r && m.to[1] === c))
        cell.classList.add("chk-valid-dest");
      const piece = chkBoard[r][c];
      if (piece) {
        const player = piece <= 2 ? piece : piece - 2,
          isKing = piece > 2,
          pe = document.createElement("div");
        pe.className = `chk-piece chk-piece-p${player}${isKing ? " chk-king" : ""}`;
        if (isKing) pe.textContent = "♛";
        if (chkSelected && chkSelected[0] === r && chkSelected[1] === c)
          pe.classList.add("chk-selected");
        if (!chkSelected && movable.has(r * 8 + c))
          cell.classList.add("chk-can-move");
        cell.appendChild(pe);
      }
      cell.onclick = () => chkClick(r, c);
      el.appendChild(cell);
    }
  $("chk-p1")
    .classList.toggle("active", chkCurrent === 1 && !chkOver);
  $("chk-p2")
    .classList.toggle("active", chkCurrent === 2 && !chkOver);
}
function chkClick(r, c) {
  if (chkOver) return;
  const piece = chkBoard[r][c],
    pp = piece ? (piece <= 2 ? piece : piece - 2) : 0;
  if (isSinglePlayer && chkCurrent === 2) return;
  if (chkMulti) {
    const ms = chkMoves(chkMulti[0], chkMulti[1], chkBoard, true);
    const mv = ms.find((m) => m.to[0] === r && m.to[1] === c);
    if (mv) {
      synth.play("click");
      chkExec(mv);
    }
    return;
  }
  if (chkSelected) {
    const av = chkAllMoves(chkCurrent, chkBoard);
    const fromSel = av.filter(
      (m) => m.from[0] === chkSelected[0] && m.from[1] === chkSelected[1],
    );
    const mv = fromSel.find((m) => m.to[0] === r && m.to[1] === c);
    if (mv) {
      synth.play("click");
      chkExec(mv);
      return;
    }
    if (pp === chkCurrent) {
      synth.play("click");
      chkSelected = [r, c];
      const ms = av.filter((m) => m.from[0] === r && m.from[1] === c);
      chkRender(ms);
      return;
    }
    chkSelected = null;
    chkRender();
  } else {
    if (pp === chkCurrent) {
      synth.play("click");
      chkSelected = [r, c];
      const av = chkAllMoves(chkCurrent, chkBoard);
      const ms = av.filter((m) => m.from[0] === r && m.from[1] === c);
      chkRender(ms);
    }
  }
}
function chkExec(move) {
  const [fr, fc] = move.from,
    [tr, tc] = move.to,
    mp = chkBoard[fr][fc];
  chkBoard[tr][tc] = mp;
  chkBoard[fr][fc] = 0;
  chkQuiet = move.cap ? 0 : chkQuiet + 1;
  if (move.cap) {
    chkBoard[move.cap[0]][move.cap[1]] = 0;
    synth.play("hit");
  } else {
    synth.play("click");
  }
  const promoted = (mp === 1 && tr === 7) || (mp === 2 && tr === 0);
  if (mp === 1 && tr === 7) chkBoard[tr][tc] = 3;
  if (mp === 2 && tr === 0) chkBoard[tr][tc] = 4;
  if (promoted && mp === 1) unlockAchievement("checkers_king");
  chkSelected = null;
  chkMulti = null;
  const sid = gameSessionId;
  if (move.cap && !promoted) {
    const fur = chkMoves(tr, tc, chkBoard, true);
    if (fur.length > 0) {
      chkMulti = [tr, tc];
      chkSelected = [tr, tc];
      chkRender(fur);
      if (isSinglePlayer && chkCurrent === 2)
        setTimeout(() => {
          if (sid === gameSessionId) chkAIPlay();
        }, 500);
      return;
    }
  }
  chkCurrent = chkCurrent === 1 ? 2 : 1;
  if (chkQuiet >= 40) {
    chkOver = true;
    $("chk-status").textContent = t("draw");
    chkRender();
    synth.play("draw");
    return;
  }
  const opp = chkAllMoves(chkCurrent, chkBoard);
  if (opp.length === 0) {
    const w = chkCurrent === 1 ? 2 : 1;
    chkScores[w - 1]++;
    $(`chk-s${w}`).textContent = chkScores[w - 1];
    $("chk-status").textContent =
      t("wins", getPlayerName(w));
    chkOver = true;
    chkRender();
    finishGame(w);
    return;
  }
  chkUpdateStatus();
  chkRender();
  if (isSinglePlayer && chkCurrent === 2) {
    setTimeout(() => {
      if (sid === gameSessionId) chkAIPlay();
    }, 500);
  }
}
/** Plansza po ruchu, gracz na posunięciu i pionek, który musi bić dalej. */
function chkPreview(board, player, m) {
  const next = board.map((row) => row.slice());
  const [fr, fc] = m.from;
  const [tr, tc] = m.to;
  const promoted = next[fr][fc] === player && tr === (player === 1 ? 7 : 0);
  next[tr][tc] = promoted ? player + 2 : next[fr][fc];
  next[fr][fc] = 0;
  if (m.cap) {
    next[m.cap[0]][m.cap[1]] = 0;
    if (!promoted && chkMoves(tr, tc, next, true).length > 0) return [next, player, [tr, tc]];
  }
  return [next, player === 1 ? 2 : 1, null];
}
/** Ocena pozycji dla komputera (gracz 2), przeszukiwanie alfa-beta. */
function chkSearch(board, player, multi, depth, alpha, beta) {
  const moves = multi ? chkMoves(multi[0], multi[1], board, true) : chkAllMoves(player, board);
  if (moves.length === 0) return player === 2 ? -1000 - depth : 1000 + depth;
  if (depth === 0) {
    let score = 0;
    board.forEach((row, r) => row.forEach((p) => {
      if (p === 1) score -= 10 + r * 0.3;
      else if (p === 2) score += 10 + (7 - r) * 0.3;
      else if (p === 3) score -= 17;
      else if (p === 4) score += 17;
    }));
    return score;
  }
  let best = player === 2 ? -Infinity : Infinity;
  for (const m of moves) {
    const value = chkSearch(...chkPreview(board, player, m), depth - 1, alpha, beta);
    if (player === 2) {
      best = Math.max(best, value);
      alpha = Math.max(alpha, value);
    } else {
      best = Math.min(best, value);
      beta = Math.min(beta, value);
    }
    if (beta <= alpha) break;
  }
  return best;
}
function chkAIPlay() {
  if (chkOver || chkCurrent !== 2) return;
  const av = chkMulti
    ? chkMoves(chkMulti[0], chkMulti[1], chkBoard, true)
    : chkAllMoves(2, chkBoard);
  if (av.length === 0) return;

  let pick = null;

  if (aiDifficulty === "easy") {
    pick = av[Math.floor(Math.random() * av.length)];
  } else if (aiDifficulty === "medium") {
    const caps = av.filter((m) => m.cap);
    if (caps.length > 0) pick = caps[Math.floor(Math.random() * caps.length)];
    else pick = av[Math.floor(Math.random() * av.length)];
  } else {
    // Mistrz: przewiduje kilka ruchów naprzód; równie dobre ruchy losuje
    let bestScore = -Infinity;
    let best = [];
    av.forEach((m) => {
      const score = chkSearch(...chkPreview(chkBoard, 2, m), 5, -Infinity, Infinity);
      if (score > bestScore) {
        bestScore = score;
        best = [];
      }
      if (score === bestScore) best.push(m);
    });
    pick = best[Math.floor(Math.random() * best.length)];
  }

  if (!pick) pick = av[Math.floor(Math.random() * av.length)];

  chkSelected = [pick.from[0], pick.from[1]];
  chkExec(pick);
}
function chkUpdateStatus() {
  const mc = chkAllMoves(chkCurrent, chkBoard).some((m) => m.cap);
  $("chk-status").textContent =
    t("turn", getPlayerName(chkCurrent)) + (mc ? `, ${t("jump")}` : "");
}
function chkReset() {
  gameSessionId++;
  chkInit();
}

/* ====================================================================
   7. AIR HOCKEY
   ==================================================================== */
let ahState;
function ahInit() {
  showOverlay("ah", t("ahIntro"), t("start"));
  ahStop();
  ahState = null;
  $("ah-s1").textContent = 0;
  $("ah-s2").textContent = 0;
  ahDrawStatic();
}
function executeAhStart() {
  const W = 700,
    H = 500;
  let s1 = ahState?.m1?.score || 0,
    s2 = ahState?.m2?.score || 0;
  if (s1 >= 7 || s2 >= 7) {
    s1 = 0;
    s2 = 0;
  }
  ahState = {
    W,
    H,
    puck: {
      x: W / 2,
      y: H / 2,
      vx: (Math.random() - 0.5) * 6,
      vy: Math.random() < 0.5 ? 4 : -4,
      r: 18,
      trail: [],
    },
    m1: {
      x: 90,
      y: H / 2,
      r: 32,
      color: P1_COLOR,
      score: s1,
      vx: 0,
      vy: 0,
      prevX: 90,
      prevY: H / 2,
    },
    m2: {
      x: W - 90,
      y: H / 2,
      r: 32,
      color: P2_COLOR,
      score: s2,
      vx: 0,
      vy: 0,
      prevX: W - 90,
      prevY: H / 2,
    },
    keys: {},
    still: 0, // kroki, przez które krążek stoi przyciśnięty
    retreat: 0, // kroki, przez które komputer cofa się od krążka
    running: true,
    SPEED: 11,
    goalH: 140,
  };
  $("ah-s1").textContent = s1;
  $("ah-s2").textContent = s2;
  document.removeEventListener("keydown", ahKey);
  document.removeEventListener("keyup", ahKeyUp);
  document.addEventListener("keydown", ahKey);
  document.addEventListener("keyup", ahKeyUp);
  runLoop(ahState, ahUpdate, ahDraw);
}

function ahStart() {
  hideOverlay("ah");
  startCountdown(executeAhStart);
}
function ahKey(e) {
  if (ahState) ahState.keys[keyName(e)] = true;
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key))
    e.preventDefault();
}
function ahKeyUp(e) {
  if (ahState) ahState.keys[keyName(e)] = false;
}
function ahUpdate() {
  const st = ahState,
    ks = st.keys,
    S = st.SPEED;
  if (ks["w"]) st.m1.y = Math.max(st.m1.r, st.m1.y - S);
  if (ks["s"]) st.m1.y = Math.min(st.H - st.m1.r, st.m1.y + S);
  if (ks["a"]) st.m1.x = Math.max(st.m1.r, st.m1.x - S);
  if (ks["d"]) st.m1.x = Math.min(st.W / 2 - st.m1.r, st.m1.x + S);

  if (isSinglePlayer) {
    let speedMult = 0.5;
    let maxWiggle = 45;
    if (aiDifficulty === "medium") {
      speedMult = 0.75;
      maxWiggle = 20;
    } else if (aiDifficulty === "hard") {
      speedMult = 0.95;
      maxWiggle = 2;
    }

    if (st.still === 20) st.retreat = 45;
    const retreating = st.retreat > 0;
    if (retreating) st.retreat--;
    const targetY = retreating ? st.H / 2 : st.puck.y;
    let targetX = retreating ? st.W - 170 : st.W - 70;
    if (st.puck.x > st.W / 2 && !retreating) {
      targetX = aiDifficulty === "hard" ? st.puck.x + 15 : st.puck.x + 5;
    }

    const errorY = Math.sin(performance.now() / 300) * maxWiggle;
    if (st.m2.y < targetY + errorY - 8)
      st.m2.y = Math.min(st.H - st.m2.r, st.m2.y + S * speedMult);
    else if (st.m2.y > targetY + errorY + 8)
      st.m2.y = Math.max(st.m2.r, st.m2.y - S * speedMult);

    if (st.puck.x > st.W / 2) {
      if (st.m2.x < targetX - 5)
        st.m2.x = Math.min(st.W - st.m2.r, st.m2.x + S * speedMult * 0.85);
      else if (st.m2.x > targetX + 5)
        st.m2.x = Math.max(st.W / 2 + st.m2.r, st.m2.x - S * speedMult * 0.85);
    } else {
      if (st.m2.x > st.W - 80) st.m2.x -= S * 0.4;
      else if (st.m2.x < st.W - 80) st.m2.x += S * 0.4;
    }
  } else {
    if (ks["ArrowUp"]) st.m2.y = Math.max(st.m2.r, st.m2.y - S);
    if (ks["ArrowDown"]) st.m2.y = Math.min(st.H - st.m2.r, st.m2.y + S);
    if (ks["ArrowLeft"]) st.m2.x = Math.max(st.W / 2 + st.m2.r, st.m2.x - S);
    if (ks["ArrowRight"]) st.m2.x = Math.min(st.W - st.m2.r, st.m2.x + S);
  }

  st.m1.vx = st.m1.x - st.m1.prevX;
  st.m1.vy = st.m1.y - st.m1.prevY;
  st.m2.vx = st.m2.x - st.m2.prevX;
  st.m2.vy = st.m2.y - st.m2.prevY;

  st.m1.prevX = st.m1.x;
  st.m1.prevY = st.m1.y;
  st.m2.prevX = st.m2.x;
  st.m2.prevY = st.m2.y;

  st.puck.trail.push({ x: st.puck.x, y: st.puck.y });
  if (st.puck.trail.length > 8) st.puck.trail.shift();
  st.puck.x += st.puck.vx;
  st.puck.y += st.puck.vy;

  st.puck.x = Math.max(st.puck.r, Math.min(st.W - st.puck.r, st.puck.x));
  st.puck.y = Math.max(st.puck.r, Math.min(st.H - st.puck.r, st.puck.y));

  const gT = (st.H - st.goalH) / 2,
    gB = gT + st.goalH;
  if (st.puck.y - st.puck.r <= 0) {
    st.puck.y = st.puck.r;
    st.puck.vy = Math.abs(st.puck.vy);
    synth.play("hit");
  }
  if (st.puck.y + st.puck.r >= st.H) {
    st.puck.y = st.H - st.puck.r;
    st.puck.vy = -Math.abs(st.puck.vy);
    synth.play("hit");
  }
  if (st.puck.x - st.puck.r <= 0) {
    if (st.puck.y >= gT && st.puck.y <= gB) {
      ahScore(2);
      return;
    }
    st.puck.x = st.puck.r;
    st.puck.vx = Math.abs(st.puck.vx);
    synth.play("hit");
  }
  if (st.puck.x + st.puck.r >= st.W) {
    if (st.puck.y >= gT && st.puck.y <= gB) {
      ahScore(1);
      return;
    }
    st.puck.x = st.W - st.puck.r;
    st.puck.vx = -Math.abs(st.puck.vx);
    synth.play("hit");
  }
  st.puck.vx *= 0.9995;
  st.puck.vy *= 0.9995;
  const spd = Math.sqrt(st.puck.vx ** 2 + st.puck.vy ** 2);
  if (spd > 13) {
    st.puck.vx = (st.puck.vx / spd) * 13;
    st.puck.vy = (st.puck.vy / spd) * 13;
  }
  if (spd < 1.5 && spd > 0) {
    st.puck.vx = (st.puck.vx / spd) * 1.5;
    st.puck.vy = (st.puck.vy / spd) * 1.5;
  }
  ahHit(st.m1);
  ahHit(st.m2);

  // Krążek zablokowany w rogu lub przy bandzie wraca na środek
  const last = st.puck.trail[st.puck.trail.length - 1];
  st.still = Math.hypot(st.puck.x - last.x, st.puck.y - last.y) < 0.5 ? st.still + 1 : 0;
  if (st.still > 75) {
    Object.assign(st.puck, { x: st.W / 2, y: st.H / 2, vx: 0, vy: Math.random() < 0.5 ? 4 : -4, trail: [] });
    st.still = 0;
  }
}
function ahHit(m) {
  const p = ahState.puck,
    dx = p.x - m.x,
    dy = p.y - m.y,
    d = Math.sqrt(dx * dx + dy * dy),
    md = p.r + m.r;
  if (d < md && d > 0) {
    synth.play("hit");
    const nx = dx / d,
      ny = dy / d;
    p.x = m.x + nx * md;
    p.y = m.y + ny * md;
    p.x = Math.max(p.r, Math.min(ahState.W - p.r, p.x));
    p.y = Math.max(p.r, Math.min(ahState.H - p.r, p.y));

    const rvx = p.vx - m.vx;
    const rvy = p.vy - m.vy;
    const velAlongNormal = rvx * nx + rvy * ny;
    if (velAlongNormal < 0) {
      const restitution = 0.95;
      let impulse = -(1 + restitution) * velAlongNormal;
      p.vx += impulse * nx;
      p.vy += impulse * ny;
    }
    p.vx += m.vx * 0.55;
    p.vy += m.vy * 0.55;

    if (Math.abs(p.vx) + Math.abs(p.vy) > 14) triggerShake("ah-arena");
  }
}
function ahScore(player) {
  const st = ahState;
  st.running = false;
  document.removeEventListener("keydown", ahKey);
  document.removeEventListener("keyup", ahKeyUp);
  if (player === 1) {
    st.m1.score++;
    $("ah-s1").textContent = st.m1.score;
    if (st.m1.score >= 5) unlockAchievement("hockey_pro");
  } else {
    st.m2.score++;
    $("ah-s2").textContent = st.m2.score;
  }
  if (st.m1.score >= 7 || st.m2.score >= 7) {
    const winner = st.m1.score >= 7 ? 1 : 2;
    showOverlay("ah", t("wins", getPlayerName(winner)), t("again"));
    finishGame(winner);
  } else {
    synth.play("score");
    showOverlay("ah", t("goal", getPlayerName(player)), t("next"));
  }
}
function drawRink(ctx, w, h, goalH) {
  const top = (h - goalH) / 2;
  ctx.fillStyle = ICE_COLOR;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "#c4473a";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(w / 2, 0);
  ctx.lineTo(w / 2, h);
  ctx.stroke();
  ctx.strokeStyle = "#5f93b8";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, 60, 0, Math.PI * 2);
  ctx.stroke();
  [[0, P1_COLOR], [w - 14, P2_COLOR]].forEach(([x, color]) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, top, 14, goalH);
  });
}
function ahDraw() {
  const st = ahState,
    ctx = $("ah-canvas").getContext("2d");
  drawRink(ctx, st.W, st.H, st.goalH);
  st.puck.trail.forEach((t, i) => {
    const a = (i / st.puck.trail.length) * 0.2,
      r = st.puck.r * (i / st.puck.trail.length) * 0.7;
    ctx.fillStyle = `rgba(35,41,45,${a})`;
    ctx.beginPath();
    ctx.arc(t.x, t.y, r, 0, Math.PI * 2);
    ctx.fill();
  });
  ahDrawMallet(ctx, st.m1);
  ahDrawMallet(ctx, st.m2);
  ctx.fillStyle = "#23292d";
  ctx.beginPath();
  ctx.arc(st.puck.x, st.puck.y, st.puck.r, 0, Math.PI * 2);
  ctx.fill();
}
function ahDrawMallet(ctx, m) {
  ctx.fillStyle = m.color;
  ctx.beginPath();
  ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(m.x, m.y, m.r * 0.5, 0, Math.PI * 2);
  ctx.stroke();
}
function ahDrawStatic() {
  drawRink($("ah-canvas").getContext("2d"), 700, 500, 140);
}
function ahStop() {
  document.removeEventListener("keydown", ahKey);
  document.removeEventListener("keyup", ahKeyUp);
  if (ahState) ahState.running = false;
}

/* ====================================================================
   8. MEMO / MEMORY CARDS
   ==================================================================== */
const MEMO_EMOJIS = [
  "🎮",
  "🚀",
  "⭐",
  "🌈",
  "🎵",
  "🔥",
  "💎",
  "🌙",
  "🦊",
  "🐉",
  "🎭",
  "🏆",
  "🌺",
  "🎪",
  "🦋",
  "🎯",
];
let memoState;
function memoInit() {
  const pairs = MEMO_EMOJIS.slice(0, memoPairCount),
    deck = [...pairs, ...pairs];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  memoState = {
    cards: deck.map((e, i) => ({
      id: i,
      emoji: e,
      flipped: false,
      matched: false,
    })),
    current: 1,
    flipped: [],
    scores: [0, 0],
    streaks: [0, 0],
    seen: new Map(),
    locked: false,
    total: memoPairCount,
  };
  const boardEl = $("memo-board");
  if (boardEl) boardEl.classList.toggle("memo-large", memoPairCount === 12);
  $("memo-s1").textContent = 0;
  $("memo-s2").textContent = 0;
  memoUpdateStatus();
  memoRender();
}
function memoRender() {
  const el = $("memo-board");
  el.textContent = "";
  const st = memoState;
  st.cards.forEach((card, i) => {
    const div = document.createElement("div");
    div.className = "memo-card";
    if (card.flipped || card.matched) div.classList.add("flipped");
    if (card.matched) div.classList.add("matched");

    const inner = document.createElement("div");
    inner.className = "memo-inner";
    const front = document.createElement("div");
    front.className = "memo-front";
    front.textContent = "?";
    const back = document.createElement("div");
    back.className = "memo-back";
    back.textContent = card.emoji;
    inner.appendChild(front);
    inner.appendChild(back);
    div.appendChild(inner);

    if (!card.flipped && !card.matched && !st.locked) {
      div.onclick = () => {
        if (isSinglePlayer && st.current === 2) return;
        memoFlip(i);
      };
      }
    el.appendChild(div);
  });
  $("memo-p1")
    .classList.toggle("active", st.current === 1);
  $("memo-p2")
    .classList.toggle("active", st.current === 2);
}
function memoFlip(i) {
  const st = memoState;
  if (
    st.locked ||
    st.cards[i].flipped ||
    st.cards[i].matched ||
    st.flipped.length >= 2
  )
    return;
  const sid = gameSessionId;
  synth.play("click");
  st.cards[i].flipped = true;
  st.seen.set(i, st.cards[i].emoji);
  st.flipped.push(i);
  memoRender();
  if (st.flipped.length === 2) {
    st.locked = true;
    const [a, b] = st.flipped;
    setTimeout(() => {
      if (sid !== gameSessionId) return;
      if (st.cards[a].emoji === st.cards[b].emoji) {
        synth.play("score");
        st.cards[a].matched = true;
        st.cards[b].matched = true;
        st.seen.delete(a);
        st.seen.delete(b);
        st.scores[st.current - 1]++;
        st.streaks[st.current - 1]++;
        if (st.current === 1 && st.streaks[0] >= 3) {
          unlockAchievement("memo_pair");
        }
        $(`memo-s${st.current}`).textContent =
          st.scores[st.current - 1];
        st.flipped = [];
        st.locked = false;
        if (st.scores[0] + st.scores[1] === st.total) {
          const w =
            st.scores[0] > st.scores[1]
              ? 1
              : st.scores[1] > st.scores[0]
                ? 2
                : 0;
          $("memo-status").textContent = w
            ? t("wins", getPlayerName(w))
            : t("draw");
          if (w) {
            finishGame(w);
          } else {
            synth.play("draw");
          }
          memoRender();
          return;
        }
        memoUpdateStatus();
        memoRender();
        if (isSinglePlayer && st.current === 2) {
          setTimeout(() => {
            if (sid === gameSessionId) memoAIPlay();
          }, 500);
        }
      } else {
        st.cards[a].flipped = false;
        st.cards[b].flipped = false;
        st.streaks[st.current - 1] = 0;
        st.flipped = [];
        st.locked = false;
        st.current = st.current === 1 ? 2 : 1;
        memoUpdateStatus();
        memoRender();
        if (isSinglePlayer && st.current === 2) {
          setTimeout(() => {
            if (sid === gameSessionId) memoAIPlay();
          }, 500);
        }
      }
    }, 950);
  }
}
function memoAIPlay() {
  const st = memoState;
  if (st.current !== 2 || st.locked || st.scores[0] + st.scores[1] === st.total)
    return;
  const sid = gameSessionId;
  const unflipped = [];
  st.cards.forEach((c, i) => {
    if (!c.matched && !c.flipped) unflipped.push(i);
  });
  if (unflipped.length < 2) return;

  let memoryChance = 0.35;
  if (aiDifficulty === "medium") memoryChance = 0.7;
  else if (aiDifficulty === "hard") memoryChance = 1.0;

  let pickA = -1,
    pickB = -1;

  // Fair memory: look for a known pair among previously seen cards
  if (Math.random() < memoryChance) {
    const byEmoji = new Map();
    for (const idx of unflipped) {
      if (st.seen.has(idx)) {
        const em = st.seen.get(idx);
        if (byEmoji.has(em)) {
          pickA = byEmoji.get(em);
          pickB = idx;
          break;
        }
        byEmoji.set(em, idx);
      }
    }
  }

  if (pickA === -1) {
    const unseen = unflipped.filter((i) => !st.seen.has(i));
    const pool = unseen.length > 0 ? unseen : unflipped;
    pickA = pool[Math.floor(Math.random() * pool.length)];
  }

  memoFlip(pickA);

  setTimeout(() => {
    if (sid !== gameSessionId || st.current !== 2) return;
    const remaining = unflipped.filter((i) => i !== pickA && !st.cards[i].matched && !st.cards[i].flipped);
    if (remaining.length === 0) return;

    if (pickB === -1 && Math.random() < memoryChance) {
      const targetEmoji = st.cards[pickA].emoji;
      for (const idx of remaining) {
        if (st.seen.get(idx) === targetEmoji) {
          pickB = idx;
          break;
        }
      }
    }
    if (pickB === -1 || !remaining.includes(pickB)) {
      pickB = remaining[Math.floor(Math.random() * remaining.length)];
    }
    memoFlip(pickB);
  }, 600);
}

function memoUpdateStatus() {
  $("memo-status").textContent =
    t("memoTurn", getPlayerName(memoState.current));
}
function memoReset() {
  gameSessionId++;
  memoInit();
}
