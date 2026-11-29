import type { InteractableDef, ZoneDefinition } from '../content/schemas';
import type { PortalId, ZoneId } from '../core/ids';
import type { Direction8, Rect } from '../core/math';

export interface MovementInput {
  readonly up: boolean;
  readonly down: boolean;
  readonly left: boolean;
  readonly right: boolean;
}

export interface PlayerState {
  readonly x: number;
  readonly y: number;
  readonly vx: number;
  readonly vy: number;
  readonly facing: Direction8;
  readonly moving: boolean;
  readonly halfWidth: number;
  readonly footprintHeight: number;
  readonly speedPxPerSec: number;
}

export interface DialogueState {
  readonly interactableId: string;
  readonly speaker: string;
  readonly pages: readonly string[];
  readonly pageIndex: number;
  readonly sourceCite: string;
}

export interface ZoneTransitionEvent {
  readonly fromZoneId: ZoneId;
  readonly toZoneId: ZoneId;
  readonly portalId: PortalId;
  readonly spawnX: number;
  readonly spawnY: number;
}

export interface WorldSimulationEvents {
  zoneChanged: ZoneTransitionEvent;
  dialogueUpdated: DialogueState | null;
  [key: string]: unknown;
}

export interface WorldSnapshot {
  readonly tick: number;
  readonly elapsedSec: number;
  readonly activeZone: ZoneDefinition;
  readonly player: PlayerState;
  readonly nearbyInteractable: InteractableDef | null;
  readonly activeDialogue: DialogueState | null;
  readonly activeColliders: readonly Rect[];
}
