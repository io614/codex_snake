import { describe, it, expect } from 'vitest';
import {
  GRID_SIZE,
  createInitialState,
  setDirection,
  tick,
  togglePause,
  createFood,
} from './snake-logic.js';

describe('createInitialState', () => {
  it('should create initial state with snake, food, and score', () => {
    const state = createInitialState();

    expect(state.snake).toHaveLength(3);
    expect(state.snake[0]).toEqual({ x: 10, y: 10 });
    expect(state.score).toBe(0);
    expect(state.gameOver).toBe(false);
    expect(state.paused).toBe(false);
    expect(state.food).toBeDefined();
    expect(state.food.x).toBeGreaterThanOrEqual(0);
    expect(state.food.y).toBeGreaterThanOrEqual(0);
  });

  it('should accept custom random function', () => {
    const mockRandom = () => 0;
    const state = createInitialState(mockRandom);

    expect(state.randomFn).toBe(mockRandom);
    expect(state.food).toEqual({ x: 0, y: 0 });
  });
});

describe('setDirection', () => {
  it('should update pending direction when valid', () => {
    const state = createInitialState();
    const newState = setDirection(state, 'up');

    expect(newState.pendingDirection).toEqual({ x: 0, y: -1 });
  });

  it('should not allow reverse direction', () => {
    const state = createInitialState();
    state.direction = { x: 1, y: 0 }; // moving right

    const newState = setDirection(state, 'left'); // try to go left

    expect(newState.pendingDirection).toEqual({ x: 1, y: 0 }); // still right
  });

  it('should ignore invalid direction', () => {
    const state = createInitialState();
    const originalDir = state.pendingDirection;

    const newState = setDirection(state, 'invalid');

    expect(newState.pendingDirection).toEqual(originalDir);
  });

  it('should not change direction when game is over', () => {
    const state = createInitialState();
    state.gameOver = true;

    const newState = setDirection(state, 'up');

    expect(newState.pendingDirection).toEqual(state.direction);
  });

  it('should not change direction when paused', () => {
    const state = createInitialState();
    state.paused = true;

    const newState = setDirection(state, 'up');

    expect(newState.pendingDirection).toEqual(state.direction);
  });
});

describe('togglePause', () => {
  it('should toggle pause state', () => {
    const state = createInitialState();
    expect(state.paused).toBe(false);

    const paused = togglePause(state);
    expect(paused.paused).toBe(true);

    const unpaused = togglePause(paused);
    expect(unpaused.paused).toBe(false);
  });

  it('should not toggle when game is over', () => {
    const state = createInitialState();
    state.gameOver = true;

    const newState = togglePause(state);

    expect(newState.paused).toBe(false);
  });
});

describe('tick', () => {
  it('should move snake forward', () => {
    const state = createInitialState();
    const originalHead = { ...state.snake[0] };

    const newState = tick(state);

    expect(newState.snake[0].x).toBe(originalHead.x + 1);
    expect(newState.snake[0].y).toBe(originalHead.y);
    expect(newState.snake).toHaveLength(3);
  });

  it('should not tick when paused', () => {
    const state = createInitialState();
    state.paused = true;
    const originalSnake = [...state.snake];

    const newState = tick(state);

    expect(newState.snake).toEqual(originalSnake);
  });

  it('should not tick when game is over', () => {
    const state = createInitialState();
    state.gameOver = true;
    const originalSnake = [...state.snake];

    const newState = tick(state);

    expect(newState.snake).toEqual(originalSnake);
  });

  it('should grow snake and increase score when eating food', () => {
    const state = createInitialState(() => 0);
    // Place food directly in front of snake
    state.food = { x: 11, y: 10 };
    const originalLength = state.snake.length;

    const newState = tick(state);

    expect(newState.snake).toHaveLength(originalLength + 1);
    expect(newState.score).toBe(1);
    expect(newState.food).not.toEqual({ x: 11, y: 10 });
  });

  it('should set gameOver when hitting wall (top)', () => {
    const state = createInitialState();
    state.snake = [{ x: 5, y: 0 }];
    state.direction = { x: 0, y: -1 };
    state.pendingDirection = { x: 0, y: -1 };

    const newState = tick(state);

    expect(newState.gameOver).toBe(true);
  });

  it('should set gameOver when hitting wall (bottom)', () => {
    const state = createInitialState();
    state.snake = [{ x: 5, y: GRID_SIZE - 1 }];
    state.direction = { x: 0, y: 1 };
    state.pendingDirection = { x: 0, y: 1 };

    const newState = tick(state);

    expect(newState.gameOver).toBe(true);
  });

  it('should set gameOver when hitting wall (left)', () => {
    const state = createInitialState();
    state.snake = [{ x: 0, y: 5 }];
    state.direction = { x: -1, y: 0 };
    state.pendingDirection = { x: -1, y: 0 };

    const newState = tick(state);

    expect(newState.gameOver).toBe(true);
  });

  it('should set gameOver when hitting wall (right)', () => {
    const state = createInitialState();
    state.snake = [{ x: GRID_SIZE - 1, y: 5 }];
    state.direction = { x: 1, y: 0 };
    state.pendingDirection = { x: 1, y: 0 };

    const newState = tick(state);

    expect(newState.gameOver).toBe(true);
  });

  it('should set gameOver when hitting itself', () => {
    const state = createInitialState();
    // Create a snake that will hit itself (not the tail)
    state.snake = [
      { x: 5, y: 5 },
      { x: 4, y: 5 },
      { x: 4, y: 6 },
      { x: 5, y: 6 },
      { x: 6, y: 6 },
    ];
    state.direction = { x: 0, y: 1 };
    state.pendingDirection = { x: 0, y: 1 };
    // Moving down will hit position (5, 6) which is the 4th segment

    const newState = tick(state);

    expect(newState.gameOver).toBe(true);
  });

  it('should apply pending direction on tick', () => {
    const state = createInitialState();
    state.direction = { x: 1, y: 0 }; // moving right
    state.pendingDirection = { x: 0, y: 1 }; // queued down

    const newState = tick(state);

    expect(newState.direction).toEqual({ x: 0, y: 1 });
  });
});

describe('createFood', () => {
  it('should create food at random free position', () => {
    const snake = [{ x: 0, y: 0 }];
    const food = createFood(snake, GRID_SIZE);

    expect(food.x).toBeGreaterThanOrEqual(0);
    expect(food.x).toBeLessThan(GRID_SIZE);
    expect(food.y).toBeGreaterThanOrEqual(0);
    expect(food.y).toBeLessThan(GRID_SIZE);
  });

  it('should not create food on snake', () => {
    const snake = [
      { x: 5, y: 5 },
      { x: 5, y: 6 },
    ];
    const food = createFood(snake, GRID_SIZE);

    const onSnake = snake.some((seg) => seg.x === food.x && seg.y === food.y);
    expect(onSnake).toBe(false);
  });

  it('should use custom random function', () => {
    const snake = [{ x: 0, y: 0 }];
    const mockRandom = () => 0;
    const food = createFood(snake, GRID_SIZE, mockRandom);

    expect(food).toEqual({ x: 1, y: 0 });
  });

  it('should return invalid position when no free cells', () => {
    const snake = [];
    for (let y = 0; y < 5; y += 1) {
      for (let x = 0; x < 5; x += 1) {
        snake.push({ x, y });
      }
    }

    const food = createFood(snake, 5);

    expect(food).toEqual({ x: -1, y: -1 });
  });
});
