import type { PortalId, ZoneId } from '../core/ids';
import type { CardinalDirection, Rect } from '../core/math';
import type { BaseDefinition, SourceRef } from '../core/validation';

export type TileKind =
  | 'marble_floor'
  | 'mosaic_floor'
  | 'colonnade_floor'
  | 'stone_wall'
  | 'balustrade'
  | 'crucible_stone'
  | 'crucible_sand'
  | 'portal_threshold';

export type PropKind =
  | 'eternal_font'
  | 'marble_pillar'
  | 'lecture_arch'
  | 'library_arch'
  | 'study_bench'
  | 'training_dummy'
  | 'arena_plaque';

export interface ZonePropDef {
  readonly id: string;
  readonly kind: PropKind;
  /** Foot anchor X in world pixels. */
  readonly x: number;
  /** Foot anchor Y in world pixels (used for Y-depth ordering). */
  readonly y: number;
  /** Optional solid base collider; upper visual parts remain walkable behind. */
  readonly collider?: Rect;
}

export interface InteractableDef {
  readonly id: string;
  readonly kind: 'npc' | 'landmark';
  readonly name: string;
  readonly promptLabel: string;
  readonly x: number;
  readonly y: number;
  readonly facing: CardinalDirection;
  readonly interactRadius: number;
  readonly collider?: Rect;
  readonly dialoguePages: readonly string[];
  readonly sources: readonly SourceRef[];
  readonly canonStatus: 'canonical' | 'provisional_adaptation';
  readonly adaptationNotes: string;
}

export interface PortalTriggerDef {
  readonly id: PortalId;
  readonly label: string;
  readonly triggerRect: Rect;
  readonly targetZoneId: ZoneId;
  readonly targetSpawnX: number;
  readonly targetSpawnY: number;
  readonly targetFacing: CardinalDirection;
}

export interface ZoneTuningOverlay {
  readonly tileSizePx: number;
  readonly defaultPlayerSpeedPxPerSec: number;
  readonly note: string;
}

export interface ZoneDefinition extends BaseDefinition {
  readonly id: ZoneId;
  readonly displaySubtitle: string;
  readonly widthTiles: number;
  readonly heightTiles: number;
  readonly tileSizePx: number;
  readonly defaultSpawnX: number;
  readonly defaultSpawnY: number;
  readonly defaultFacing: CardinalDirection;
  readonly tiles: readonly (readonly TileKind[])[];
  readonly colliders: readonly Rect[];
  readonly props: readonly ZonePropDef[];
  readonly interactables: readonly InteractableDef[];
  readonly portals: readonly PortalTriggerDef[];
  readonly tuning: ZoneTuningOverlay;
}
