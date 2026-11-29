export type CardinalDirection = 'N' | 'E' | 'S' | 'W';
export type Direction8 = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';

export interface Vec2 {
  readonly x: number;
  readonly y: number;
}

export interface Rect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export const INV_SQRT2 = Math.SQRT1_2;

export function clamp(value: number, min: number, max: number): number {
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

/**
 * Normalizes raw integer input axes (-1, 0, 1) to unit length.
 * Guarantees no diagonal speed gain: ||(nx, ny)|| === 1 when moving.
 */
export function normalizeDirection(rawX: number, rawY: number): Vec2 {
  if (rawX === 0 && rawY === 0) {
    return { x: 0, y: 0 };
  }
  const len = Math.hypot(rawX, rawY);
  if (len === 0) {
    return { x: 0, y: 0 };
  }
  return { x: rawX / len, y: rawY / len };
}

export function vectorToDirection8(dx: number, dy: number): Direction8 | null {
  if (dx === 0 && dy === 0) {
    return null;
  }
  if (dx === 0 && dy < 0) return 'N';
  if (dx > 0 && dy < 0) return 'NE';
  if (dx > 0 && dy === 0) return 'E';
  if (dx > 0 && dy > 0) return 'SE';
  if (dx === 0 && dy > 0) return 'S';
  if (dx < 0 && dy > 0) return 'SW';
  if (dx < 0 && dy === 0) return 'W';
  return 'NW';
}

/**
 * Maps 8-way facing to the 4 cardinal animation clips in M1.
 * Horizontal preference for diagonals reads naturally in 3/4 overhead JRPGs.
 */
export function direction8ToCardinal(dir: Direction8): CardinalDirection {
  switch (dir) {
    case 'N':
      return 'N';
    case 'S':
      return 'S';
    case 'E':
    case 'NE':
    case 'SE':
      return 'E';
    case 'W':
    case 'NW':
    case 'SW':
      return 'W';
  }
}

export function aabbIntersects(a: Rect, b: Rect): boolean {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

export function distanceBetween(ax: number, ay: number, bx: number, by: number): number {
  return Math.hypot(bx - ax, by - ay);
}
