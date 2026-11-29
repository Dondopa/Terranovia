import { describe, expect, it } from 'vitest';
import { direction8ToCardinal, normalizeDirection } from '../../src/core/math';
import { computeFootDepth } from '../../src/simulation/depth';
import {
  computeMovementVector,
  PLAYER_FOOTPRINT_HEIGHT,
  PLAYER_HALF_WIDTH,
  resolveMovementWithCollision,
} from '../../src/simulation/movement';

describe('movement and collision simulation', () => {
  it('normalizes diagonal movement so diagonal speed equals cardinal speed', () => {
    const cardinal = computeMovementVector({ up: false, down: false, left: false, right: true });
    const diagonal = computeMovementVector({ up: true, down: false, left: false, right: true });

    expect(cardinal.dir).toEqual({ x: 1, y: 0 });
    expect(cardinal.facing).toBe('E');

    const diagMag = Math.hypot(diagonal.dir.x, diagonal.dir.y);
    expect(diagMag).toBeCloseTo(1, 10);
    expect(diagonal.dir.x).toBeCloseTo(Math.SQRT1_2, 10);
    expect(diagonal.dir.y).toBeCloseTo(-Math.SQRT1_2, 10);
    expect(diagonal.facing).toBe('NE');

    // Verify helper directly
    expect(normalizeDirection(0, 0)).toEqual({ x: 0, y: 0 });
  });

  it('cancels opposing directional inputs cleanly', () => {
    const cancelled = computeMovementVector({ up: true, down: true, left: true, right: true });
    expect(cancelled.dir).toEqual({ x: 0, y: 0 });
    expect(cancelled.facing).toBeNull();
  });

  it('prevents wall clipping and slides along axis-aligned obstacles', () => {
    const wall = { x: 200, y: 100, width: 48, height: 200 };
    // Player approaching wall from the left while moving diagonally NE
    const startX = 182;
    const startY = 200;
    const next = resolveMovementWithCollision(
      startX,
      startY,
      10,
      -10,
      PLAYER_HALF_WIDTH,
      PLAYER_FOOTPRINT_HEIGHT,
      [wall],
      { width: 800, height: 600 },
    );

    // X stops flush at wall.x - halfWidth (200 - 14 = 186), Y slides up freely
    expect(next.x).toBe(wall.x - PLAYER_HALF_WIDTH);
    expect(next.y).toBe(190);
  });

  it('clamps movement within world bounds', () => {
    const next = resolveMovementWithCollision(
      20,
      25,
      -50,
      -50,
      PLAYER_HALF_WIDTH,
      PLAYER_FOOTPRINT_HEIGHT,
      [],
      { width: 400, height: 300 },
    );

    expect(next.x).toBe(PLAYER_HALF_WIDTH);
    expect(next.y).toBe(PLAYER_FOOTPRINT_HEIGHT);
  });

  it('maps 8-way facing to 4 cardinal animation directions and orders depth by foot Y', () => {
    expect(direction8ToCardinal('NE')).toBe('E');
    expect(direction8ToCardinal('SW')).toBe('W');
    expect(direction8ToCardinal('N')).toBe('N');
    expect(direction8ToCardinal('S')).toBe('S');

    const behindDepth = computeFootDepth(399);
    const propDepth = computeFootDepth(480);
    const frontDepth = computeFootDepth(481);

    expect(behindDepth).toBeLessThan(propDepth);
    expect(frontDepth).toBeGreaterThan(propDepth);
  });
});
