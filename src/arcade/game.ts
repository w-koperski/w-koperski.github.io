export type Direction = 'up'|'down'|'left'|'right';

export interface Game {
  width: number;
  height: number;
  delay: number;
  score: number;
  result: 'playing'|'won'|'lost';
  input(key: Direction): void;
  tick(): void;
  draw(ctx: CanvasRenderingContext2D): void;
}
