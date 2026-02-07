export const GRID_SIZE = 20;

const INITIAL_SNAKE = [
  { x: 10, y: 10 },
  { x: 9, y: 10 },
  { x: 8, y: 10 },
];

const DIRECTIONS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

export function createInitialState(randomFn = Math.random) {
  const snake = INITIAL_SNAKE.map((segment) => ({ ...segment }));
  return {
    snake,
    direction: DIRECTIONS.right,
    pendingDirection: DIRECTIONS.right,
    food: createFood(snake, GRID_SIZE, randomFn),
    score: 0,
    gameOver: false,
    paused: false,
    randomFn,
  };
}

export function setDirection(state, nextDirection) {
  if (state.gameOver || state.paused) {
    return state;
  }

  const dir = DIRECTIONS[nextDirection];
  if (!dir) {
    return state;
  }

  const isReverse =
    state.direction.x + dir.x === 0 && state.direction.y + dir.y === 0;

  if (!isReverse) {
    state.pendingDirection = dir;
  }

  return state;
}

export function togglePause(state) {
  if (!state.gameOver) {
    state.paused = !state.paused;
  }
  return state;
}

export function tick(state) {
  if (state.gameOver || state.paused) {
    return state;
  }

  state.direction = state.pendingDirection;
  const head = state.snake[0];
  const nextHead = {
    x: head.x + state.direction.x,
    y: head.y + state.direction.y,
  };
  const ateFood = nextHead.x === state.food.x && nextHead.y === state.food.y;

  const outOfBounds =
    nextHead.x < 0 ||
    nextHead.y < 0 ||
    nextHead.x >= GRID_SIZE ||
    nextHead.y >= GRID_SIZE;

  const collisionBody = ateFood ? state.snake : state.snake.slice(0, -1);
  if (outOfBounds || hitsSnake(nextHead, collisionBody)) {
    state.gameOver = true;
    return state;
  }

  state.snake.unshift(nextHead);

  if (ateFood) {
    state.score += 1;
    state.food = createFood(state.snake, GRID_SIZE, state.randomFn);
  } else {
    state.snake.pop();
  }

  return state;
}

export function createFood(snake, gridSize, randomFn = Math.random) {
  const freeCells = [];

  for (let y = 0; y < gridSize; y += 1) {
    for (let x = 0; x < gridSize; x += 1) {
      const occupied = snake.some((segment) => segment.x === x && segment.y === y);
      if (!occupied) {
        freeCells.push({ x, y });
      }
    }
  }

  if (freeCells.length === 0) {
    return { x: -1, y: -1 };
  }

  const index = Math.floor(randomFn() * freeCells.length);
  return freeCells[index];
}

function hitsSnake(head, snake) {
  return snake.some((segment) => segment.x === head.x && segment.y === head.y);
}
