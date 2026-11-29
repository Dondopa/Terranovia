import { asPortalId, asZoneId } from '../../core/ids';
import type { TileKind, ZoneDefinition } from '../schemas';

const COLS = 20;
const ROWS = 14;
const TILE = 48;

function buildTempusApproachTiles(): TileKind[][] {
  const grid: TileKind[][] = [];
  for (let r = 0; r < ROWS; r += 1) {
    const row: TileKind[] = [];
    for (let c = 0; c < COLS; c += 1) {
      // North, South, West perimeter walls
      if (r === 0 || r === ROWS - 1 || c === 0) {
        row.push('stone_wall');
        continue;
      }
      // East wall with open archway at rows 5..8 returning to Eternal Font Courts
      if (c === COLS - 1) {
        if (r >= 5 && r <= 8) {
          row.push('portal_threshold');
        } else {
          row.push('balustrade');
        }
        continue;
      }
      // Reinforced training sand/gravel field in the west yard
      if (c >= 3 && c <= 11 && r >= 3 && r <= 10) {
        row.push('crucible_sand');
        continue;
      }
      row.push('crucible_stone');
    }
    grid.push(row);
  }
  return grid;
}

const TEMPUS_SOURCES = [
  {
    path: 'lore/lorebooks/[IMPERIAL UNIVERSITY OF AVELDIRIS]🏫🪄🔮(7).json',
    uid: 10,
  },
  {
    path: 'lore/world-cards/Imperial University of Aveldiris (1)(1).json',
    uid: 10,
  },
] as const;

export const TEMPUS_CRUCIBLE_APPROACH_ZONE: ZoneDefinition = {
  id: asZoneId('tempus_crucible_approach'),
  schemaVersion: 1,
  name: 'Tempus Crucible Fields — Approach',
  displaySubtitle: 'Western Training Annex — Provisional M1 Test Map',
  canonStatus: 'provisional_adaptation',
  sources: TEMPUS_SOURCES,
  adaptationNotes:
    'Provisional adjacent test zone representing the eastern approach to Tempus Crucible Fields (uid: 10). Full arenas Alpha/Beta/Gamma and combat systems belong to M2+.',
  tuning: {
    tileSizePx: TILE,
    defaultPlayerSpeedPxPerSec: 192,
    note: 'Matches Eternal Font Courts provisional movement speed.',
  },
  widthTiles: COLS,
  heightTiles: ROWS,
  tileSizePx: TILE,
  defaultSpawnX: 17 * TILE + 16,
  defaultSpawnY: 7 * TILE,
  defaultFacing: 'W',
  tiles: buildTempusApproachTiles(),
  colliders: [
    // North, South, West walls
    { x: 0, y: 0, width: COLS * TILE, height: TILE },
    { x: 0, y: (ROWS - 1) * TILE, width: COLS * TILE, height: TILE },
    { x: 0, y: 0, width: TILE, height: ROWS * TILE },
    // East wall north and south of portal opening (rows 5..8 open)
    { x: (COLS - 1) * TILE, y: 0, width: TILE, height: 5 * TILE },
    { x: (COLS - 1) * TILE, y: 9 * TILE, width: TILE, height: 5 * TILE },
  ],
  props: [
    {
      id: 'prop_arena_plaque',
      kind: 'arena_plaque',
      x: 7 * TILE,
      y: 2.5 * TILE,
      collider: { x: 7 * TILE - 22, y: 2.5 * TILE - 20, width: 44, height: 20 },
    },
    {
      id: 'prop_dummy_north',
      kind: 'training_dummy',
      x: 5 * TILE,
      y: 5.5 * TILE,
      collider: { x: 5 * TILE - 16, y: 5.5 * TILE - 18, width: 32, height: 18 },
    },
    {
      id: 'prop_dummy_south',
      kind: 'training_dummy',
      x: 5 * TILE,
      y: 8.5 * TILE,
      collider: { x: 5 * TILE - 16, y: 8.5 * TILE - 18, width: 32, height: 18 },
    },
    {
      id: 'prop_crucible_pillar_n',
      kind: 'marble_pillar',
      x: 13.5 * TILE,
      y: 4 * TILE,
      collider: { x: 13.5 * TILE - 16, y: 4 * TILE - 20, width: 32, height: 20 },
    },
    {
      id: 'prop_crucible_pillar_s',
      kind: 'marble_pillar',
      x: 13.5 * TILE,
      y: 10 * TILE,
      collider: { x: 13.5 * TILE - 16, y: 10 * TILE - 20, width: 32, height: 20 },
    },
  ],
  interactables: [
    {
      id: 'npc_crucible_warden',
      kind: 'npc',
      name: 'Training Yard Proctor [Provisional]',
      promptLabel: 'Speak to Yard Proctor',
      x: 10.5 * TILE,
      y: 7 * TILE,
      facing: 'E',
      interactRadius: 72,
      collider: { x: 10.5 * TILE - 14, y: 7 * TILE - 16, width: 28, height: 16 },
      sources: TEMPUS_SOURCES,
      canonStatus: 'provisional_adaptation',
      adaptationNotes: 'Unnamed provisional yard proctor explaining Tempus Crucible Fields overview (uid: 10).',
      dialoguePages: [
        '[PROVISIONAL NPC] Beyond this eastern approach lie Arenas Alpha, Beta, and Gamma of the Tempus Crucible Fields.',
        'Students are tempered here under reinforced wards and tiered spectator stands. Practical combat drills are not active in this M1 exploration prototype.',
      ],
    },
    {
      id: 'landmark_arena_plaque',
      kind: 'landmark',
      name: 'Tempus Crucible Registry',
      promptLabel: 'Read Crucible Registry',
      x: 7 * TILE,
      y: 2.5 * TILE,
      facing: 'S',
      interactRadius: 72,
      sources: TEMPUS_SOURCES,
      canonStatus: 'canonical',
      adaptationNotes: 'Cites public overview of Tempus Crucible Fields from uid: 10.',
      dialoguePages: [
        '"The forge of strength, where students are tempered like metal in time\'s unrelenting heat." Three coliseum-scale arenas stand further west.',
      ],
    },
  ],
  portals: [
    {
      id: asPortalId('exit_east_to_font_courts'),
      label: 'Return to Eternal Font Courts',
      triggerRect: { x: COLS * TILE - 38, y: 5 * TILE, width: 38, height: 4 * TILE },
      targetZoneId: asZoneId('eternal_font_courts'),
      targetSpawnX: 2 * TILE + 16,
      targetSpawnY: 9 * TILE,
      targetFacing: 'E',
    },
  ],
};
