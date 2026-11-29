import type { InteractableDef } from '../content/schemas';
import { distanceBetween } from '../core/math';
import type { PlayerState } from './types';

/**
 * Finds the closest interactable within its interaction radius of the player's foot anchor.
 */
export function findNearestInteractable(
  player: PlayerState,
  interactables: readonly InteractableDef[],
): InteractableDef | null {
  let best: InteractableDef | null = null;
  let bestDist = Infinity;

  for (const item of interactables) {
    const dist = distanceBetween(player.x, player.y, item.x, item.y);
    if (dist <= item.interactRadius && dist < bestDist) {
      best = item;
      bestDist = dist;
    }
  }

  return best;
}

export function formatSourceCitation(item: InteractableDef): string {
  const first = item.sources[0];
  if (!first) {
    return 'source: unknown';
  }
  const fileName = first.path.split('/').pop() ?? first.path;
  return `${fileName} (uid: ${first.uid})`;
}
