export const SESSION_STATUS = Object.freeze({
  IDLE: "idle",
  PLAYING: "playing",
  PAUSED: "paused",
  GAME_OVER: "gameOver",
});

export const LINE_CLEAR_POINTS = Object.freeze({
  1: 40,
  2: 100,
  3: 300,
  4: 1200,
});

export const DEFAULT_DROP_INTERVALS_MS = Object.freeze([
  1000, 900, 800, 700, 600, 500, 400, 320, 250, 200, 160, 130, 100, 80,
  70, 60, 50,
]);

const DEFAULT_LINES_PER_LEVEL = 10;
const DEFAULT_COMBO_BONUS = 50;
const DEFAULT_HIGH_SCORE_LIMIT = 10;
const DEFAULT_STORAGE_KEY = "tetris.highScores";

export function createGameSession(options = {}) {
  const {
    startingLevel = 1,
    linesPerLevel = DEFAULT_LINES_PER_LEVEL,
    comboBonus = DEFAULT_COMBO_BONUS,
    dropIntervals = DEFAULT_DROP_INTERVALS_MS,
  } = options;

  const config = {
    startingLevel: normalizePositiveInteger(startingLevel, 1),
    linesPerLevel: normalizePositiveInteger(
      linesPerLevel,
      DEFAULT_LINES_PER_LEVEL,
    ),
    comboBonus: normalizeNonNegativeInteger(comboBonus, DEFAULT_COMBO_BONUS),
    dropIntervals: Array.isArray(dropIntervals)
      ? dropIntervals.map((value) => normalizePositiveInteger(value, 50))
      : [...DEFAULT_DROP_INTERVALS_MS],
  };

  const state = {
    status: SESSION_STATUS.IDLE,
    score: 0,
    level: config.startingLevel,
    lines: 0,
    combo: 0,
    clearStreak: 0,
  };

  const api = {
    get status() {
      return state.status;
    },
    get score() {
      return state.score;
    },
    get level() {
      return state.level;
    },
    get lines() {
      return state.lines;
    },
    get combo() {
      return state.combo;
    },
    start() {
      state.status = SESSION_STATUS.PLAYING;
      return snapshot();
    },
    reset() {
      return resetState(SESSION_STATUS.IDLE);
    },
    pause() {
      if (state.status === SESSION_STATUS.PLAYING) {
        state.status = SESSION_STATUS.PAUSED;
      }

      return snapshot();
    },
    resume() {
      if (state.status === SESSION_STATUS.PAUSED) {
        state.status = SESSION_STATUS.PLAYING;
      }

      return snapshot();
    },
    end() {
      state.status = SESSION_STATUS.GAME_OVER;
      return snapshot();
    },
    addLineClear(linesCleared) {
      if (state.status !== SESSION_STATUS.PLAYING) {
        return snapshot();
      }

      const cleared = normalizeLineClear(linesCleared);

      if (cleared === 0) {
        state.combo = 0;
        state.clearStreak = 0;
        return snapshot();
      }

      const combo = state.clearStreak;
      const lineScore = calculateLineClearScore(cleared, state.level);
      const comboScore = calculateComboScore(combo, state.level, config.comboBonus);

      state.score += lineScore + comboScore;
      state.lines += cleared;
      state.level = getLevelForLines(
        state.lines,
        config.startingLevel,
        config.linesPerLevel,
      );
      state.combo = combo;
      state.clearStreak += 1;

      return snapshot();
    },
    addSoftDrop(cells = 1) {
      if (state.status === SESSION_STATUS.PLAYING) {
        state.score += normalizeNonNegativeInteger(cells, 0);
      }

      return snapshot();
    },
    addHardDrop(cells = 1) {
      if (state.status === SESSION_STATUS.PLAYING) {
        state.score += normalizeNonNegativeInteger(cells, 0) * 2;
      }

      return snapshot();
    },
    getDropInterval() {
      return getDropIntervalForLevel(state.level, config.dropIntervals);
    },
    getState() {
      return snapshot();
    },
    toJSON() {
      return snapshot();
    },
  };

  function resetState(status) {
    state.status = status;
    state.score = 0;
    state.level = config.startingLevel;
    state.lines = 0;
    state.combo = 0;
    state.clearStreak = 0;

    return snapshot();
  }

  function snapshot() {
    return {
      status: state.status,
      score: state.score,
      level: state.level,
      lines: state.lines,
      combo: state.combo,
      dropInterval: api.getDropInterval(),
    };
  }

  return api;
}

export function createHighScoreStore(
  storageKey = DEFAULT_STORAGE_KEY,
  storage = resolveLocalStorage(),
) {
  const key = typeof storageKey === "string" && storageKey
    ? storageKey
    : DEFAULT_STORAGE_KEY;
  let memoryScores = [];
  let useMemory = !storage;

  function getAll() {
    return readScores();
  }

  function maybeAdd(entry) {
    const normalizedEntry = normalizeHighScoreEntry(entry);

    if (!normalizedEntry || normalizedEntry.score <= 0) {
      return {
        added: false,
        rank: -1,
        entry: normalizedEntry,
        scores: getAll(),
      };
    }

    const currentScores = readScores();
    const rankedScores = sortHighScores([...currentScores, normalizedEntry]);
    const rank = rankedScores.indexOf(normalizedEntry);
    const scores = rankedScores.slice(0, DEFAULT_HIGH_SCORE_LIMIT);
    const added = rank >= 0 && rank < DEFAULT_HIGH_SCORE_LIMIT;

    if (added) {
      writeScores(scores);
    }

    return {
      added,
      rank: added ? rank + 1 : -1,
      entry: normalizedEntry,
      scores: added ? scores : currentScores,
    };
  }

  function clear() {
    memoryScores = [];

    if (useMemory || !storage) {
      return [];
    }

    try {
      storage.removeItem(key);
    } catch {
      useMemory = true;
    }

    return [];
  }

  function readScores() {
    if (useMemory || !storage) {
      return [...memoryScores];
    }

    try {
      const scores = parseStoredScores(storage.getItem(key));
      memoryScores = [...scores];
      return scores;
    } catch {
      useMemory = true;
      return [...memoryScores];
    }
  }

  function writeScores(scores) {
    memoryScores = [...scores];

    if (useMemory || !storage) {
      return;
    }

    try {
      storage.setItem(key, JSON.stringify(scores));
    } catch {
      useMemory = true;
    }
  }

  return {
    getAll,
    maybeAdd,
    clear,
  };
}

export function calculateLineClearScore(linesCleared, level = 1) {
  const cleared = normalizeLineClear(linesCleared);

  if (cleared === 0) {
    return 0;
  }

  return LINE_CLEAR_POINTS[cleared] * normalizePositiveInteger(level, 1);
}

export function calculateComboScore(combo, level = 1, comboBonus = DEFAULT_COMBO_BONUS) {
  return (
    normalizeNonNegativeInteger(combo, 0) *
    normalizePositiveInteger(level, 1) *
    normalizeNonNegativeInteger(comboBonus, DEFAULT_COMBO_BONUS)
  );
}

export function getLevelForLines(
  lines,
  startingLevel = 1,
  linesPerLevel = DEFAULT_LINES_PER_LEVEL,
) {
  return (
    normalizePositiveInteger(startingLevel, 1) +
    Math.floor(
      normalizeNonNegativeInteger(lines, 0) /
        normalizePositiveInteger(linesPerLevel, DEFAULT_LINES_PER_LEVEL),
    )
  );
}

export function getDropIntervalForLevel(
  level,
  dropIntervals = DEFAULT_DROP_INTERVALS_MS,
) {
  const normalizedLevel = normalizePositiveInteger(level, 1);
  const intervals = Array.isArray(dropIntervals) && dropIntervals.length > 0
    ? dropIntervals
    : DEFAULT_DROP_INTERVALS_MS;
  const index = Math.min(normalizedLevel - 1, intervals.length - 1);

  return normalizePositiveInteger(intervals[index], 50);
}

function normalizeLineClear(linesCleared) {
  const cleared = normalizeNonNegativeInteger(linesCleared, 0);

  if (cleared > 4) {
    throw new RangeError("linesCleared must be between 0 and 4.");
  }

  return cleared;
}

function normalizeHighScoreEntry(entry) {
  if (!entry || typeof entry !== "object") {
    return null;
  }

  const score = normalizeNonNegativeInteger(entry.score, 0);
  const lines = normalizeNonNegativeInteger(entry.lines, 0);
  const level = normalizePositiveInteger(entry.level, 1);
  const createdAt = typeof entry.createdAt === "string"
    ? entry.createdAt
    : new Date().toISOString();

  return {
    id: typeof entry.id === "string" && entry.id
      ? entry.id
      : `${createdAt}-${score}-${lines}`,
    name: typeof entry.name === "string" && entry.name.trim()
      ? entry.name.trim()
      : "Player",
    score,
    lines,
    level,
    combo: normalizeNonNegativeInteger(entry.combo, 0),
    createdAt,
  };
}

function parseStoredScores(rawScores) {
  if (!rawScores) {
    return [];
  }

  const parsedScores = JSON.parse(rawScores);

  if (!Array.isArray(parsedScores)) {
    return [];
  }

  return sortHighScores(
    parsedScores
      .map((entry) => normalizeHighScoreEntry(entry))
      .filter(Boolean),
  ).slice(0, DEFAULT_HIGH_SCORE_LIMIT);
}

function sortHighScores(scores) {
  return [...scores].sort((a, b) => {
    if (b.score !== a.score) {
      return b.score - a.score;
    }

    if (b.lines !== a.lines) {
      return b.lines - a.lines;
    }

    if (b.level !== a.level) {
      return b.level - a.level;
    }

    return String(a.createdAt).localeCompare(String(b.createdAt));
  });
}

function resolveLocalStorage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

function normalizePositiveInteger(value, fallback) {
  const number = Number(value);

  if (!Number.isFinite(number) || number <= 0) {
    return fallback;
  }

  return Math.floor(number);
}

function normalizeNonNegativeInteger(value, fallback) {
  const number = Number(value);

  if (!Number.isFinite(number) || number < 0) {
    return fallback;
  }

  return Math.floor(number);
}
