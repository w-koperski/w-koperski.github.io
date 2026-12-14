import type { Direction, Game } from './game';

// Disk Stack: original falling-fragment game on an 8x14 archive disk.
// Fragments hold 2, 3, or 5 cells. Left/right move, up rotates, down
// drops one cell immediately. Clearing rows scores; completing a 2x2
// sector scores a sector bonus.

const W = 8;
const H = 14;
const NEXT_W = 4;
const TOTAL_W = W + NEXT_W;
const BG = '#101e38';
const FLOOR_ALT = '#132743';
const GRID = '#1d3a63';
const PANEL = '#1e355e';
const PANEL_TOP = '#2b4a7d';
const CREAM = '#fff3d6';
const CORAL = '#ff7a6b';
const YELLOW = '#ffd166';
const MINT = '#7ef0c1';
const DARK = '#0b1526';

type Pt = [number, number];
type Palette = { main: string; light: string; dark: string };

// Original fragment set: domino, corner, strip (2/3 cells) and
// plus, U, long bar (5 cells).
const BASE: Record<string, Pt[]> = {
  domino: [[0, 0], [1, 0]],
  corner: [[0, 0], [0, 1], [1, 1]],
  strip: [[0, 0], [1, 0], [2, 0]],
  plus: [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]],
  u: [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1]],
  bar: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]],
};
const COLORS: Record<string, Palette> = {
  domino: { main: '#ffa79b', light: '#ffc4bb', dark: '#e0665a' },
  corner: { main: '#ffd166', light: '#ffe29a', dark: '#e0a93e' },
  strip: { main: '#7ef0c1', light: '#a6ffda', dark: '#3ecf9b' },
  plus: { main: '#fff3d6', light: '#ffffff', dark: '#d8c9a3' },
  u: { main: '#3ecf9b', light: '#7ef0c1', dark: '#1f9d6c' },
  bar: { main: '#ff7a6b', light: '#ff9d93', dark: '#d94f43' },
};
const KINDS = Object.keys(BASE);

function normalize(cells: Pt[]): Pt[] {
  const minX = Math.min(...cells.map((c) => c[0]));
  const minY = Math.min(...cells.map((c) => c[1]));
  return cells
    .map(([x, y]) => [x - minX, y - minY] as Pt)
    .sort((a, b) => a[1] - b[1] || a[0] - b[0]);
}

function rotationsFor(base: Pt[]): Pt[][] {
  const seen = new Set<string>();
  const out: Pt[][] = [];
  let cur = normalize(base);
  for (let i = 0; i < 4; i++) {
    const key = cur.map((c) => c.join(',')).join(';');
    if (!seen.has(key)) {
      seen.add(key);
      out.push(cur);
    }
    cur = normalize(cur.map(([x, y]) => [y, -x]));
  }
  return out;
}

const SHAPES: Record<string, Pt[][]> = Object.fromEntries(
  KINDS.map((k) => [k, rotationsFor(BASE[k])]),
);

const LINE_SCORES = [0, 100, 300, 500, 800, 1200, 1600];
const SECTOR_BONUS = 50;
const CELL_VALUE = 2;

type Piece = { kind: string; rot: number; x: number; y: number };

function rect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

export function create(): Game {
  let board: (string | null)[][] = Array.from({ length: H }, () => Array<string | null>(W).fill(null));
  let score = 0;
  let result: Game['result'] = 'playing';
  let lines = 0;
  let bag: string[] = [];
  let current: Piece | null = null;
  let nextKind = '';
  let awardedSectors = new Set<number>();

  function delayNow() {
    const level = Math.floor(lines / 10);
    return Math.max(120, 650 - level * 55);
  }

  function refillBag() {
    bag = [...KINDS];
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
  }

  function drawKind() {
    if (bag.length === 0) refillBag();
    return bag.pop()!;
  }

  function cellsOf(piece: Piece): Pt[] {
    return SHAPES[piece.kind][piece.rot].map(([cx, cy]) => [piece.x + cx, piece.y + cy] as Pt);
  }

  function fits(piece: Piece): boolean {
    for (const [x, y] of cellsOf(piece)) {
      if (x < 0 || x >= W || y >= H) return false;
      if (y >= 0 && board[y][x]) return false;
    }
    return true;
  }

  function spawn(kind: string) {
    const width = Math.max(...SHAPES[kind][0].map((c) => c[0])) + 1;
    const piece: Piece = { kind, rot: 0, x: Math.floor((W - width) / 2), y: 0 };
    if (!fits(piece)) {
      current = null;
      result = 'lost';
      return;
    }
    current = piece;
  }

  nextKind = drawKind();
  spawn(drawKind());

  function fullSectors(): Set<number> {
    const full = new Set<number>();
    for (let by = 0; by < H / 2; by++) {
      for (let bx = 0; bx < W / 2; bx++) {
        const x0 = bx * 2;
        const y0 = by * 2;
        if (board[y0][x0] && board[y0][x0 + 1] && board[y0 + 1][x0] && board[y0 + 1][x0 + 1]) {
          full.add(by * (W / 2) + bx);
        }
      }
    }
    return full;
  }

  function lockPiece() {
    if (!current) return;
    const cells = cellsOf(current);
    for (const [x, y] of cells) {
      if (y < 0) {
        result = 'lost';
        current = null;
        return;
      }
      board[y][x] = current.kind;
    }
    score += cells.length * CELL_VALUE;

    const survivors = board.filter((row) => row.some((c) => c === null));
    const cleared = H - survivors.length;
    if (cleared > 0) {
      board = [...Array.from({ length: cleared }, () => Array<string | null>(W).fill(null)), ...survivors];
      lines += cleared;
      score += LINE_SCORES[Math.min(cleared, LINE_SCORES.length - 1)];
    }

    const full = fullSectors();
    let newly = 0;
    for (const id of full) if (!awardedSectors.has(id)) newly++;
    score += newly * SECTOR_BONUS;
    awardedSectors = full;

    const upcoming = nextKind;
    nextKind = drawKind();
    spawn(upcoming);
  }

  function tryMove(dx: number, dy: number): boolean {
    if (!current) return false;
    const moved: Piece = { ...current, x: current.x + dx, y: current.y + dy };
    if (!fits(moved)) return false;
    current = moved;
    return true;
  }

  function rotate() {
    if (!current) return;
    const rot = (current.rot + 1) % SHAPES[current.kind].length;
    for (const dx of [0, -1, 1, -2, 2]) {
      const candidate: Piece = { ...current, rot, x: current.x + dx };
      if (fits(candidate)) {
        current = candidate;
        return;
      }
    }
  }

  function stepDown(awardSoft: boolean) {
    if (!current) return;
    if (tryMove(0, 1)) {
      if (awardSoft) score += 1;
    } else {
      lockPiece();
    }
  }

  function input(key: Direction) {
    if (result !== 'playing' || !current) return;
    if (key === 'left') tryMove(-1, 0);
    else if (key === 'right') tryMove(1, 0);
    else if (key === 'up') rotate();
    else if (key === 'down') stepDown(true);
  }

  function tick() {
    if (result !== 'playing' || !current) return;
    stepDown(false);
  }

  function drawCell(ctx: CanvasRenderingContext2D, x: number, y: number, kind: string) {
    const c = COLORS[kind];
    rect(ctx, x + 0.04, y + 0.04, 0.92, 0.92, c.dark);
    rect(ctx, x + 0.1, y + 0.1, 0.8, 0.8, c.main);
    rect(ctx, x + 0.18, y + 0.18, 0.64, 0.64, c.light);
    rect(ctx, x + 0.38, y + 0.38, 0.24, 0.24, DARK);
    rect(ctx, x + 0.44, y + 0.44, 0.12, 0.12, BG);
    rect(ctx, x + 0.4, y + 0.1, 0.2, 0.12, CREAM);
    rect(ctx, x + 0.46, y + 0.1, 0.08, 0.12, c.dark);
    rect(ctx, x + 0.22, y + 0.22, 0.1, 0.1, CREAM);
  }

  function drawGhost(ctx: CanvasRenderingContext2D) {
    if (!current) return;
    let ghostY = current.y;
    while (fits({ ...current, y: ghostY + 1 })) ghostY++;
    if (ghostY === current.y) return;
    for (const [cx, cy] of SHAPES[current.kind][current.rot]) {
      const x = current.x + cx;
      const y = ghostY + cy;
      ctx.globalAlpha = 0.22;
      rect(ctx, x + 0.12, y + 0.12, 0.76, 0.76, CREAM);
      ctx.globalAlpha = 1;
      rect(ctx, x + 0.18, y + 0.18, 0.64, 0.64, COLORS[current.kind].main);
      rect(ctx, x + 0.4, y + 0.4, 0.2, 0.2, DARK);
    }
  }

  function drawPiece(ctx: CanvasRenderingContext2D) {
    if (!current) return;
    for (const [x, y] of cellsOf(current)) {
      if (y >= 0) drawCell(ctx, x, y, current.kind);
    }
  }

  function drawNextPanel(ctx: CanvasRenderingContext2D) {
    const px = W;
    rect(ctx, px, 0, NEXT_W, 4.2, PANEL);
    rect(ctx, px + 0.15, 0.12, NEXT_W - 0.3, 0.12, PANEL_TOP);
    for (const off of [0.5, 1.5, 2.5]) rect(ctx, px + off, 0.42, 0.46, 0.2, CREAM);
    rect(ctx, px + 0.55, 0.42, 0.1, 0.2, CORAL);
    rect(ctx, px + 1.55, 0.42, 0.1, 0.2, MINT);
    rect(ctx, px + 2.55, 0.42, 0.1, 0.2, YELLOW);

    const cells = SHAPES[nextKind][0];
    const pw = Math.max(...cells.map((c) => c[0])) + 1;
    const ph = Math.max(...cells.map((c) => c[1])) + 1;
    const scale = Math.min(1, (NEXT_W - 0.5) / pw, 2.4 / ph);
    ctx.save();
    ctx.translate(px + (NEXT_W - pw * scale) / 2, 1.05 + (2.4 - ph * scale) / 2);
    ctx.scale(scale, scale);
    for (const [cx, cy] of cells) drawCell(ctx, cx, cy, nextKind);
    ctx.restore();

    const dx = px + NEXT_W - 0.95;
    const dy = 3.3;
    rect(ctx, dx, dy, 0.72, 0.72, CORAL);
    rect(ctx, dx + 0.12, dy + 0.06, 0.36, 0.3, CREAM);
    rect(ctx, dx + 0.22, dy + 0.06, 0.16, 0.2, DARK);
    rect(ctx, dx + 0.14, dy + 0.42, 0.44, 0.24, CREAM);
    rect(ctx, dx + 0.22, dy + 0.48, 0.28, 0.05, MINT);
    rect(ctx, dx + 0.22, dy + 0.56, 0.2, 0.05, MINT);
  }

  const DIGITS: Record<string, string[]> = {
    '0': ['###', '#.#', '#.#', '#.#', '###'],
    '1': ['.#.', '##.', '.#.', '.#.', '###'],
    '2': ['##.', '..#', '.#.', '#..', '###'],
    '3': ['##.', '..#', '.#.', '..#', '##.'],
    '4': ['#.#', '#.#', '###', '..#', '..#'],
    '5': ['###', '#..', '##.', '..#', '##.'],
    '6': ['###', '#..', '###', '#.#', '###'],
    '7': ['###', '..#', '.#.', '.#.', '.#.'],
    '8': ['###', '#.#', '###', '#.#', '###'],
    '9': ['###', '#.#', '###', '..#', '###'],
  };

  function pixelText(ctx: CanvasRenderingContext2D, text: string, ox: number, oy: number, cell: number, color: string) {
    let cx = ox;
    for (const ch of text) {
      const rows = DIGITS[ch];
      if (rows) {
        rows.forEach((row, ry) => {
          [...row].forEach((bit, rx) => {
            if (bit === '#') rect(ctx, cx + rx * cell, oy + ry * cell, cell * 0.85, cell * 0.85, color);
          });
        });
        cx += 4 * cell;
      } else {
        cx += 2 * cell;
      }
    }
  }

  function labelBars(ctx: CanvasRenderingContext2D, px: number, y: number, accent: string) {
    rect(ctx, px + 0.5, y, 1.1, 0.2, CREAM);
    rect(ctx, px + 0.5, y, 0.16, 0.2, accent);
  }

  function drawHud(ctx: CanvasRenderingContext2D) {
    const px = W;
    rect(ctx, px, 4.2, NEXT_W, H - 4.2, PANEL);
    // Drive slot.
    rect(ctx, px + 0.4, 4.5, NEXT_W - 0.8, 1.1, DARK);
    rect(ctx, px + 0.6, 4.7, NEXT_W - 1.2, 0.28, GRID);
    rect(ctx, px + 0.6, 5.12, NEXT_W - 1.2, 0.18, GRID);
    rect(ctx, px + 0.6, 5.4, 1.1, 0.14, CORAL);
    // Score.
    labelBars(ctx, px, 5.95, MINT);
    pixelText(ctx, String(score).padStart(6, '0'), px + 0.45, 6.3, 0.135, MINT);
    // Lines.
    labelBars(ctx, px, 7.35, CORAL);
    pixelText(ctx, String(lines).padStart(3, '0'), px + 0.5, 7.7, 0.22, YELLOW);
    // Level bars.
    const level = Math.min(10, Math.floor(lines / 10) + 1);
    for (let i = 0; i < 10; i++) {
      rect(ctx, px + 0.5 + i * 0.31, 9.15, 0.2, 0.5, i < level ? MINT : GRID);
    }
    labelBars(ctx, px, 9.9, YELLOW);
    // Control hints.
    rect(ctx, px + 0.5, 10.45, 0.55, 0.45, CREAM);
    rect(ctx, px + 0.64, 10.58, 0.27, 0.2, DARK);
    for (let i = 0; i < 3; i++) rect(ctx, px + 1.3, 10.45 + i * 0.16, 1.6, 0.08, GRID);
    rect(ctx, px + 0.5, 11.15, 0.55, 0.45, CREAM);
    rect(ctx, px + 0.64, 11.28, 0.27, 0.2, DARK);
    for (let i = 0; i < 3; i++) rect(ctx, px + 1.3, 11.15 + i * 0.16, 1.6, 0.08, GRID);
    // Stacked disks at the foot of the panel.
    rect(ctx, px + 0.55, 12.35, 2.9, 0.38, CORAL);
    rect(ctx, px + 0.7, 12.82, 2.6, 0.38, YELLOW);
    rect(ctx, px + 0.85, 13.29, 2.3, 0.38, MINT);
  }

  function draw(ctx: CanvasRenderingContext2D) {
    rect(ctx, 0, 0, TOTAL_W, H, BG);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        if ((x + y) % 2 === 0) rect(ctx, x, y, 1, 1, FLOOR_ALT);
        rect(ctx, x, y, 1, 0.03, GRID);
        rect(ctx, x, y, 0.03, 1, GRID);
      }
    }
    // Sector boundaries every two cells.
    for (const sx of [2, 4, 6]) rect(ctx, sx - 0.025, 0, 0.05, H, PANEL_TOP);
    for (let sy = 2; sy < H; sy += 2) rect(ctx, 0, sy - 0.025, W, 0.05, PANEL_TOP);

    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const kind = board[y][x];
        if (kind) drawCell(ctx, x, y, kind);
      }
    }
    drawGhost(ctx);
    drawPiece(ctx);
    rect(ctx, 0, 0, 0.08, H, PANEL_TOP);
    rect(ctx, W - 0.08, 0, 0.08, H, PANEL_TOP);
    rect(ctx, 0, H - 0.12, W, 0.12, PANEL_TOP);
    drawNextPanel(ctx);
    drawHud(ctx);
  }

  return {
    width: TOTAL_W,
    height: H,
    get delay() {
      return delayNow();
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
