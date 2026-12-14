import type { Direction, Game } from './game';

// Byte Snake: guide the collector around the board, eat data bytes, avoid
// the frame and your own tail. Every fifth byte is a golden byte.

type Vec = { x: number; y: number };

const W = 21;
const H = 21;
const BG = '#101e38';
const FLOOR_ALT = '#132743';
const DOT = '#1d3a63';
const WALL = '#1e355e';
const WALL_RIVET = '#2b8a6d';
const CORAL = '#ff7a6b';
const CREAM = '#fff3d6';
const YELLOW = '#ffd166';
const MINT = '#7ef0c1';
const MINT_CORE = '#3ecf9b';
const DARK = '#0b1526';
const SHADES = ['#7ef0c1', '#63e2ae', '#4ad39b', '#35c48a', '#27b37d', '#1da373'];

const DIRS: Record<Direction, Vec> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};
const OPPOSITE: Record<Direction, Direction> = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
};

function rect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

export function create(): Game {
  let snake: Vec[] = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 },
  ];
  let dir: Direction = 'right';
  let pending: Direction = 'right';
  let food: Vec & { golden: boolean } = { x: 1, y: 1, golden: false };
  let score = 0;
  let result: Game['result'] = 'playing';
  let delay = 150;
  let foodsEaten = 0;

  function spawnFood() {
    const free: Vec[] = [];
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        if (!snake.some((s) => s.x === x && s.y === y)) free.push({ x, y });
      }
    }
    if (free.length === 0) {
      result = 'won';
      return;
    }
    const cell = free[Math.floor(Math.random() * free.length)];
    food = { ...cell, golden: (foodsEaten + 1) % 5 === 0 };
  }
  spawnFood();

  function input(key: Direction) {
    if (result !== 'playing') return;
    if (key !== OPPOSITE[dir] && key !== OPPOSITE[pending]) pending = key;
  }

  function tick() {
    if (result !== 'playing') return;
    dir = pending;
    const d = DIRS[dir];
    const head = { x: snake[0].x + d.x, y: snake[0].y + d.y };
    if (head.x <= 0 || head.y <= 0 || head.x >= W - 1 || head.y >= H - 1) {
      result = 'lost';
      return;
    }
    const eating = head.x === food.x && head.y === food.y;
    const body = eating ? snake : snake.slice(0, -1);
    if (body.some((s) => s.x === head.x && s.y === head.y)) {
      result = 'lost';
      return;
    }
    snake.unshift(head);
    if (eating) {
      score += food.golden ? 50 : 10;
      foodsEaten++;
      delay = Math.max(70, 150 - foodsEaten * 4);
      spawnFood();
    } else {
      snake.pop();
    }
  }

  function drawByte(ctx: CanvasRenderingContext2D) {
    const { x, y, golden } = food;
    ctx.globalAlpha = 0.22;
    rect(ctx, x - 0.05, y - 0.05, 1.1, 1.1, golden ? YELLOW : MINT);
    ctx.globalAlpha = 1;
    // Pins.
    const pinColor = golden ? CORAL : YELLOW;
    for (let i = 0; i < 3; i++) {
      const o = 0.26 + i * 0.24;
      rect(ctx, x + o, y + 0.05, 0.12, 0.12, pinColor);
      rect(ctx, x + o, y + 0.83, 0.12, 0.12, pinColor);
      rect(ctx, x + 0.05, y + o, 0.12, 0.12, pinColor);
      rect(ctx, x + 0.83, y + o, 0.12, 0.12, pinColor);
    }
    // Chip body and glowing core.
    rect(ctx, x + 0.17, y + 0.17, 0.66, 0.66, golden ? YELLOW : CREAM);
    rect(ctx, x + 0.32, y + 0.32, 0.36, 0.36, golden ? CORAL : MINT_CORE);
    rect(ctx, x + 0.43, y + 0.43, 0.14, 0.14, DARK);
  }

  function draw(ctx: CanvasRenderingContext2D) {
    rect(ctx, 0, 0, W, H, BG);
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < W - 1; x++) {
        if ((x + y) % 2 === 0) rect(ctx, x, y, 1, 1, FLOOR_ALT);
        if (x % 4 === 0 && y % 4 === 0) rect(ctx, x + 0.42, y + 0.42, 0.16, 0.16, DOT);
      }
    }
    // Frame walls.
    for (let x = 0; x < W; x++) {
      for (const y of [0, H - 1]) {
        rect(ctx, x, y, 1, 1, WALL);
        const corner = (x === 0 || x === W - 1) && (y === 0 || y === H - 1);
        rect(ctx, x + 0.38, y + 0.38, 0.24, 0.24, corner ? CORAL : WALL_RIVET);
      }
    }
    for (let y = 1; y < H - 1; y++) {
      for (const x of [0, W - 1]) {
        rect(ctx, x, y, 1, 1, WALL);
        if (y % 2 === 0) rect(ctx, x + 0.38, y + 0.38, 0.24, 0.24, WALL_RIVET);
      }
    }

    drawByte(ctx);

    // Body, tail first so the head sits on top.
    for (let i = snake.length - 1; i >= 1; i--) {
      const s = snake[i];
      const t = snake.length > 1 ? i / (snake.length - 1) : 0;
      const inset = 0.06 + 0.17 * t * t;
      rect(ctx, s.x + inset, s.y + inset, 1 - inset * 2, 1 - inset * 2, SHADES[Math.min(5, Math.floor(t * 6))]);
      if (i % 2 === 0) rect(ctx, s.x + 0.4, s.y + 0.4, 0.2, 0.2, CREAM);
    }

    // Head with snout, eyes looking along travel, flicking tongue.
    const head = snake[0];
    const d = DIRS[dir];
    const p = DIRS[dir === 'up' || dir === 'down' ? 'left' : 'up'];
    rect(ctx, head.x + 0.05, head.y + 0.05, 0.9, 0.9, MINT);
    const sx = head.x + 0.5 + d.x * 0.32;
    const sy = head.y + 0.5 + d.y * 0.32;
    rect(ctx, sx - 0.16, sy - 0.16, 0.32, 0.32, CREAM);
    for (const side of [-1, 1]) {
      const ex = head.x + 0.5 + d.x * 0.12 + p.x * 0.2 * side;
      const ey = head.y + 0.5 + d.y * 0.12 + p.y * 0.2 * side;
      rect(ctx, ex - 0.07, ey - 0.07, 0.14, 0.14, DARK);
    }
    const vertical = d.x === 0;
    const tx = head.x + 0.5 + d.x * 0.55;
    const ty = head.y + 0.5 + d.y * 0.55;
    rect(ctx, tx - (vertical ? 0.035 : 0.11), ty - (vertical ? 0.11 : 0.035), vertical ? 0.07 : 0.22, vertical ? 0.22 : 0.07, CORAL);
  }

  return {
    width: W,
    height: H,
    get delay() {
      return delay;
    },
    get score() {
      return score;
    },
    get result() {
      return result;
    },
    input,
    tick,
    draw,
  };
}
