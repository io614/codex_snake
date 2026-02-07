import {
  GRID_SIZE,
  createInitialState,
  setDirection,
  tick,
  togglePause,
} from './snake-logic.js';

const TICK_MS = 140;

const gridEl = document.getElementById('grid');
const scoreEl = document.getElementById('score');
const statusEl = document.getElementById('status');
const gameOverPopupEl = document.getElementById('game-over-popup');

const buttons = {
  up: document.getElementById('up'),
  down: document.getElementById('down'),
  left: document.getElementById('left'),
  right: document.getElementById('right'),
  pause: document.getElementById('pause'),
  restart: document.getElementById('restart'),
};

let state = createInitialState();
let intervalId = null;
const cells = [];

initGrid();
bindEvents();
render();
startLoop();

function initGrid() {
  for (let i = 0; i < GRID_SIZE * GRID_SIZE; i += 1) {
    const cell = document.createElement('div');
    cell.className = 'cell';
    gridEl.appendChild(cell);
    cells.push(cell);
  }
}

function bindEvents() {
  window.addEventListener('keydown', onKeyDown);

  buttons.up.addEventListener('click', () => onDirection('up'));
  buttons.down.addEventListener('click', () => onDirection('down'));
  buttons.left.addEventListener('click', () => onDirection('left'));
  buttons.right.addEventListener('click', () => onDirection('right'));
  buttons.pause.addEventListener('click', onPause);
  buttons.restart.addEventListener('click', onRestart);
}

function onKeyDown(event) {
  const key = event.key.toLowerCase();
  if (key === 'arrowup' || key === 'w') {
    onDirection('up');
  } else if (key === 'arrowdown' || key === 's') {
    onDirection('down');
  } else if (key === 'arrowleft' || key === 'a') {
    onDirection('left');
  } else if (key === 'arrowright' || key === 'd') {
    onDirection('right');
  } else if (key === ' ') {
    event.preventDefault();
    onPause();
  } else if (key === 'r') {
    onRestart();
  }
}

function onDirection(direction) {
  state = setDirection(state, direction);
}

function onPause() {
  state = togglePause(state);
  buttons.pause.textContent = state.paused ? 'Resume' : 'Pause';
  renderStatus();
}

function onRestart() {
  state = createInitialState();
  buttons.pause.textContent = 'Pause';
  if (!intervalId) {
    startLoop();
  }
  render();
}

function startLoop() {
  intervalId = window.setInterval(() => {
    state = tick(state);
    render();

    if (state.gameOver) {
      window.clearInterval(intervalId);
      intervalId = null;
    }
  }, TICK_MS);
}

function render() {
  for (const cell of cells) {
    cell.className = 'cell';
  }

  for (const segment of state.snake) {
    cellAt(segment.x, segment.y).classList.add('snake');
  }

  if (state.food.x >= 0 && state.food.y >= 0) {
    cellAt(state.food.x, state.food.y).classList.add('food');
  }

  scoreEl.textContent = String(state.score);
  renderStatus();
}

function renderStatus() {
  if (state.gameOver) {
    statusEl.textContent = 'Game Over';
  } else if (state.paused) {
    statusEl.textContent = 'Paused';
  } else {
    statusEl.textContent = 'Running';
  }

  gameOverPopupEl.hidden = !state.gameOver;
}

function cellAt(x, y) {
  return cells[y * GRID_SIZE + x];
}
