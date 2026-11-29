import {
  aabbIntersects,
  clamp,
  normalizeDirection,
  vectorToDirection8,
  type Direction8,
  type Rect,
  type Vec2,
} from '../core/math';
import type { MovementInput } from './types';

export const PLAYER_HALF_WIDTH = 14;
export const PLAYER_FOOTPRINT_HEIGHT = 20;

export function playerFootRect(
  x: number,
  y: number,
  halfWidth = PLAYER_HALF_WIDTH,
  footprintHeight = PLAYER_FOOTPRINT_HEIGHT,
): Rect {
  return {
    x: x - halfWidth,
    y: y - footprintHeight,
    width: halfWidth * 2,
    height: footprintHeight,
  };
}

export interface NormalizedMove {
  readonly dir: Vec2;
  readonly facing: Direction8 | null;
}

export function computeMovementVector(input: MovementInput): NormalizedMove {
  const rawX = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const rawY = (input.down ? 1 : 0) - (input.up ? 1 : 0);
  const dir = normalizeDirection(rawX, rawY);
  const facing = vectorToDirection8(rawX, rawY);
  return { dir, facing };
}

export interface CollisionBounds {
  readonly width: number;
  readonly height: number;
}

export function resolveMovementWithCollision(
  startX: number,
  startY: number,
  deltaX: number,
  deltaY: number,
  halfWidth: number,
  footprintHeight: number,
  colliders: readonly Rect[],
  worldBounds: CollisionBounds,
): Vec2 {
  const minX = halfWidth;
  const maxX = Math.max(halfWidth, worldBounds.width - halfWidth);
  const minY = footprintHeight;
  const maxY = Math.max(footprintHeight, worldBounds.height);

  // Resolve X axis first
  let resolvedX = clamp(startX + deltaX, minX, maxX);
  if (deltaX !== 0) {
    const boxX = playerFootRect(resolvedX, startY, halfWidth, footprintHeight);
    for (const c of colliders) {
      if (aabbIntersects(boxX, c)) {
        if (deltaX > 0) {
          resolvedX = Math.min(resolvedX, c.x - halfWidth);
        } else {
          resolvedX = Math.max(resolvedX, c.x + c.width + halfWidth);
        }
      }
    }
    resolvedX = clamp(resolvedX, minX, maxX);
  }

  // Resolve Y axis using resolvedX
  let resolvedY = clamp(startY + deltaY, minY, maxY);
  if (deltaY !== 0) {
    const boxY = playerFootRect(resolvedX, resolvedY, halfWidth, footprintHeight);
    for (const c of colliders) {
      if (aabbIntersects(boxY, c)) {
        if (deltaY > 0) {
          resolvedY = Math.min(resolvedY, c.y);
        } else {
          resolvedY = Math.max(resolvedY, c.y + c.height + footprintHeight);
        }
      }
    }
    resolvedY = clamp(resolvedY, minY, maxY);
  }

  return { x: resolvedX, y: resolvedY };
}
