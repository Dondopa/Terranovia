import type { ZoneRegistry } from '../content/registry';
import type { InteractableDef, ZoneDefinition } from '../content/schemas';
import { WorldClock } from '../core/clock';
import { TypedEventBus } from '../core/events';
import { asZoneId, type ZoneId } from '../core/ids';
import { aabbIntersects, type Rect } from '../core/math';
import { findNearestInteractable, formatSourceCitation } from './interaction';
import {
  computeMovementVector,
  PLAYER_FOOTPRINT_HEIGHT,
  PLAYER_HALF_WIDTH,
  playerFootRect,
  resolveMovementWithCollision,
} from './movement';
import type {
  DialogueState,
  MovementInput,
  PlayerState,
  WorldSimulationEvents,
  WorldSnapshot,
} from './types';

export const EMPTY_INPUT: MovementInput = {
  up: false,
  down: false,
  left: false,
  right: false,
};

export class WorldSimulation {
  readonly clock: WorldClock;
  readonly events: TypedEventBus<WorldSimulationEvents>;

  private readonly registry: ZoneRegistry;
  private activeZone: ZoneDefinition;
  private player: PlayerState;
  private activeDialogue: DialogueState | null = null;
  private cachedColliders: readonly Rect[] = [];

  constructor(registry: ZoneRegistry, initialZoneId: ZoneId = asZoneId('eternal_font_courts')) {
    this.registry = registry;
    this.clock = new WorldClock(60, 5);
    this.events = new TypedEventBus<WorldSimulationEvents>();

    const startZone = this.registry.getZone(initialZoneId);
    this.activeZone = startZone;
    this.cachedColliders = this.buildZoneColliders(startZone);
    this.player = {
      x: startZone.defaultSpawnX,
      y: startZone.defaultSpawnY,
      vx: 0,
      vy: 0,
      facing: startZone.defaultFacing,
      moving: false,
      halfWidth: PLAYER_HALF_WIDTH,
      footprintHeight: PLAYER_FOOTPRINT_HEIGHT,
      speedPxPerSec: startZone.tuning.defaultPlayerSpeedPxPerSec,
    };
  }

  private buildZoneColliders(zone: ZoneDefinition): Rect[] {
    const colliders: Rect[] = [...zone.colliders];
    for (const prop of zone.props) {
      if (prop.collider) {
        colliders.push(prop.collider);
      }
    }
    for (const item of zone.interactables) {
      if (item.collider) {
        colliders.push(item.collider);
      }
    }
    return colliders;
  }

  /**
   * Advances simulation using the fixed-timestep accumulator (60 Hz with bounded catch-up).
   */
  update(deltaSec: number, input: MovementInput): number {
    return this.clock.advance(deltaSec, (stepSec) => {
      this.stepFixed(stepSec, input);
    });
  }

  /**
   * Executes exactly one fixed simulation tick. Useful for deterministic tests.
   */
  stepFixed(stepSec: number, input: MovementInput): void {
    if (this.activeDialogue !== null) {
      this.player = {
        ...this.player,
        vx: 0,
        vy: 0,
        moving: false,
      };
      return;
    }

    const { dir, facing } = computeMovementVector(input);
    const vx = dir.x * this.player.speedPxPerSec;
    const vy = dir.y * this.player.speedPxPerSec;

    if (dir.x === 0 && dir.y === 0) {
      this.player = {
        ...this.player,
        vx: 0,
        vy: 0,
        moving: false,
      };
      return;
    }

    const worldW = this.activeZone.widthTiles * this.activeZone.tileSizePx;
    const worldH = this.activeZone.heightTiles * this.activeZone.tileSizePx;

    const nextPos = resolveMovementWithCollision(
      this.player.x,
      this.player.y,
      vx * stepSec,
      vy * stepSec,
      this.player.halfWidth,
      this.player.footprintHeight,
      this.cachedColliders,
      { width: worldW, height: worldH },
    );

    const moved = nextPos.x !== this.player.x || nextPos.y !== this.player.y;

    this.player = {
      ...this.player,
      x: nextPos.x,
      y: nextPos.y,
      vx,
      vy,
      facing: facing ?? this.player.facing,
      moving: moved,
    };

    // Check portal transitions after movement resolution
    const footBox = playerFootRect(
      this.player.x,
      this.player.y,
      this.player.halfWidth,
      this.player.footprintHeight,
    );

    for (const portal of this.activeZone.portals) {
      if (aabbIntersects(footBox, portal.triggerRect)) {
        this.transitionToZone(
          portal.targetZoneId,
          portal.targetSpawnX,
          portal.targetSpawnY,
          portal.targetFacing,
          portal.id,
        );
        break;
      }
    }
  }

  private transitionToZone(
    targetZoneId: ZoneId,
    spawnX: number,
    spawnY: number,
    facing: PlayerState['facing'],
    portalId: ZoneDefinition['portals'][number]['id'],
  ): void {
    const fromZoneId = this.activeZone.id;
    const nextZone = this.registry.getZone(targetZoneId);
    this.activeZone = nextZone;
    this.cachedColliders = this.buildZoneColliders(nextZone);
    this.activeDialogue = null;
    this.player = {
      ...this.player,
      x: spawnX,
      y: spawnY,
      vx: 0,
      vy: 0,
      facing,
      moving: false,
      speedPxPerSec: nextZone.tuning.defaultPlayerSpeedPxPerSec,
    };

    this.events.emit('zoneChanged', {
      fromZoneId,
      toZoneId: nextZone.id,
      portalId,
      spawnX,
      spawnY,
    });
  }

  getNearbyInteractable(): InteractableDef | null {
    if (this.activeDialogue !== null) {
      return null;
    }
    return findNearestInteractable(this.player, this.activeZone.interactables);
  }

  /**
   * Triggers interaction with the nearest interactable, or advances/closes open dialogue.
   */
  interact(): DialogueState | null {
    if (this.activeDialogue !== null) {
      const nextIndex = this.activeDialogue.pageIndex + 1;
      if (nextIndex < this.activeDialogue.pages.length) {
        this.activeDialogue = {
          ...this.activeDialogue,
          pageIndex: nextIndex,
        };
      } else {
        this.activeDialogue = null;
      }
      this.events.emit('dialogueUpdated', this.activeDialogue);
      return this.activeDialogue;
    }

    const target = findNearestInteractable(this.player, this.activeZone.interactables);
    if (!target) {
      return null;
    }

    this.activeDialogue = {
      interactableId: target.id,
      speaker: target.name,
      pages: target.dialoguePages,
      pageIndex: 0,
      sourceCite: formatSourceCitation(target),
    };
    this.player = {
      ...this.player,
      vx: 0,
      vy: 0,
      moving: false,
    };
    this.events.emit('dialogueUpdated', this.activeDialogue);
    return this.activeDialogue;
  }

  closeDialogue(): void {
    if (this.activeDialogue !== null) {
      this.activeDialogue = null;
      this.events.emit('dialogueUpdated', null);
    }
  }

  getSnapshot(): WorldSnapshot {
    return {
      tick: this.clock.ticks,
      elapsedSec: this.clock.elapsed,
      activeZone: this.activeZone,
      player: this.player,
      nearbyInteractable: this.getNearbyInteractable(),
      activeDialogue: this.activeDialogue,
      activeColliders: this.cachedColliders,
    };
  }
}
