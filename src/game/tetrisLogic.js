export const BOARD_WIDTH = 10;
export const BOARD_HEIGHT = 20;

export const CELL_TYPES = Object.freeze({
  I: "I",
  O: "O",
  T: "T",
  S: "S",
  Z: "Z",
  J: "J",
  L: "L",
});

export const COLORS = Object.freeze({
  I: "#22d3ee",
  O: "#facc15",
  T: "#c084fc",
  S: "#4ade80",
  Z: "#fb7185",
  J: "#60a5fa",
  L: "#fb923c",
});

const PIECE_TYPES = Object.freeze(Object.values(CELL_TYPES));
const SPAWN_X = Math.floor(BOARD_WIDTH / 2) - 2;
const SPAWN_Y = -1;
const LINE_SCORES = Object.freeze([0, 100, 300, 500, 800]);
const WALL_KICKS = Object.freeze([
  { x: 0, y: 0 },
  { x: 1, y: 0 },
  { x: -1, y: 0 },
  { x: 2, y: 0 },
  { x: -2, y: 0 },
  { x: 0, y: -1 },
  { x: 0, y: 1 },
]);

const SHAPES = Object.freeze({
  I: Object.freeze([
    Object.freeze([
      { x: 0, y: 1 },
      { x: 1, y: 1 },
      { x: 2, y: 1 },
      { x: 3, y: 1 },
    ]),
    Object.freeze([
      { x: 2, y: 0 },
      { x: 2, y: 1 },
      { x: 2, y: 2 },
      { x: 2, y: 3 },
    ]),
    Object.freeze([
      { x: 0, y: 2 },
      { x: 1, y: 2 },
      { x: 2, y: 2 },
      { x: 3, y: 2 },
    ]),
    Object.freeze([
      { x: 1, y: 0 },
      { x: 1, y: 1 },
      { x: 1, y: 2 },
      { x: 1, y: 3 },
    ]),
  ]),
  O: Object.freeze([
    Object.freeze([
      { x: 1, y: 0 },
      { x: 2, y: 0 },
      { x: 1, y: 1 },
      { x: 2, y: 1 },
    ]),
    Object.freeze([
      { x: 1, y: 0 },
      { x: 2, y: 0 },
      { x: 1, y: 1 },
      { x: 2, y: 1 },
    ]),
    Object.freeze([
      { x: 1, y: 0 },
      { x: 2, y: 0 },
      { x: 1, y: 1 },
      { x: 2, y: 1 },
    ]),
    Object.freeze([
      { x: 1, y: 0 },
      { x: 2, y: 0 },
      { x: 1, y: 1 },
      { x: 2, y: 1 },
    ]),
  ]),
  T: Object.freeze([
    Object.freeze([
      { x: 1, y: 0 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
      { x: 2, y: 1 },
    ]),
    Object.freeze([
      { x: 1, y: 0 },
      { x: 1, y: 1 },
      { x: 2, y: 1 },
      { x: 1, y: 2 },
    ]),
    Object.freeze([
      { x: 0, y: 1 },
      { x: 1, y: 1 },
      { x: 2, y: 1 },
      { x: 1, y: 2 },
    ]),
    Object.freeze([
      { x: 1, y: 0 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
      { x: 1, y: 2 },
    ]),
  ]),
  S: Object.freeze([
    Object.freeze([
      { x: 1, y: 0 },
      { x: 2, y: 0 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
    ]),
    Object.freeze([
      { x: 1, y: 0 },
      { x: 1, y: 1 },
      { x: 2, y: 1 },
      { x: 2, y: 2 },
    ]),
    Object.freeze([
      { x: 1, y: 1 },
      { x: 2, y: 1 },
      { x: 0, y: 2 },
      { x: 1, y: 2 },
    ]),
    Object.freeze([
      { x: 0, y: 0 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
      { x: 1, y: 2 },
    ]),
  ]),
  Z: Object.freeze([
    Object.freeze([
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 1, y: 1 },
      { x: 2, y: 1 },
    ]),
    Object.freeze([
      { x: 2, y: 0 },
      { x: 1, y: 1 },
      { x: 2, y: 1 },
      { x: 1, y: 2 },
    ]),
    Object.freeze([
      { x: 0, y: 1 },
      { x: 1, y: 1 },
      { x: 1, y: 2 },
      { x: 2, y: 2 },
    ]),
    Object.freeze([
      { x: 1, y: 0 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
      { x: 0, y: 2 },
    ]),
  ]),
  J: Object.freeze([
    Object.freeze([
      { x: 0, y: 0 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
      { x: 2, y: 1 },
    ]),
    Object.freeze([
      { x: 1, y: 0 },
      { x: 2, y: 0 },
      { x: 1, y: 1 },
      { x: 1, y: 2 },
    ]),
    Object.freeze([
      { x: 0, y: 1 },
      { x: 1, y: 1 },
      { x: 2, y: 1 },
      { x: 2, y: 2 },
    ]),
    Object.freeze([
      { x: 1, y: 0 },
      { x: 1, y: 1 },
      { x: 0, y: 2 },
      { x: 1, y: 2 },
    ]),
  ]),
  L: Object.freeze([
    Object.freeze([
      { x: 2, y: 0 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
      { x: 2, y: 1 },
    ]),
    Object.freeze([
      { x: 1, y: 0 },
      { x: 1, y: 1 },
      { x: 1, y: 2 },
      { x: 2, y: 2 },
    ]),
    Object.freeze([
      { x: 0, y: 1 },
      { x: 1, y: 1 },
      { x: 2, y: 1 },
      { x: 0, y: 2 },
    ]),
    Object.freeze([
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 1, y: 1 },
      { x: 1, y: 2 },
    ]),
  ]),
});

function createEmptyBoard() {
  return Array.from({ length: BOARD_HEIGHT }, () => Array(BOARD_WIDTH).fill(null));
}

function cloneBoard(board) {
  return board.map((row) => row.slice());
}

function normalizeRandom(random) {
  return Math.min(0.999999999, Math.max(0, Number(random()) || 0));
}

function createBag(random) {
  const bag = PIECE_TYPES.slice();

  for (let i = bag.length - 1; i > 0; i -= 1) {
    const j = Math.floor(normalizeRandom(random) * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }

  return bag;
}

function createPiece(type) {
  return {
    type,
    rotation: 0,
    x: SPAWN_X,
    y: SPAWN_Y,
  };
}

function rotateIndex(rotation, direction) {
  return (rotation + Math.sign(direction || 1) + 4) % 4;
}

function getPieceCells(piece) {
  return SHAPES[piece.type][piece.rotation].map((cell) => ({
    x: piece.x + cell.x,
    y: piece.y + cell.y,
    type: piece.type,
  }));
}

function isValidPosition(board, piece) {
  return getPieceCells(piece).every((cell) => {
    if (cell.x < 0 || cell.x >= BOARD_WIDTH || cell.y >= BOARD_HEIGHT) {
      return false;
    }

    return cell.y < 0 || board[cell.y][cell.x] === null;
  });
}

function ensureQueue(queue, random, minLength = 7) {
  const nextQueue = queue.slice();

  while (nextQueue.length < minLength) {
    nextQueue.push(...createBag(random));
  }

  return nextQueue;
}

function takeNextPiece(queue, random) {
  const preparedQueue = ensureQueue(queue, random);
  const [type, ...rest] = preparedQueue;

  return {
    piece: createPiece(type),
    queue: ensureQueue(rest, random),
  };
}

function placePiece(board, piece) {
  const nextBoard = cloneBoard(board);
  let overflowedTop = false;

  for (const cell of getPieceCells(piece)) {
    if (cell.y < 0) {
      overflowedTop = true;
    } else if (cell.y < BOARD_HEIGHT && cell.x >= 0 && cell.x < BOARD_WIDTH) {
      nextBoard[cell.y][cell.x] = piece.type;
    }
  }

  return { board: nextBoard, overflowedTop };
}

function clearFullLines(board) {
  const remainingRows = board.filter((row) => row.some((cell) => cell === null));
  const linesCleared = BOARD_HEIGHT - remainingRows.length;
  const emptyRows = Array.from({ length: linesCleared }, () => Array(BOARD_WIDTH).fill(null));

  return {
    board: emptyRows.concat(remainingRows),
    linesCleared,
  };
}

export class TetrisGame {
  constructor({ random = Math.random } = {}) {
    this.random = random;
    this.reset();
  }

  reset() {
    this.board = createEmptyBoard();
    this.nextQueue = [];
    this.holdPiece = null;
    this.canHold = true;
    this.gameOver = false;
    this.score = 0;
    this.lines = 0;
    this.level = 1;

    this.spawnNextPiece();
    return this;
  }

  move(dx) {
    if (this.gameOver || !this.activePiece || dx === 0) {
      return false;
    }

    const candidate = { ...this.activePiece, x: this.activePiece.x + dx };

    if (!isValidPosition(this.board, candidate)) {
      return false;
    }

    this.activePiece = candidate;
    return true;
  }

  rotate(direction = 1) {
    if (this.gameOver || !this.activePiece) {
      return false;
    }

    const rotation = rotateIndex(this.activePiece.rotation, direction);

    for (const kick of WALL_KICKS) {
      const candidate = {
        ...this.activePiece,
        rotation,
        x: this.activePiece.x + kick.x,
        y: this.activePiece.y + kick.y,
      };

      if (isValidPosition(this.board, candidate)) {
        this.activePiece = candidate;
        return true;
      }
    }

    return false;
  }

  softDrop() {
    if (this.gameOver || !this.activePiece) {
      return 0;
    }

    const candidate = { ...this.activePiece, y: this.activePiece.y + 1 };

    if (!isValidPosition(this.board, candidate)) {
      return 0;
    }

    this.activePiece = candidate;
    this.score += 1;
    return 1;
  }

  hardDrop() {
    if (this.gameOver || !this.activePiece) {
      return 0;
    }

    const distance = this.getDropDistance();
    this.activePiece = { ...this.activePiece, y: this.activePiece.y + distance };
    this.score += distance * 2;
    return distance;
  }

  hold() {
    if (this.gameOver || !this.activePiece || !this.canHold) {
      return false;
    }

    const currentType = this.activePiece.type;

    if (this.holdPiece === null) {
      this.holdPiece = currentType;
      this.spawnNextPiece(false);
    } else {
      const swappedType = this.holdPiece;
      this.holdPiece = currentType;
      this.activePiece = createPiece(swappedType);

      if (!isValidPosition(this.board, this.activePiece)) {
        this.activePiece = null;
        this.gameOver = true;
      }
    }

    this.canHold = false;
    return !this.gameOver;
  }

  tick() {
    if (this.gameOver || !this.activePiece) {
      return { linesCleared: 0, gameOver: this.gameOver };
    }

    const candidate = { ...this.activePiece, y: this.activePiece.y + 1 };

    if (isValidPosition(this.board, candidate)) {
      this.activePiece = candidate;
      return { linesCleared: 0, gameOver: false };
    }

    return this.lockActivePiece();
  }

  getBoard() {
    const board = cloneBoard(this.board);

    if (!this.activePiece) {
      return board;
    }

    for (const cell of getPieceCells(this.activePiece)) {
      if (cell.y >= 0 && cell.y < BOARD_HEIGHT) {
        board[cell.y][cell.x] = cell.type;
      }
    }

    return board;
  }

  getActiveCells() {
    if (!this.activePiece) {
      return [];
    }

    return getPieceCells(this.activePiece);
  }

  getGhostCells() {
    if (!this.activePiece) {
      return [];
    }

    const ghostPiece = {
      ...this.activePiece,
      y: this.activePiece.y + this.getDropDistance(),
    };

    return getPieceCells(ghostPiece);
  }

  getNextQueue(count = 3) {
    return this.nextQueue.slice(0, count);
  }

  getHoldPiece() {
    return this.holdPiece;
  }

  isGameOver() {
    return this.gameOver;
  }

  spawnNextPiece(canHoldAfterSpawn = true) {
    const next = takeNextPiece(this.nextQueue, this.random);
    this.activePiece = next.piece;
    this.nextQueue = next.queue;
    this.canHold = canHoldAfterSpawn;

    if (!isValidPosition(this.board, this.activePiece)) {
      this.activePiece = null;
      this.gameOver = true;
    }
  }

  lockActivePiece() {
    if (!this.activePiece) {
      return { linesCleared: 0, gameOver: this.gameOver };
    }

    const placed = placePiece(this.board, this.activePiece);
    this.board = placed.board;
    this.activePiece = null;

    if (placed.overflowedTop) {
      this.gameOver = true;
      return { linesCleared: 0, gameOver: true };
    }

    const cleared = clearFullLines(this.board);
    this.board = cleared.board;
    this.lines += cleared.linesCleared;
    this.score += LINE_SCORES[cleared.linesCleared] * this.level;
    this.level = Math.floor(this.lines / 10) + 1;
    this.spawnNextPiece(true);

    return { linesCleared: cleared.linesCleared, gameOver: this.gameOver };
  }

  getDropDistance() {
    if (!this.activePiece) {
      return 0;
    }

    let distance = 0;
    let candidate = { ...this.activePiece, y: this.activePiece.y + 1 };

    while (isValidPosition(this.board, candidate)) {
      distance += 1;
      candidate = { ...this.activePiece, y: this.activePiece.y + distance + 1 };
    }

    return distance;
  }
}
