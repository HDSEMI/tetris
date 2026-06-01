import {
  BOARD_HEIGHT,
  BOARD_WIDTH,
  COLORS,
  TetrisGame,
} from "./game/tetrisLogic.js";
import { createGameSession, createHighScoreStore } from "./game/session.js";

const PREVIEW_SHAPES = {
  I: [
    [0, 1],
    [1, 1],
    [2, 1],
    [3, 1],
  ],
  J: [
    [0, 0],
    [0, 1],
    [1, 1],
    [2, 1],
  ],
  L: [
    [2, 0],
    [0, 1],
    [1, 1],
    [2, 1],
  ],
  O: [
    [1, 0],
    [2, 0],
    [1, 1],
    [2, 1],
  ],
  S: [
    [1, 0],
    [2, 0],
    [0, 1],
    [1, 1],
  ],
  T: [
    [1, 0],
    [0, 1],
    [1, 1],
    [2, 1],
  ],
  Z: [
    [0, 0],
    [1, 0],
    [1, 1],
    [2, 1],
  ],
};

const FALLBACK_COLORS = {
  I: "#31e8ff",
  J: "#5d71ff",
  L: "#ff8d2a",
  O: "#ffe45c",
  S: "#77e75f",
  T: "#b06cff",
  Z: "#ff4f86",
  ghost: "rgba(117, 241, 255, 0.28)",
};

const palette = { ...COLORS, ...FALLBACK_COLORS };

const boardCanvas = document.querySelector("#board");
const boardContext = boardCanvas.getContext("2d");
const nextCanvas = document.querySelector("#next");
const nextContext = nextCanvas.getContext("2d");
const holdCanvas = document.querySelector("#hold");
const holdContext = holdCanvas.getContext("2d");

const elements = {
  overlay: document.querySelector("#overlay"),
  overlayKicker: document.querySelector("#overlay-kicker"),
  overlayTitle: document.querySelector("#overlay-title"),
  overlayCopy: document.querySelector("#overlay-copy"),
  status: document.querySelector("#status-pill"),
  score: document.querySelector("#score"),
  level: document.querySelector("#level"),
  lines: document.querySelector("#lines"),
  combo: document.querySelector("#combo"),
  start: document.querySelector("#start"),
  pause: document.querySelector("#pause"),
  reset: document.querySelector("#reset"),
  clearScores: document.querySelector("#clear-scores"),
  highScores: document.querySelector("#high-scores"),
};

const game = new TetrisGame();
const session = createGameSession();
const highScores = createHighScoreStore();

let lastFrame = 0;
let dropAccumulator = 0;
let animationFrame = 0;

function formatNumber(value) {
  return new Intl.NumberFormat("fr-FR").format(value);
}

function setupCanvas(canvas, context) {
  const rect = canvas.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.max(1, Math.floor(rect.width * ratio));
  canvas.height = Math.max(1, Math.floor(rect.height * ratio));
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function resizeCanvases() {
  setupCanvas(boardCanvas, boardContext);
  setupCanvas(nextCanvas, nextContext);
  setupCanvas(holdCanvas, holdContext);
  render();
}

function getPieceType(piece) {
  if (!piece) return null;
  if (typeof piece === "string") return piece;
  return piece.type || piece.name || null;
}

function normalizeOutcome(outcome) {
  if (!outcome || typeof outcome !== "object") {
    return { linesCleared: 0, gameOver: game.isGameOver?.() ?? false };
  }

  return {
    distance: Number(outcome.distance || 0),
    linesCleared: Number(outcome.linesCleared || outcome.clearedLines || 0),
    gameOver: Boolean(outcome.gameOver || game.isGameOver?.()),
  };
}

function applyOutcome(rawOutcome) {
  const outcome = normalizeOutcome(rawOutcome);

  if (outcome.linesCleared > 0) {
    session.addLineClear(outcome.linesCleared);
  } else if (rawOutcome && typeof rawOutcome === "object" && "linesCleared" in rawOutcome) {
    session.addLineClear(0);
  }

  if (outcome.gameOver) {
    finishGame();
  }
}

function startGame() {
  if (session.status === "playing") return;

  if (session.status === "paused") {
    session.resume();
    lastFrame = performance.now();
    updateOverlay();
    render();
    return;
  }

  if (session.status === "gameOver" || session.status === "idle") {
    game.reset();
    session.reset();
  }

  session.start();
  dropAccumulator = 0;
  lastFrame = performance.now();
  updateOverlay();
  render();
}

function togglePause() {
  if (session.status === "playing") {
    session.pause();
  } else if (session.status === "paused") {
    session.resume();
    lastFrame = performance.now();
  }

  updateOverlay();
  render();
}

function resetGame() {
  game.reset();
  session.reset();
  dropAccumulator = 0;
  updateOverlay();
  render();
}

function finishGame() {
  if (session.status === "gameOver") return;

  session.end();
  highScores.maybeAdd({
    score: session.score,
    level: session.level,
    lines: session.lines,
    date: new Date().toISOString(),
  });
  updateHighScores();
  updateOverlay();
}

function performAction(action) {
  if (action === "start") {
    startGame();
    return;
  }

  if (action === "pause") {
    togglePause();
    return;
  }

  if (action === "reset") {
    resetGame();
    return;
  }

  if (session.status !== "playing") return;

  if (action === "left") game.move(-1);
  if (action === "right") game.move(1);
  if (action === "rotate") game.rotate(1);
  if (action === "hold") game.hold();

  if (action === "down") {
    const outcome = game.softDrop();
    const cells = typeof outcome === "number" ? outcome : Number(outcome?.distance || 0);
    session.addSoftDrop(cells);
    applyOutcome(outcome);
  }

  if (action === "drop") {
    const outcome = game.hardDrop();
    const cells = typeof outcome === "number" ? outcome : Number(outcome?.distance || 0);
    session.addHardDrop(cells);
    applyOutcome(typeof outcome === "number" ? game.tick() : outcome);
  }

  render();
}

function updateOverlay() {
  const status = session.status;
  elements.overlay.classList.toggle("is-visible", status !== "playing");
  elements.status.textContent =
    status === "playing"
      ? "Playing"
      : status === "paused"
        ? "Pause"
        : status === "gameOver"
          ? "Game over"
          : "Pret";

  if (status === "idle") {
    elements.overlayKicker.textContent = "Pret";
    elements.overlayTitle.textContent = "Tetris DX";
    elements.overlayCopy.textContent = "La cartouche est prete.";
  }

  if (status === "paused") {
    elements.overlayKicker.textContent = "Pause";
    elements.overlayTitle.textContent = "Respire";
    elements.overlayCopy.textContent = "La partie est suspendue.";
  }

  if (status === "gameOver") {
    elements.overlayKicker.textContent = `Score ${formatNumber(session.score)}`;
    elements.overlayTitle.textContent = "Game over";
    elements.overlayCopy.textContent = "Relance une cartouche.";
  }

  elements.start.textContent =
    status === "playing" ? "Playing" : status === "paused" ? "Resume" : "Start";
  elements.pause.textContent = status === "paused" ? "Resume" : "Pause";
}

function updateStats() {
  elements.score.textContent = formatNumber(session.score);
  elements.level.textContent = String(session.level);
  elements.lines.textContent = String(session.lines);
  elements.combo.textContent = String(Math.max(0, session.combo));
}

function updateHighScores() {
  const scores = highScores.getAll();
  elements.highScores.innerHTML = "";

  if (!scores.length) {
    const item = document.createElement("li");
    item.className = "empty-score";
    item.textContent = "Aucun score";
    elements.highScores.append(item);
    return;
  }

  for (const score of scores.slice(0, 5)) {
    const item = document.createElement("li");
    const value = document.createElement("strong");
    const details = document.createElement("span");
    value.textContent = formatNumber(score.score);
    details.textContent = `Niv. ${score.level} / ${score.lines} lignes`;
    item.append(value, details);
    elements.highScores.append(item);
  }
}

function drawCell(context, x, y, size, type, options = {}) {
  const color = options.ghost ? palette.ghost : palette[type] || "#f5f7fb";
  const inset = Math.max(1, size * 0.06);
  context.fillStyle = color;
  context.fillRect(x + inset, y + inset, size - inset * 2, size - inset * 2);

  if (!options.ghost) {
    const shine = context.createLinearGradient(x, y, x + size, y + size);
    shine.addColorStop(0, "rgba(255, 255, 255, 0.42)");
    shine.addColorStop(0.48, "rgba(255, 255, 255, 0.04)");
    shine.addColorStop(1, "rgba(0, 0, 0, 0.34)");
    context.fillStyle = shine;
    context.fillRect(x + inset, y + inset, size - inset * 2, size - inset * 2);
    context.strokeStyle = "rgba(230, 242, 255, 0.32)";
    context.lineWidth = 1;
    context.strokeRect(x + inset + 0.5, y + inset + 0.5, size - inset * 2 - 1, size - inset * 2 - 1);
  }
}

function drawBoard() {
  const width = boardCanvas.clientWidth;
  const height = boardCanvas.clientHeight;
  const cell = Math.min(width / BOARD_WIDTH, height / BOARD_HEIGHT);
  const offsetX = (width - cell * BOARD_WIDTH) / 2;
  const offsetY = (height - cell * BOARD_HEIGHT) / 2;

  boardContext.clearRect(0, 0, width, height);
  boardContext.fillStyle = "#101451";
  boardContext.fillRect(0, 0, width, height);

  boardContext.strokeStyle = "rgba(77, 99, 205, 0.36)";
  boardContext.lineWidth = 1;
  for (let x = 0; x <= BOARD_WIDTH; x += 1) {
    const px = offsetX + x * cell;
    boardContext.beginPath();
    boardContext.moveTo(px, offsetY);
    boardContext.lineTo(px, offsetY + BOARD_HEIGHT * cell);
    boardContext.stroke();
  }
  for (let y = 0; y <= BOARD_HEIGHT; y += 1) {
    const py = offsetY + y * cell;
    boardContext.beginPath();
    boardContext.moveTo(offsetX, py);
    boardContext.lineTo(offsetX + BOARD_WIDTH * cell, py);
    boardContext.stroke();
  }

  const board = game.getBoard();
  for (let y = 0; y < BOARD_HEIGHT; y += 1) {
    for (let x = 0; x < BOARD_WIDTH; x += 1) {
      const type = board[y]?.[x];
      if (type) drawCell(boardContext, offsetX + x * cell, offsetY + y * cell, cell, type);
    }
  }

  for (const cellData of game.getGhostCells()) {
    drawCell(
      boardContext,
      offsetX + cellData.x * cell,
      offsetY + cellData.y * cell,
      cell,
      cellData.type,
      { ghost: true },
    );
  }

  for (const cellData of game.getActiveCells()) {
    drawCell(
      boardContext,
      offsetX + cellData.x * cell,
      offsetY + cellData.y * cell,
      cell,
      cellData.type,
    );
  }
}

function drawPreviewPiece(context, piece, x, y, size) {
  const type = getPieceType(piece);
  if (!type) return;

  const cells = piece?.cells || PREVIEW_SHAPES[type] || [];
  for (const [cellX, cellY] of cells) {
    drawCell(context, x + cellX * size, y + cellY * size, size, type);
  }
}

function drawPreview() {
  const width = nextCanvas.clientWidth;
  const height = nextCanvas.clientHeight;
  nextContext.clearRect(0, 0, width, height);
  nextContext.fillStyle = "rgba(255, 255, 255, 0.04)";
  nextContext.fillRect(0, 0, width, height);

  const queue = game.getNextQueue(3);
  const size = Math.min(width / 6, height / 11);
  queue.forEach((piece, index) => {
    drawPreviewPiece(nextContext, piece, width * 0.24, 12 + index * size * 3.1, size);
  });

  const holdWidth = holdCanvas.clientWidth;
  const holdHeight = holdCanvas.clientHeight;
  holdContext.clearRect(0, 0, holdWidth, holdHeight);
  holdContext.fillStyle = "rgba(255, 255, 255, 0.04)";
  holdContext.fillRect(0, 0, holdWidth, holdHeight);
  drawPreviewPiece(holdContext, game.getHoldPiece(), holdWidth * 0.24, holdHeight * 0.28, size);
}

function render() {
  updateStats();
  updateOverlay();
  drawBoard();
  drawPreview();
}

function frame(now) {
  const delta = Math.min(80, now - lastFrame);
  lastFrame = now;

  if (session.status === "playing") {
    dropAccumulator += delta;
    const interval = session.getDropInterval();

    while (dropAccumulator >= interval && session.status === "playing") {
      dropAccumulator -= interval;
      applyOutcome(game.tick());
    }

    render();
  }

  animationFrame = requestAnimationFrame(frame);
}

function bindEvents() {
  elements.start.addEventListener("click", () => performAction("start"));
  elements.pause.addEventListener("click", () => performAction("pause"));
  elements.reset.addEventListener("click", () => performAction("reset"));
  elements.clearScores.addEventListener("click", () => {
    highScores.clear();
    updateHighScores();
  });

  document.addEventListener("keydown", (event) => {
    const actions = {
      ArrowLeft: "left",
      ArrowRight: "right",
      ArrowUp: "rotate",
      ArrowDown: "down",
      Space: session.status === "idle" || session.status === "gameOver" ? "start" : "drop",
      KeyC: "hold",
      KeyP: "pause",
      Escape: "pause",
    };
    const action = actions[event.code];
    if (!action) return;

    event.preventDefault();
    performAction(action);
  });

  document.querySelectorAll("[data-action]").forEach((button) => {
    button.addEventListener("click", () => performAction(button.dataset.action));
  });

  window.addEventListener("resize", resizeCanvases);
}

bindEvents();
updateHighScores();
resetGame();
resizeCanvases();
cancelAnimationFrame(animationFrame);
animationFrame = requestAnimationFrame((time) => {
  lastFrame = time;
  frame(time);
});
