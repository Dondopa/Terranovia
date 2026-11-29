import type Phaser from 'phaser';
import type { CardinalDirection } from '../../core/math';

export const PLAYER_FRAME_W = 48;
export const PLAYER_FRAME_H = 84;
export const PLAYER_FRAMES_PER_ROW = 6; // 0-1 idle, 2-5 walk

const DIRECTIONS: readonly CardinalDirection[] = ['S', 'N', 'W', 'E'];

function createCanvas(scene: Phaser.Scene, key: string, w: number, h: number): CanvasRenderingContext2D | null {
  if (scene.textures.exists(key)) {
    return null;
  }
  const canvasTex = scene.textures.createCanvas(key, w, h);
  if (!canvasTex) {
    throw new Error(`Failed to create canvas texture: ${key}`);
  }
  const ctx = canvasTex.getContext();
  ctx.imageSmoothingEnabled = false;
  return ctx;
}

function finishCanvas(scene: Phaser.Scene, key: string): void {
  const tex = scene.textures.get(key) as Phaser.Textures.CanvasTexture;
  tex.refresh();
}

/**
 * Helper to paint crisp 2x2 pixel blocks onto a 48px-scale canvas without subpixel blur.
 */
function px(
  ctx: CanvasRenderingContext2D,
  gx: number,
  gy: number,
  gw: number,
  gh: number,
  color: string,
  scale = 2,
): void {
  ctx.fillStyle = color;
  ctx.fillRect(gx * scale, gy * scale, gw * scale, gh * scale);
}

function generateTileTextures(scene: Phaser.Scene): void {
  // 1. White marble floor (48x48)
  {
    const ctx = createCanvas(scene, 'tile_marble_floor', 48, 48);
    if (ctx) {
      ctx.fillStyle = '#dde3ee';
      ctx.fillRect(0, 0, 48, 48);
      ctx.fillStyle = '#cfd7e6';
      ctx.fillRect(0, 46, 48, 2);
      ctx.fillRect(46, 0, 2, 48);
      ctx.fillStyle = '#eef2fa';
      ctx.fillRect(2, 2, 44, 2);
      ctx.fillRect(2, 2, 2, 44);
      // Subtle marble vein
      ctx.fillStyle = '#c4cde0';
      ctx.fillRect(10, 14, 12, 2);
      ctx.fillRect(20, 16, 8, 2);
      ctx.fillRect(28, 30, 10, 2);
      finishCanvas(scene, 'tile_marble_floor');
    }
  }

  // 2. Central mosaic / stained-glass mana pattern floor (48x48)
  {
    const ctx = createCanvas(scene, 'tile_mosaic_floor', 48, 48);
    if (ctx) {
      ctx.fillStyle = '#d3dcf0';
      ctx.fillRect(0, 0, 48, 48);
      ctx.fillStyle = '#9db2df';
      ctx.fillRect(2, 2, 44, 44);
      ctx.fillStyle = '#e7edf9';
      ctx.fillRect(6, 6, 36, 36);
      // Arcane diamond inlay
      ctx.fillStyle = '#6f89cc';
      ctx.fillRect(20, 10, 8, 28);
      ctx.fillRect(10, 20, 28, 8);
      ctx.fillStyle = '#f0c975';
      ctx.fillRect(20, 20, 8, 8);
      finishCanvas(scene, 'tile_mosaic_floor');
    }
  }

  // 3. Colonnade walkway floor (48x48)
  {
    const ctx = createCanvas(scene, 'tile_colonnade_floor', 48, 48);
    if (ctx) {
      ctx.fillStyle = '#c8d1e4';
      ctx.fillRect(0, 0, 48, 48);
      ctx.fillStyle = '#b4bfd6';
      ctx.fillRect(0, 22, 48, 4);
      ctx.fillRect(22, 0, 4, 48);
      ctx.fillStyle = '#dce3f2';
      ctx.fillRect(4, 4, 16, 16);
      ctx.fillRect(28, 4, 16, 16);
      ctx.fillRect(4, 28, 16, 16);
      ctx.fillRect(28, 28, 16, 16);
      finishCanvas(scene, 'tile_colonnade_floor');
    }
  }

  // 4. Three-quarter stone wall (48x48)
  {
    const ctx = createCanvas(scene, 'tile_stone_wall', 48, 48);
    if (ctx) {
      // Top cap
      ctx.fillStyle = '#9aa6bf';
      ctx.fillRect(0, 0, 48, 20);
      ctx.fillStyle = '#bcc6db';
      ctx.fillRect(0, 0, 48, 4);
      // Front 3/4 vertical face
      ctx.fillStyle = '#5c667f';
      ctx.fillRect(0, 20, 48, 28);
      ctx.fillStyle = '#475066';
      ctx.fillRect(0, 34, 48, 2);
      ctx.fillRect(22, 20, 2, 14);
      ctx.fillRect(10, 36, 2, 12);
      ctx.fillRect(36, 36, 2, 12);
      ctx.fillStyle = '#333a4d';
      ctx.fillRect(0, 44, 48, 4);
      finishCanvas(scene, 'tile_stone_wall');
    }
  }

  // 5. Marble balustrade (48x48)
  {
    const ctx = createCanvas(scene, 'tile_balustrade', 48, 48);
    if (ctx) {
      ctx.fillStyle = '#b9c3d8';
      ctx.fillRect(0, 0, 48, 48);
      // Rail top
      ctx.fillStyle = '#eef2fb';
      ctx.fillRect(0, 6, 48, 10);
      ctx.fillStyle = '#909db8';
      ctx.fillRect(0, 16, 48, 4);
      // Baluster posts
      ctx.fillStyle = '#6d7894';
      ctx.fillRect(4, 20, 8, 20);
      ctx.fillRect(20, 20, 8, 20);
      ctx.fillRect(36, 20, 8, 20);
      ctx.fillStyle = '#566078';
      ctx.fillRect(0, 40, 48, 8);
      finishCanvas(scene, 'tile_balustrade');
    }
  }

  // 6. Tempus Crucible reinforced stone (48x48)
  {
    const ctx = createCanvas(scene, 'tile_crucible_stone', 48, 48);
    if (ctx) {
      ctx.fillStyle = '#8b8e99';
      ctx.fillRect(0, 0, 48, 48);
      ctx.fillStyle = '#747782';
      ctx.fillRect(0, 46, 48, 2);
      ctx.fillRect(46, 0, 2, 48);
      ctx.fillStyle = '#a2a5b0';
      ctx.fillRect(2, 2, 44, 2);
      ctx.fillRect(16, 16, 16, 16);
      ctx.fillStyle = '#7b7e89';
      ctx.fillRect(18, 18, 12, 12);
      finishCanvas(scene, 'tile_crucible_stone');
    }
  }

  // 7. Tempus Crucible training sand (48x48)
  {
    const ctx = createCanvas(scene, 'tile_crucible_sand', 48, 48);
    if (ctx) {
      ctx.fillStyle = '#c8b48c';
      ctx.fillRect(0, 0, 48, 48);
      ctx.fillStyle = '#b9a378';
      ctx.fillRect(6, 10, 6, 4);
      ctx.fillRect(28, 18, 8, 4);
      ctx.fillRect(14, 34, 6, 4);
      ctx.fillStyle = '#d7c5a1';
      ctx.fillRect(34, 8, 4, 4);
      ctx.fillRect(8, 26, 4, 4);
      finishCanvas(scene, 'tile_crucible_sand');
    }
  }

  // 8. Zone exit portal threshold (48x48)
  {
    const ctx = createCanvas(scene, 'tile_portal_threshold', 48, 48);
    if (ctx) {
      ctx.fillStyle = '#9aa8cf';
      ctx.fillRect(0, 0, 48, 48);
      ctx.fillStyle = '#5e78c4';
      ctx.fillRect(4, 4, 40, 40);
      ctx.fillStyle = '#89b7ff';
      ctx.fillRect(10, 10, 28, 28);
      ctx.fillStyle = '#d6ecff';
      ctx.fillRect(18, 18, 12, 12);
      finishCanvas(scene, 'tile_portal_threshold');
    }
  }
}

function generatePropTextures(scene: Phaser.Scene): void {
  // Eternal Font (144x156, foot-anchored at bottom-center)
  {
    const ctx = createCanvas(scene, 'prop_eternal_font', 144, 156);
    if (ctx) {
      // Soft ground shadow
      ctx.fillStyle = 'rgba(18, 24, 42, 0.32)';
      ctx.fillRect(8, 124, 128, 28);
      // Outer marble rim
      ctx.fillStyle = '#98a6c4';
      ctx.fillRect(12, 86, 120, 60);
      ctx.fillStyle = '#edf2fc';
      ctx.fillRect(16, 76, 112, 54);
      ctx.fillStyle = '#cad4ea';
      ctx.fillRect(22, 82, 100, 40);
      // Luminous mana water basin
      ctx.fillStyle = '#3c78d8';
      ctx.fillRect(26, 86, 92, 32);
      ctx.fillStyle = '#6ec2ff';
      ctx.fillRect(34, 92, 76, 20);
      ctx.fillStyle = '#b9eeff';
      ctx.fillRect(48, 96, 48, 10);
      // Central tiered spire
      ctx.fillStyle = '#8f9dbb';
      ctx.fillRect(60, 24, 24, 80);
      ctx.fillStyle = '#eef3fc';
      ctx.fillRect(64, 24, 16, 76);
      // Upper chalice bowl
      ctx.fillStyle = '#a3b2cf';
      ctx.fillRect(48, 44, 48, 16);
      ctx.fillStyle = '#6ec2ff';
      ctx.fillRect(52, 40, 40, 8);
      // Arcane crystal finial at top
      ctx.fillStyle = '#75d5ff';
      ctx.fillRect(66, 8, 12, 18);
      ctx.fillStyle = '#e2f7ff';
      ctx.fillRect(70, 12, 4, 10);
      finishCanvas(scene, 'prop_eternal_font');
    }
  }

  // White-marble fluted pillar (48x112)
  {
    const ctx = createCanvas(scene, 'prop_marble_pillar', 48, 112);
    if (ctx) {
      ctx.fillStyle = 'rgba(18, 24, 42, 0.3)';
      ctx.fillRect(6, 98, 36, 12);
      // Base plinth
      ctx.fillStyle = '#8b97b4';
      ctx.fillRect(6, 88, 36, 18);
      ctx.fillStyle = '#dce3f3';
      ctx.fillRect(8, 84, 32, 10);
      // Tall column shaft
      ctx.fillStyle = '#c5cfe4';
      ctx.fillRect(12, 16, 24, 70);
      ctx.fillStyle = '#eef2fb';
      ctx.fillRect(14, 16, 14, 70);
      ctx.fillStyle = '#9aa7c4';
      ctx.fillRect(18, 18, 2, 66);
      ctx.fillRect(28, 18, 2, 66);
      // Capital
      ctx.fillStyle = '#eef2fb';
      ctx.fillRect(6, 6, 36, 12);
      ctx.fillStyle = '#8b97b4';
      ctx.fillRect(8, 16, 32, 4);
      finishCanvas(scene, 'prop_marble_pillar');
    }
  }

  // Grand Lecture Hall Arch (96x96)
  {
    const ctx = createCanvas(scene, 'prop_lecture_arch', 96, 96);
    if (ctx) {
      ctx.fillStyle = '#8995b2';
      ctx.fillRect(4, 8, 88, 88);
      ctx.fillStyle = '#dfe6f5';
      ctx.fillRect(8, 12, 80, 80);
      // Double doors
      ctx.fillStyle = '#5f3b26';
      ctx.fillRect(18, 34, 28, 60);
      ctx.fillRect(50, 34, 28, 60);
      ctx.fillStyle = '#7b4f33';
      ctx.fillRect(22, 38, 20, 52);
      ctx.fillRect(54, 38, 20, 52);
      // Brass handles + transom
      ctx.fillStyle = '#f0c975';
      ctx.fillRect(42, 62, 4, 8);
      ctx.fillRect(50, 62, 4, 8);
      ctx.fillStyle = '#7ea8ff';
      ctx.fillRect(24, 18, 48, 12);
      finishCanvas(scene, 'prop_lecture_arch');
    }
  }

  // Grand Library Portal Arch (96x96)
  {
    const ctx = createCanvas(scene, 'prop_library_arch', 96, 96);
    if (ctx) {
      ctx.fillStyle = '#6c7798';
      ctx.fillRect(4, 8, 88, 88);
      ctx.fillStyle = '#c8d2ea';
      ctx.fillRect(8, 12, 80, 80);
      // Indigo arcane double doors
      ctx.fillStyle = '#252d52';
      ctx.fillRect(18, 34, 28, 60);
      ctx.fillRect(50, 34, 28, 60);
      ctx.fillStyle = '#364378';
      ctx.fillRect(22, 38, 20, 52);
      ctx.fillRect(54, 38, 20, 52);
      // Gold ward crest
      ctx.fillStyle = '#f0c975';
      ctx.fillRect(42, 16, 12, 12);
      ctx.fillRect(42, 58, 4, 10);
      ctx.fillRect(50, 58, 4, 10);
      finishCanvas(scene, 'prop_library_arch');
    }
  }

  // Study Bench (72x44)
  {
    const ctx = createCanvas(scene, 'prop_study_bench', 72, 44);
    if (ctx) {
      ctx.fillStyle = 'rgba(18, 24, 42, 0.28)';
      ctx.fillRect(4, 30, 64, 12);
      ctx.fillStyle = '#6c4932';
      ctx.fillRect(8, 14, 56, 20);
      ctx.fillStyle = '#9c6e4b';
      ctx.fillRect(6, 18, 60, 10);
      ctx.fillStyle = '#4e3322';
      ctx.fillRect(10, 28, 8, 12);
      ctx.fillRect(54, 28, 8, 12);
      finishCanvas(scene, 'prop_study_bench');
    }
  }

  // Training Dummy (44x68)
  {
    const ctx = createCanvas(scene, 'prop_training_dummy', 44, 68);
    if (ctx) {
      ctx.fillStyle = 'rgba(18, 24, 42, 0.3)';
      ctx.fillRect(8, 56, 28, 10);
      // Wooden post
      ctx.fillStyle = '#5c3c24';
      ctx.fillRect(19, 26, 6, 38);
      ctx.fillRect(6, 26, 32, 6);
      // Straw torso + head
      ctx.fillStyle = '#d4b36a';
      ctx.fillRect(12, 22, 20, 24);
      ctx.fillRect(14, 6, 16, 14);
      ctx.fillStyle = '#9f7f3d';
      ctx.fillRect(12, 32, 20, 4);
      finishCanvas(scene, 'prop_training_dummy');
    }
  }

  // Arena Registry Plaque (52x72)
  {
    const ctx = createCanvas(scene, 'prop_arena_plaque', 52, 72);
    if (ctx) {
      ctx.fillStyle = 'rgba(18, 24, 42, 0.3)';
      ctx.fillRect(6, 58, 40, 12);
      ctx.fillStyle = '#687185';
      ctx.fillRect(8, 10, 36, 56);
      ctx.fillStyle = '#8e98ad';
      ctx.fillRect(12, 14, 28, 36);
      ctx.fillStyle = '#f0c975';
      ctx.fillRect(16, 20, 20, 4);
      ctx.fillStyle = '#cfd7e6';
      ctx.fillRect(16, 28, 20, 2);
      ctx.fillRect(16, 34, 16, 2);
      ctx.fillRect(16, 40, 18, 2);
      finishCanvas(scene, 'prop_arena_plaque');
    }
  }
}

interface CharacterPalette {
  readonly hair: string;
  readonly skin: string;
  readonly cloak: string;
  readonly cloakTrim: string;
  readonly tunic: string;
  readonly sash: string;
  readonly boots: string;
}

function drawHumanoidFrame(
  ctx: CanvasRenderingContext2D,
  frameX: number,
  frameY: number,
  dir: CardinalDirection,
  frameIndex: number,
  palette: CharacterPalette,
): void {
  // Frame is 48x84 (24x42 logical pixels at scale=2)
  ctx.save();
  ctx.translate(frameX, frameY);

  // Subtle breathing / walk bob
  const bobY = frameIndex === 1 || frameIndex === 3 || frameIndex === 5 ? 1 : 0;
  // Walk leg stride offset
  const leftLegOffset = frameIndex === 2 ? -2 : frameIndex === 4 ? 2 : 0;
  const rightLegOffset = frameIndex === 2 ? 2 : frameIndex === 4 ? -2 : 0;

  // Ground shadow under feet
  ctx.fillStyle = 'rgba(12, 18, 32, 0.35)';
  ctx.fillRect(12, 74, 24, 8);

  // Boots / feet (at bottom of frame, y=35..40 logical)
  if (dir === 'S' || dir === 'N') {
    px(ctx, 8, 35 + Math.min(0, leftLegOffset), 3, 5, palette.boots);
    px(ctx, 13, 35 + Math.min(0, rightLegOffset), 3, 5, palette.boots);
  } else {
    px(ctx, 10 + leftLegOffset, 35, 3, 5, palette.boots);
    px(ctx, 11 + rightLegOffset, 35, 3, 5, palette.boots);
  }

  // Tunic & coat body (y=19..35 logical)
  px(ctx, 7, 20 + bobY, 10, 15, palette.cloak);
  px(ctx, 8, 21 + bobY, 8, 12, palette.tunic);
  px(ctx, 7, 33 + bobY, 10, 2, palette.cloakTrim);

  // Asymmetric sash / shoulder clasp (explicitly positioned per direction, not blindly mirrored)
  if (dir === 'S') {
    px(ctx, 8, 21 + bobY, 2, 10, palette.sash);
    px(ctx, 10, 23 + bobY, 6, 2, palette.cloakTrim);
  } else if (dir === 'N') {
    // Full cloak back
    px(ctx, 7, 20 + bobY, 10, 14, palette.cloak);
    px(ctx, 8, 21 + bobY, 2, 11, palette.sash);
  } else if (dir === 'W') {
    px(ctx, 11, 21 + bobY, 4, 11, palette.cloak);
    px(ctx, 9, 22 + bobY, 2, 9, palette.sash);
  } else {
    px(ctx, 9, 21 + bobY, 4, 11, palette.cloak);
    px(ctx, 13, 22 + bobY, 2, 9, palette.sash);
  }

  // Arms swinging gently on walk
  const armSwing = frameIndex === 2 ? 1 : frameIndex === 4 ? -1 : 0;
  if (dir === 'S' || dir === 'N') {
    px(ctx, 5, 21 + bobY + armSwing, 2, 9, palette.cloak);
    px(ctx, 5, 29 + bobY + armSwing, 2, 2, palette.skin);
    px(ctx, 17, 21 + bobY - armSwing, 2, 9, palette.cloak);
    px(ctx, 17, 29 + bobY - armSwing, 2, 2, palette.skin);
  } else if (dir === 'W') {
    px(ctx, 10 + armSwing, 22 + bobY, 3, 8, palette.cloak);
    px(ctx, 10 + armSwing, 29 + bobY, 2, 2, palette.skin);
  } else {
    px(ctx, 11 - armSwing, 22 + bobY, 3, 8, palette.cloak);
    px(ctx, 12 - armSwing, 29 + bobY, 2, 2, palette.skin);
  }

  // Head (y=6..19 logical — crisp 3/4 overhead proportion)
  px(ctx, 7, 7 + bobY, 10, 12, palette.skin);
  px(ctx, 6, 6 + bobY, 12, 5, palette.hair);

  if (dir === 'S') {
    // Hair sides + bangs + eyes
    px(ctx, 6, 8 + bobY, 2, 7, palette.hair);
    px(ctx, 16, 8 + bobY, 2, 7, palette.hair);
    px(ctx, 9, 13 + bobY, 2, 2, '#1d243b');
    px(ctx, 13, 13 + bobY, 2, 2, '#1d243b');
  } else if (dir === 'N') {
    // Full back of hair
    px(ctx, 6, 7 + bobY, 12, 12, palette.hair);
  } else if (dir === 'W') {
    px(ctx, 11, 8 + bobY, 7, 10, palette.hair);
    px(ctx, 8, 13 + bobY, 2, 2, '#1d243b');
  } else {
    px(ctx, 6, 8 + bobY, 7, 10, palette.hair);
    px(ctx, 14, 13 + bobY, 2, 2, '#1d243b');
  }

  ctx.restore();
}

function generateCharacterSpritesheet(
  scene: Phaser.Scene,
  key: string,
  palette: CharacterPalette,
): void {
  if (scene.textures.exists(key)) {
    return;
  }
  const totalW = PLAYER_FRAME_W * PLAYER_FRAMES_PER_ROW;
  const totalH = PLAYER_FRAME_H * DIRECTIONS.length;
  const canvasTex = scene.textures.createCanvas(key, totalW, totalH);
  if (!canvasTex) {
    throw new Error(`Failed to create character sheet: ${key}`);
  }
  const ctx = canvasTex.getContext();
  ctx.imageSmoothingEnabled = false;

  for (let row = 0; row < DIRECTIONS.length; row += 1) {
    const dir = DIRECTIONS[row];
    if (!dir) continue;
    for (let col = 0; col < PLAYER_FRAMES_PER_ROW; col += 1) {
      drawHumanoidFrame(ctx, col * PLAYER_FRAME_W, row * PLAYER_FRAME_H, dir, col, palette);
    }
  }

  canvasTex.refresh();

  // Register frame rects directly on the CanvasTexture
  let frameId = 0;
  for (let row = 0; row < DIRECTIONS.length; row += 1) {
    for (let col = 0; col < PLAYER_FRAMES_PER_ROW; col += 1) {
      canvasTex.add(
        frameId,
        0,
        col * PLAYER_FRAME_W,
        row * PLAYER_FRAME_H,
        PLAYER_FRAME_W,
        PLAYER_FRAME_H,
      );
      frameId += 1;
    }
  }
}

export function registerCharacterAnimations(
  scene: Phaser.Scene,
  sheetKey: string,
  prefix: string,
): void {
  for (let row = 0; row < DIRECTIONS.length; row += 1) {
    const dir = DIRECTIONS[row];
    if (!dir) continue;
    const base = row * PLAYER_FRAMES_PER_ROW;
    const idleKey = `${prefix}-idle-${dir}`;
    if (!scene.anims.exists(idleKey)) {
      scene.anims.create({
        key: idleKey,
        frames: [
          { key: sheetKey, frame: base + 0 },
          { key: sheetKey, frame: base + 1 },
        ],
        frameRate: 3,
        repeat: -1,
      });
    }
    const walkKey = `${prefix}-walk-${dir}`;
    if (!scene.anims.exists(walkKey)) {
      scene.anims.create({
        key: walkKey,
        frames: [
          { key: sheetKey, frame: base + 2 },
          { key: sheetKey, frame: base + 3 },
          { key: sheetKey, frame: base + 4 },
          { key: sheetKey, frame: base + 5 },
        ],
        frameRate: 8,
        repeat: -1,
      });
    }
  }
}

export function ensurePlaceholderTextures(scene: Phaser.Scene): void {
  generateTileTextures(scene);
  generatePropTextures(scene);

  generateCharacterSpritesheet(scene, 'player_sheet', {
    hair: '#3a4a7a',
    skin: '#f2cbb0',
    cloak: '#24355d',
    cloakTrim: '#f0c975',
    tunic: '#e3e8f5',
    sash: '#b83b5e',
    boots: '#3b2b27',
  });

  generateCharacterSpritesheet(scene, 'npc_proctor_sheet', {
    hair: '#694432',
    skin: '#ebc0a3',
    cloak: '#324b3e',
    cloakTrim: '#d8bc70',
    tunic: '#dce5df',
    sash: '#467d62',
    boots: '#322620',
  });

  generateCharacterSpritesheet(scene, 'npc_runner_sheet', {
    hair: '#2a2638',
    skin: '#f0cbb4',
    cloak: '#4a3566',
    cloakTrim: '#c9b2f5',
    tunic: '#e4dff2',
    sash: '#7b5cb8',
    boots: '#2d2336',
  });

  generateCharacterSpritesheet(scene, 'npc_warden_sheet', {
    hair: '#78332c',
    skin: '#e5b89a',
    cloak: '#5b2e2e',
    cloakTrim: '#e0b86c',
    tunic: '#dcd2c8',
    sash: '#9c4338',
    boots: '#2f221d',
  });

  registerCharacterAnimations(scene, 'player_sheet', 'player');
  registerCharacterAnimations(scene, 'npc_proctor_sheet', 'npc_proctor');
  registerCharacterAnimations(scene, 'npc_runner_sheet', 'npc_runner');
  registerCharacterAnimations(scene, 'npc_warden_sheet', 'npc_warden');
}
