import type { ZoneId } from '../core/ids';
import { aabbIntersects, type Rect } from '../core/math';
import { assertNoUnsafeUrl, validateBaseDefinition } from '../core/validation';
import type { ZoneDefinition } from './schemas';
import { ETERNAL_FONT_COURTS_ZONE } from './zones/eternalFontCourts';
import { TEMPUS_CRUCIBLE_APPROACH_ZONE } from './zones/tempusCrucibleApproach';

export interface ZoneRegistry {
  getZone(id: ZoneId): ZoneDefinition;
  listZones(): readonly ZoneDefinition[];
}

const DEFAULT_PLAYER_HALF_W = 14;
const DEFAULT_PLAYER_HALF_H = 10;

function playerBoundsAt(x: number, y: number): Rect {
  return {
    x: x - DEFAULT_PLAYER_HALF_W,
    y: y - DEFAULT_PLAYER_HALF_H * 2,
    width: DEFAULT_PLAYER_HALF_W * 2,
    height: DEFAULT_PLAYER_HALF_H * 2,
  };
}

function collectZoneColliders(zone: ZoneDefinition): Rect[] {
  const result: Rect[] = [...zone.colliders];
  for (const prop of zone.props) {
    if (prop.collider) {
      result.push(prop.collider);
    }
  }
  for (const item of zone.interactables) {
    if (item.collider) {
      result.push(item.collider);
    }
  }
  return result;
}

export function validateZoneDefinitions(zones: readonly ZoneDefinition[]): Map<ZoneId, ZoneDefinition> {
  const byId = new Map<ZoneId, ZoneDefinition>();

  for (const zone of zones) {
    validateBaseDefinition(zone);
    assertNoUnsafeUrl(zone.displaySubtitle, `${zone.id}.displaySubtitle`);
    if (byId.has(zone.id)) {
      throw new Error(`Duplicate zone id: ${zone.id}`);
    }
    if (zone.tiles.length !== zone.heightTiles) {
      throw new Error(`Zone ${zone.id} tile row count ${zone.tiles.length} !== ${zone.heightTiles}`);
    }
    for (let r = 0; r < zone.tiles.length; r += 1) {
      const row = zone.tiles[r];
      if (!row || row.length !== zone.widthTiles) {
        throw new Error(`Zone ${zone.id} row ${r} column count mismatch`);
      }
    }

    const interactableIds = new Set<string>();
    for (const item of zone.interactables) {
      if (interactableIds.has(item.id)) {
        throw new Error(`Duplicate interactable id "${item.id}" in zone ${zone.id}`);
      }
      interactableIds.add(item.id);
      assertNoUnsafeUrl(item.name, `${zone.id}.${item.id}.name`);
      assertNoUnsafeUrl(item.promptLabel, `${zone.id}.${item.id}.promptLabel`);
      if (item.sources.length === 0) {
        throw new Error(`Interactable ${item.id} in ${zone.id} must cite at least one source`);
      }
      if (item.dialoguePages.length === 0) {
        throw new Error(`Interactable ${item.id} in ${zone.id} must have >= 1 dialogue page`);
      }
      for (const page of item.dialoguePages) {
        assertNoUnsafeUrl(page, `${zone.id}.${item.id}.dialoguePages`);
      }
    }

    byId.set(zone.id, zone);
  }

  // Cross-reference validation for portals and spawns
  for (const zone of zones) {
    const defaultBox = playerBoundsAt(zone.defaultSpawnX, zone.defaultSpawnY);
    for (const c of collectZoneColliders(zone)) {
      if (aabbIntersects(defaultBox, c)) {
        throw new Error(`Zone ${zone.id} default spawn overlaps collider`);
      }
    }

    for (const portal of zone.portals) {
      const target = byId.get(portal.targetZoneId);
      if (!target) {
        throw new Error(
          `Portal ${portal.id} in ${zone.id} targets missing zone "${portal.targetZoneId}"`,
        );
      }
      const worldW = target.widthTiles * target.tileSizePx;
      const worldH = target.heightTiles * target.tileSizePx;
      if (
        portal.targetSpawnX < 0 ||
        portal.targetSpawnX > worldW ||
        portal.targetSpawnY < 0 ||
        portal.targetSpawnY > worldH
      ) {
        throw new Error(`Portal ${portal.id} spawn out of bounds in ${target.id}`);
      }
      const spawnBox = playerBoundsAt(portal.targetSpawnX, portal.targetSpawnY);
      for (const c of collectZoneColliders(target)) {
        if (aabbIntersects(spawnBox, c)) {
          throw new Error(`Portal ${portal.id} spawn overlaps collider in ${target.id}`);
        }
      }
      for (const targetPortal of target.portals) {
        if (aabbIntersects(spawnBox, targetPortal.triggerRect)) {
          throw new Error(
            `Portal ${portal.id} spawn overlaps return portal ${targetPortal.id} in ${target.id}`,
          );
        }
      }
    }
  }

  return byId;
}

export function createDefaultZoneRegistry(): ZoneRegistry {
  const zones = [ETERNAL_FONT_COURTS_ZONE, TEMPUS_CRUCIBLE_APPROACH_ZONE] as const;
  const byId = validateZoneDefinitions(zones);

  return {
    getZone(id: ZoneId): ZoneDefinition {
      const zone = byId.get(id);
      if (!zone) {
        throw new Error(`Unknown zone id: ${id}`);
      }
      return zone;
    },
    listZones(): readonly ZoneDefinition[] {
      return zones;
    },
  };
}
