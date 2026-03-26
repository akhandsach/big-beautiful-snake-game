import { createInitialState, restart, setDirection, step, togglePause } from "./snake-logic.mjs";

const boardEl = document.getElementById("board");
const scoreEl = document.getElementById("score");
const statusEl = document.getElementById("status");
const pauseBtn = document.getElementById("pause-btn");
const restartBtn = document.getElementById("restart-btn");

const TICK_MS = 130;

let state = createInitialState();

function statusLabel(status) {
  if (status === "gameover") return "Game Over";
  if (status === "paused") return "Paused";
  return "Running";
}

function render() {
  scoreEl.textContent = String(state.score);
  statusEl.textContent = statusLabel(state.status);
  boardEl.style.gridTemplateColumns = `repeat(${state.width}, 1fr)`;
  boardEl.style.gridTemplateRows = `repeat(${state.height}, 1fr)`;

  boardEl.innerHTML = "";
  const snakeCells = new Set(state.snake.map((segment) => `${segment.x},${segment.y}`));
  const foodCell = state.food ? `${state.food.x},${state.food.y}` : null;

  for (let y = 0; y < state.height; y += 1) {
    for (let x = 0; x < state.width; x += 1) {
      const cell = document.createElement("div");
      cell.className = "cell";
      const key = `${x},${y}`;

      if (snakeCells.has(key)) {
        cell.classList.add("snake");
      }

      if (foodCell === key) {
        cell.classList.add("food");
      }

      boardEl.appendChild(cell);
    }
  }
}

function queueDirection(dir) {
  state = setDirection(state, dir);
}

function handleKey(e) {
  const map = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right",
    w: "up",
    W: "up",
    s: "down",
    S: "down",
    a: "left",
    A: "left",
    d: "right",
    D: "right",
  };

  if (e.key === " ") {
    e.preventDefault();
    state = togglePause(state);
    render();
    return;
  }

  if (e.key === "Enter") {
    state = restart(state);
    render();
    return;
  }

  const dir = map[e.key];
  if (dir) {
    e.preventDefault();
    queueDirection(dir);
  }
}

document.addEventListener("keydown", handleKey);

for (const btn of document.querySelectorAll("button[data-dir]")) {
  btn.addEventListener("click", () => queueDirection(btn.dataset.dir));
}

pauseBtn.addEventListener("click", () => {
  state = togglePause(state);
  render();
});

restartBtn.addEventListener("click", () => {
  state = restart(state);
  render();
});

setInterval(() => {
  state = step(state);
  render();
}, TICK_MS);

render();
