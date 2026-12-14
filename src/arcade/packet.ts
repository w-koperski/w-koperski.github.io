import type { Direction, Game } from './game';

// Packet Run: collect every data packet in the circuit maze while avoiding
// the roaming bugs, then leave through the exit gate.

type Vec = { x: number; y: number };

const W = 13;
const H = 13;
const BG = '#101e38';
const FLOOR = '#132743';
const TRACE = '#24406e';
const WALL = '#223c68';
const WALL_TOP = '#2b4a7d';
const WALL_RIVET = '#3ecf9b';
const CORAL = '#ff7a6b';
const CORAL_DARK = '#d94f43';
const CREAM = '#fff3d6';
const YELLOW = '#ffd166';
const MINT = '#7ef0c1';
const MINT_DARK = '#27b37d';
const DARK = '#0b1526';

const MAZE = [
  '#############',
  '#S..#......E#',
  '#.##.#.####.#',
  '#.#..#.*....#',
  '#.#.###.###.#',
  '#.*.......B.#',
  '#####.#.#.###',
  '#B....#.....#',
  '#.###.#.###.#',
  '#...#..*..#.#',
  '#.#.#####.#.#',
  '#...*.....#.#',
  '#############',
];

const DIRS: Record<Direction, Vec> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};
const DIR_LIST: Vec[] = [DIRS.up, DIRS.right, DIRS.down, DIRS.left];

function rect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}
export function create(): Game {
  let player: Vec = { x: 1, y: 1 };
  let pending: Direction = 'right';
  let score = 0;
  let result: Game['result'] = 'playing';
  let tickCount = 0;
  const packets: (Vec & { taken: boolean })[] = [];
  interface Bug extends Vec {
    dir: Vec;
    phase: number;
  }
  const bugs: Bug[] = [];

  function isWall(x: number, y: number) {
    return x < 0 || y < 0 || x >= W || y >= H || MAZE[y][x] === '#';
  }
  function openNeighbors(x: number, y: number) {
    return DIR_LIST.filter((d) => !isWall(x + d.x, y + d.y));
  }

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const c = MAZE[y][x];
      if (c === 'S') player = { x, y };
      if (c === '*') packets.push({ x, y, taken: false });
      if (c === 'B') {
        const open = openNeighbors(x, y);
        bugs.push({ x, y, dir: open[0] ?? DIRS.right, phase: bugs.length });
      }
    }
  }

  let exit: Vec = { x: W - 2, y: 1 };
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) if (MAZE[y][x] === 'E') exit = { x, y };
  }
  function input(dir: Direction) {
    if (result !== 'playing') return;
    pending = dir;
  }

  function moveBugs() {
    for (const bug of bugs) {
      if ((tickCount + bug.phase) % 6 !== 0) continue;
      const options = openNeighbors(bug.x, bug.y).filter(
        (d) => !(d.x === -bug.dir.x && d.y === -bug.dir.y),
      );
      const choices = options.length > 0 ? options : openNeighbors(bug.x, bug.y);
      if (choices.length === 0) continue;
      bug.dir = choices[Math.floor(Math.random() * choices.length)];
      bug.x += bug.dir.x;
      bug.y += bug.dir.y;
      if (bug.x === player.x && bug.y === player.y) {
        result = 'lost';
        return;
      }
    }
  }

  function tick() {
    if (result !== 'playing') return;
    tickCount++;
    const d = DIRS[pending];
    const nx = player.x + d.x;
    const ny = player.y + d.y;
    if (!isWall(nx, ny)) {
      player = { x: nx, y: ny };
    }
    for (const packet of packets) {
      if (!packet.taken && packet.x === player.x && packet.y === player.y) {
        packet.taken = true;
        score += 25;
      }
    }
    if (bugs.some((b) => b.x === player.x && b.y === player.y)) {
      result = 'lost';
      return;
    }
    const allCollected = packets.every((p) => p.taken);
    if (allCollected && player.x === exit.x && player.y === exit.y) {
      result = 'won';
      score += 100;
      return;
    }
    moveBugs();
  }

  function drawPacket(ctx: CanvasRenderingContext2D, x: number, y: number) {
    ctx.globalAlpha = 0.22;
    rect(ctx, x + 0.12, y + 0.18, 0.76, 0.64, MINT);
    ctx.globalAlpha = 1;
    rect(ctx, x + 0.21, y + 0.31, 0.58, 0.38, CREAM);
    // Envelope flap and address lines.
    rect(ctx, x + 0.27, y + 0.37, 0.12, 0.07, DARK);
    rect(ctx, x + 0.38, y + 0.43, 0.1, 0.06, DARK);
    rect(ctx, x + 0.47, y + 0.49, 0.09, 0.06, DARK);
    rect(ctx, x + 0.56, y + 0.55, 0.08, 0.06, DARK);
    rect(ctx, x + 0.29, y + 0.57, 0.2, 0.05, MINT_DARK);
    rect(ctx, x + 0.29, y + 0.65, 0.14, 0.05, MINT_DARK);
    rect(ctx, x + 0.66, y + 0.36, 0.09, 0.11, CORAL);
  }

  function drawExit(ctx: CanvasRenderingContext2D, open: boolean) {
    const { x, y } = exit;
    rect(ctx, x + 0.08, y + 0.1, 0.84, 0.8, DARK);
    if (open) {
      rect(ctx, x + 0.14, y + 0.16, 0.72, 0.68, MINT_DARK);
      rect(ctx, x + 0.24, y + 0.26, 0.52, 0.48, MINT);
      rect(ctx, x + 0.42, y + 0.36, 0.16, 0.28, CREAM);
      rect(ctx, x + 0.36, y + 0.3, 0.28, 0.1, CREAM);
      for (const [px, py] of [
        [0.18, 0.2],
        [0.76, 0.66],
        [0.74, 0.2],
      ]) {
        rect(ctx, x + px, y + py, 0.08, 0.08, YELLOW);
      }
    } else {
      for (const off of [0.24, 0.44, 0.64]) {
        rect(ctx, x + off, y + 0.18, 0.07, 0.64, CORAL);
      }
      rect(ctx, x + 0.18, y + 0.46, 0.64, 0.07, CORAL);
      rect(ctx, x + 0.4, y + 0.4, 0.2, 0.2, CREAM);
      rect(ctx, x + 0.46, y + 0.46, 0.08, 0.08, DARK);
    }
    rect(ctx, x + 0.08, y + 0.1, 0.84, 0.08, open ? MINT : CORAL);
  }

  function drawBug(ctx: CanvasRenderingContext2D, bug: Bug) {
    const { x, y } = bug;
    // Legs.
    for (const ly of [0.3, 0.48, 0.66]) {
      rect(ctx, x + 0.08, y + ly, 0.12, 0.07, DARK);
      rect(ctx, x + 0.8, y + ly, 0.12, 0.07, DARK);
    }
    // Antennae.
    rect(ctx, x + 0.3, y + 0.1, 0.06, 0.12, CREAM);
    rect(ctx, x + 0.62, y + 0.1, 0.06, 0.12, CREAM);
    rect(ctx, x + 0.26, y + 0.05, 0.12, 0.08, YELLOW);
    rect(ctx, x + 0.58, y + 0.05, 0.12, 0.08, YELLOW);
    // Body.
    rect(ctx, x + 0.19, y + 0.19, 0.62, 0.62, CORAL);
    rect(ctx, x + 0.27, y + 0.27, 0.46, 0.46, CORAL_DARK);
    // Angry eyes and fangs.
    rect(ctx, x + 0.34, y + 0.42, 0.11, 0.11, CREAM);
    rect(ctx, x + 0.55, y + 0.42, 0.11, 0.11, CREAM);
    rect(ctx, x + 0.37, y + 0.45, 0.05, 0.05, DARK);
    rect(ctx, x + 0.58, y + 0.45, 0.05, 0.05, DARK);
    rect(ctx, x + 0.38, y + 0.6, 0.08, 0.08, CREAM);
    rect(ctx, x + 0.54, y + 0.6, 0.08, 0.08, CREAM);
  }

  function drawPlayer(ctx: CanvasRenderingContext2D) {
    const { x, y } = player;
    // Face tile with clipped corners.
    rect(ctx, x + 0.18, y + 0.18, 0.64, 0.64, YELLOW);
    rect(ctx, x + 0.18, y + 0.18, 0.1, 0.1, FLOOR);
    rect(ctx, x + 0.72, y + 0.18, 0.1, 0.1, FLOOR);
    rect(ctx, x + 0.18, y + 0.72, 0.1, 0.1, FLOOR);
    rect(ctx, x + 0.72, y + 0.72, 0.1, 0.1, FLOOR);
    rect(ctx, x + 0.28, y + 0.24, 0.44, 0.06, CREAM);
    // Eyes look toward the queued direction.
    const d = DIRS[pending];
    for (const side of [-1, 1]) {
      const ex = x + 0.5 + (side * 0.13) + d.x * 0.05;
      const ey = y + 0.44 + d.y * 0.05;
      rect(ctx, ex - 0.055, ey - 0.055, 0.11, 0.11, DARK);
    }
    // Smile.
    const smile: [number, number][] = [
      [0.36, 0.62],
      [0.42, 0.68],
      [0.5, 0.7],
      [0.58, 0.68],
      [0.64, 0.62],
    ];
    for (const [sx, sy] of smile) rect(ctx, x + sx, y + sy, 0.06, 0.06, DARK);
    // Blush.
    rect(ctx, x + 0.27, y + 0.56, 0.1, 0.05, CORAL);
    rect(ctx, x + 0.63, y + 0.56, 0.1, 0.05, CORAL);
  }

  function draw(ctx: CanvasRenderingContext2D) {
    rect(ctx, 0, 0, W, H, BG);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        if (MAZE[y][x] === '#') {
          rect(ctx, x, y, 1, 1, WALL);
          rect(ctx, x + 0.1, y + 0.08, 0.8, 0.14, WALL_TOP);
          if ((x * 7 + y * 13) % 5 === 0) {
            rect(ctx, x + 0.42, y + 0.48, 0.16, 0.16, WALL_RIVET);
          }
        } else {
          if ((x + y) % 2 === 0) rect(ctx, x, y, 1, 1, FLOOR);
          // Circuit traces on the floor.
          const north = !isWall(x, y - 1);
          const south = !isWall(x, y + 1);
          const west = !isWall(x - 1, y);
          const east = !isWall(x + 1, y);
          if (north || south) rect(ctx, x + 0.46, y + 0.3, 0.08, 0.4, TRACE);
          if (west || east) rect(ctx, x + 0.3, y + 0.46, 0.4, 0.08, TRACE);
          if ((north || south) && (west || east)) rect(ctx, x + 0.42, y + 0.42, 0.16, 0.16, TRACE);
          if ((x + y * 3) % 11 === 0) rect(ctx, x + 0.44, y + 0.44, 0.12, 0.12, TRACE);
        }
      }
    }

    drawExit(ctx, packets.every((p) => p.taken));
    for (const packet of packets) {
      if (!packet.taken) drawPacket(ctx, packet.x, packet.y);
    }
    for (const bug of bugs) drawBug(ctx, bug);
    drawPlayer(ctx);
  }

  return {
    width: W,
    height: H,
    delay: 140,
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
