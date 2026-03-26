const DIRECTIONS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const OPPOSITE = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

function samePoint(a, b) {
  return a.x === b.x && a.y === b.y;
}

export function placeFood(snake, width, height, rng = Math.random) {
  const free = [];
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const occupied = snake.some((segment) => segment.x === x && segment.y === y);
      if (!occupied) {
        free.push({ x, y });
      }
    }
  }

  if (free.length === 0) {
    return null;
  }

  const sample = rng();
  const raw = Number.isFinite(sample) ? sample : 0;
  const index = Math.min(free.length - 1, Math.floor(Math.max(0, raw) * free.length));
  return free[index];
}

export function createInitialState({ width = 16, height = 16, rng = Math.random } = {}) {
  const startX = Math.floor(width / 2);
  const startY = Math.floor(height / 2);
  const snake = [
    { x: startX, y: startY },
    { x: startX - 1, y: startY },
    { x: startX - 2, y: startY },
  ];

  return {
    width,
    height,
    snake,
    direction: "right",
    nextDirection: "right",
    food: placeFood(snake, width, height, rng),
    score: 0,
    status: "running",
  };
}

export function setDirection(state, nextDirection) {
  if (state.status !== "running") {
    return state;
  }

  if (!DIRECTIONS[nextDirection]) {
    return state;
  }

  if (OPPOSITE[state.direction] === nextDirection) {
    return state;
  }

  return {
    ...state,
    nextDirection,
  };
}

export function togglePause(state) {
  if (state.status === "running") {
    return { ...state, status: "paused" };
  }

  if (state.status === "paused") {
    return { ...state, status: "running" };
  }

  return state;
}

export function restart(state, rng = Math.random) {
  return createInitialState({ width: state.width, height: state.height, rng });
}

export function step(state, rng = Math.random) {
  if (state.status !== "running") {
    return state;
  }

  const direction = state.nextDirection;
  const delta = DIRECTIONS[direction];
  const head = state.snake[0];
  const newHead = { x: head.x + delta.x, y: head.y + delta.y };

  const hitWall =
    newHead.x < 0 ||
    newHead.x >= state.width ||
    newHead.y < 0 ||
    newHead.y >= state.height;

  const hitBody = state.snake.some((segment) => samePoint(segment, newHead));
  if (hitWall || hitBody) {
    return {
      ...state,
      direction,
      status: "gameover",
    };
  }

  const ateFood = state.food && samePoint(newHead, state.food);
  const nextSnake = [newHead, ...state.snake];
  if (!ateFood) {
    nextSnake.pop();
  }

  const nextFood = ateFood ? placeFood(nextSnake, state.width, state.height, rng) : state.food;
  const nextScore = ateFood ? state.score + 1 : state.score;

  return {
    ...state,
    snake: nextSnake,
    direction,
    food: nextFood,
    score: nextScore,
  };
}
