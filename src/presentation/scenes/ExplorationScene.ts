import Phaser from 'phaser';
import { createDefaultZoneRegistry } from '../../content/registry';
import type { InteractableDef, PropKind, TileKind, ZoneDefinition } from '../../content/schemas';
import { direction8ToCardinal } from '../../core/math';
import { computeFootDepth } from '../../simulation/depth';
import type { MovementInput } from '../../simulation/types';
import { WorldSimulation } from '../../simulation/world';
import { ensurePlaceholderTextures } from '../assets/placeholderTextures';
import { HudController } from '../hud/HudController';

const TILE_TEXTURE_MAP: Record<TileKind, string> = {
  marble_floor: 'tile_marble_floor',
  mosaic_floor: 'tile_mosaic_floor',
  colonnade_floor: 'tile_colonnade_floor',
  stone_wall: 'tile_stone_wall',
  balustrade: 'tile_balustrade',
  crucible_stone: 'tile_crucible_stone',
  crucible_sand: 'tile_crucible_sand',
  portal_threshold: 'tile_portal_threshold',
};

const PROP_TEXTURE_MAP: Record<PropKind, string> = {
  eternal_font: 'prop_eternal_font',
  marble_pillar: 'prop_marble_pillar',
  lecture_arch: 'prop_lecture_arch',
  library_arch: 'prop_library_arch',
  study_bench: 'prop_study_bench',
  training_dummy: 'prop_training_dummy',
  arena_plaque: 'prop_arena_plaque',
};

function npcSpritePrefix(interactableId: string): { sheet: string; prefix: string } {
  if (interactableId === 'npc_library_runner') {
    return { sheet: 'npc_runner_sheet', prefix: 'npc_runner' };
  }
  if (interactableId === 'npc_crucible_warden') {
    return { sheet: 'npc_warden_sheet', prefix: 'npc_warden' };
  }
  return { sheet: 'npc_proctor_sheet', prefix: 'npc_proctor' };
}

interface KeyBindings {
  readonly w: Phaser.Input.Keyboard.Key;
  readonly a: Phaser.Input.Keyboard.Key;
  readonly s: Phaser.Input.Keyboard.Key;
  readonly d: Phaser.Input.Keyboard.Key;
  readonly up: Phaser.Input.Keyboard.Key;
  readonly down: Phaser.Input.Keyboard.Key;
  readonly left: Phaser.Input.Keyboard.Key;
  readonly right: Phaser.Input.Keyboard.Key;
}

export class ExplorationScene extends Phaser.Scene {
  private simulation!: WorldSimulation;
  private hud!: HudController;
  private keys!: KeyBindings;
  private pendingInteract = false;
  private pendingCloseDialogue = false;
  private pendingToggleDebug = false;

  private playerSprite!: Phaser.GameObjects.Sprite;
  private promptMarker!: Phaser.GameObjects.Text;
  private debugGraphics!: Phaser.GameObjects.Graphics;
  private zoneLayer!: Phaser.GameObjects.Container;
  private propSprites: Phaser.GameObjects.Image[] = [];
  private npcSprites: Map<string, Phaser.GameObjects.Sprite> = new Map();
  private currentAnimKey = 'player-idle-N';

  constructor() {
    super({ key: 'ExplorationScene' });
  }

  create(): void {
    ensurePlaceholderTextures(this);

    const registry = createDefaultZoneRegistry();
    this.simulation = new WorldSimulation(registry);
    this.hud = new HudController();

    this.keys = this.bindKeys();

    this.zoneLayer = this.add.container(0, 0);
    this.zoneLayer.setDepth(-1000);

    this.playerSprite = this.add.sprite(0, 0, 'player_sheet', 0);
    this.playerSprite.setOrigin(0.5, 1);

    this.promptMarker = this.add.text(0, 0, 'E', {
      fontFamily: 'monospace',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#f0c975',
      backgroundColor: '#101629',
      padding: { x: 5, y: 2 },
    });
    this.promptMarker.setOrigin(0.5, 1);
    this.promptMarker.setDepth(100000);
    this.promptMarker.setVisible(false);

    this.debugGraphics = this.add.graphics();
    this.debugGraphics.setDepth(99000);

    const initial = this.simulation.getSnapshot();
    this.buildZonePresentation(initial.activeZone);
    this.syncPlayerPresentation();

    this.cameras.main.setRoundPixels(true);
    this.cameras.main.startFollow(this.playerSprite, true, 0.25, 0.25);

    this.simulation.events.on('zoneChanged', () => {
      const next = this.simulation.getSnapshot();
      this.buildZonePresentation(next.activeZone);
      this.syncPlayerPresentation();
      this.cameras.main.centerOn(this.playerSprite.x, this.playerSprite.y);
      this.cameras.main.fadeIn(180, 10, 14, 24);
    });

    this.hud.sync(
      this.simulation.getSnapshot(),
      this.currentAnimKey,
      this.cameras.main.scrollX,
      this.cameras.main.scrollY,
    );
  }

  private bindKeys(): KeyBindings {
    const kb = this.input.keyboard;
    if (!kb) {
      throw new Error('Keyboard input plugin unavailable');
    }

    const onInteract = (event: KeyboardEvent): void => {
      if (!event.repeat) {
        this.pendingInteract = true;
      }
    };
    kb.on('keydown-E', onInteract);
    kb.on('keydown-SPACE', onInteract);
    kb.on('keydown-ENTER', onInteract);

    kb.on('keydown-ESC', (event: KeyboardEvent) => {
      if (!event.repeat) {
        this.pendingCloseDialogue = true;
      }
    });
    kb.on('keydown-F3', (event: KeyboardEvent) => {
      event.preventDefault();
      if (!event.repeat) {
        this.pendingToggleDebug = true;
      }
    });

    return {
      w: kb.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      a: kb.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      s: kb.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      d: kb.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      up: kb.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
      down: kb.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
      left: kb.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
      right: kb.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
    };
  }

  private clearZonePresentation(): void {
    this.zoneLayer.removeAll(true);
    for (const img of this.propSprites) {
      img.destroy();
    }
    this.propSprites = [];
    for (const sprite of this.npcSprites.values()) {
      sprite.destroy();
    }
    this.npcSprites.clear();
  }

  private buildZonePresentation(zone: ZoneDefinition): void {
    this.clearZonePresentation();

    const tileSize = zone.tileSizePx;
    const worldW = zone.widthTiles * tileSize;
    const worldH = zone.heightTiles * tileSize;

    // Ground tiles
    for (let r = 0; r < zone.tiles.length; r += 1) {
      const row = zone.tiles[r];
      if (!row) continue;
      for (let c = 0; c < row.length; c += 1) {
        const kind = row[c];
        if (!kind) continue;
        const texKey = TILE_TEXTURE_MAP[kind];
        const tileImg = this.add.image(c * tileSize, r * tileSize, texKey).setOrigin(0, 0);
        this.zoneLayer.add(tileImg);
      }
    }

    // Portal labels so the test exit is unmistakably legible without clipping at map edges
    for (const portal of zone.portals) {
      const rect = portal.triggerRect;
      const isLeftEdge = rect.x <= tileSize;
      const isRightEdge = rect.x + rect.width >= worldW - tileSize;
      const labelX = isLeftEdge ? 8 : isRightEdge ? worldW - 8 : rect.x + rect.width / 2;
      const originX = isLeftEdge ? 0 : isRightEdge ? 1 : 0.5;
      const labelY = Math.max(14, rect.y - 14);
      const portalSign = this.add
        .text(labelX, labelY, portal.label, {
          fontFamily: 'monospace',
          fontSize: '11px',
          color: '#dce8ff',
          backgroundColor: 'rgba(13, 18, 32, 0.88)',
          padding: { x: 5, y: 2 },
        })
        .setOrigin(originX, 0.5);
      this.zoneLayer.add(portalSign);
    }

    // Foot-anchored props (Y-depth sorted)
    for (const prop of zone.props) {
      const texKey = PROP_TEXTURE_MAP[prop.kind];
      const propImg = this.add.image(prop.x, prop.y, texKey).setOrigin(0.5, 1);
      propImg.setDepth(computeFootDepth(prop.y));
      this.propSprites.push(propImg);
    }

    // Provisional NPCs (foot-anchored & animated)
    for (const item of zone.interactables) {
      if (item.kind !== 'npc') {
        continue;
      }
      const { sheet, prefix } = npcSpritePrefix(item.id);
      const npcSprite = this.add.sprite(item.x, item.y, sheet, 0).setOrigin(0.5, 1);
      npcSprite.setDepth(computeFootDepth(item.y));
      npcSprite.play(`${prefix}-idle-${item.facing}`);
      this.npcSprites.set(item.id, npcSprite);
    }

    this.cameras.main.setBounds(0, 0, worldW, worldH);
  }

  private readMovementInput(): MovementInput {
    return {
      up: this.keys.w.isDown || this.keys.up.isDown,
      down: this.keys.s.isDown || this.keys.down.isDown,
      left: this.keys.a.isDown || this.keys.left.isDown,
      right: this.keys.d.isDown || this.keys.right.isDown,
    };
  }

  override update(_time: number, deltaMs: number): void {
    if (this.pendingToggleDebug) {
      this.pendingToggleDebug = false;
      this.hud.toggleDebug();
    }
    if (this.pendingCloseDialogue) {
      this.pendingCloseDialogue = false;
      this.simulation.closeDialogue();
    }
    if (this.pendingInteract) {
      this.pendingInteract = false;
      this.simulation.interact();
    }

    const input = this.readMovementInput();
    this.simulation.update(deltaMs / 1000, input);

    this.syncPlayerPresentation();
    const snapshot = this.simulation.getSnapshot();
    this.syncWorldPrompt(snapshot.nearbyInteractable, snapshot.activeDialogue !== null);
    this.drawDebugOverlay(snapshot);

    this.hud.sync(
      snapshot,
      this.currentAnimKey,
      this.cameras.main.scrollX,
      this.cameras.main.scrollY,
    );
  }

  private syncPlayerPresentation(): void {
    const { player } = this.simulation.getSnapshot();
    this.playerSprite.setPosition(Math.round(player.x), Math.round(player.y));
    this.playerSprite.setDepth(computeFootDepth(player.y));

    const cardinal = direction8ToCardinal(player.facing);
    const clip = player.moving ? 'walk' : 'idle';
    const nextAnimKey = `player-${clip}-${cardinal}`;
    if (this.currentAnimKey !== nextAnimKey || !this.playerSprite.anims.isPlaying) {
      this.currentAnimKey = nextAnimKey;
      this.playerSprite.play(nextAnimKey, true);
    }
  }

  private syncWorldPrompt(nearby: InteractableDef | null, dialogueActive: boolean): void {
    if (!nearby || dialogueActive) {
      this.promptMarker.setVisible(false);
      return;
    }
    const yOffset = nearby.kind === 'npc' ? 90 : 48;
    this.promptMarker.setPosition(Math.round(nearby.x), Math.round(nearby.y - yOffset));
    this.promptMarker.setVisible(true);
  }

  private drawDebugOverlay(snapshot: ReturnType<WorldSimulation['getSnapshot']>): void {
    this.debugGraphics.clear();
    if (!this.hud.isDebugVisible()) {
      return;
    }

    // Solid colliders (subtle crimson outline)
    this.debugGraphics.lineStyle(1, 0xff6b6b, 0.65);
    for (const c of snapshot.activeColliders) {
      this.debugGraphics.strokeRect(c.x, c.y, c.width, c.height);
    }

    // Portal triggers (cyan)
    this.debugGraphics.lineStyle(2, 0x67d8ff, 0.85);
    for (const portal of snapshot.activeZone.portals) {
      const r = portal.triggerRect;
      this.debugGraphics.strokeRect(r.x, r.y, r.width, r.height);
    }

    // Player foot hitbox (bright green)
    const { player } = snapshot;
    this.debugGraphics.lineStyle(2, 0x5dff9b, 0.95);
    this.debugGraphics.strokeRect(
      player.x - player.halfWidth,
      player.y - player.footprintHeight,
      player.halfWidth * 2,
      player.footprintHeight,
    );
  }
}
