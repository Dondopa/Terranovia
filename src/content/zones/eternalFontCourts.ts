import { asPortalId, asZoneId } from '../../core/ids';
import type { TileKind, ZoneDefinition } from '../schemas';

const COLS = 26;
const ROWS = 18;
const TILE = 48;

function buildEternalFontTiles(): TileKind[][] {
  const grid: TileKind[][] = [];
  for (let r = 0; r < ROWS; r += 1) {
    const row: TileKind[] = [];
    for (let c = 0; c < COLS; c += 1) {
      // North facade wall (rows 0-1) with alcoves at cols 5..7 (Lecture) and 18..20 (Library)
      if (r === 0 || (r === 1 && !(c >= 5 && c <= 7) && !(c >= 18 && c <= 20))) {
        row.push('stone_wall');
        continue;
      }
      // South and East balustrades
      if (r === ROWS - 1 || c === COLS - 1) {
        row.push('balustrade');
        continue;
      }
      // West wall with open archway at rows 7..10
      if (c === 0) {
        if (r >= 7 && r <= 10) {
          row.push('portal_threshold');
        } else {
          row.push('balustrade');
        }
        continue;
      }
      // Central mosaic plaza around the Eternal Font (cols 9..17, rows 5..12)
      if (c >= 9 && c <= 17 && r >= 5 && r <= 12) {
        row.push('mosaic_floor');
        continue;
      }
      // Colonnade walkways
      if (c === 6 || c === 19 || r === 3 || r === 14) {
        row.push('colonnade_floor');
        continue;
      }
      row.push('marble_floor');
    }
    grid.push(row);
  }
  return grid;
}

const FONT_SOURCES = [
  {
    path: 'lore/lorebooks/[IMPERIAL UNIVERSITY OF AVELDIRIS]🏫🪄🔮(7).json',
    uid: 12,
  },
  {
    path: 'lore/world-cards/Imperial University of Aveldiris (1)(1).json',
    uid: 12,
  },
] as const;

export const ETERNAL_FONT_COURTS_ZONE: ZoneDefinition = {
  id: asZoneId('eternal_font_courts'),
  schemaVersion: 1,
  name: 'Eternal Font Courts',
  displaySubtitle: 'Central Academic District — Provisional M1 Test Map',
  canonStatus: 'provisional_adaptation',
  sources: FONT_SOURCES,
  adaptationNotes:
    'Provisional 26x18 tile layout inspired by Eternal Font Courts (uid: 12): symmetrical white-marble wings, central Eternal Font, Grand Lecture Hall and Grand Library facades, and western exit toward Tempus Crucible Fields (uid: 10). Tile dimensions and exact placements are prototype tuning.',
  tuning: {
    tileSizePx: TILE,
    defaultPlayerSpeedPxPerSec: 192,
    note: 'Provisional exploration walk speed (4 tiles/sec at 48px tile scale).',
  },
  widthTiles: COLS,
  heightTiles: ROWS,
  tileSizePx: TILE,
  defaultSpawnX: 13 * TILE,
  defaultSpawnY: 12 * TILE + 24,
  defaultFacing: 'N',
  tiles: buildEternalFontTiles(),
  colliders: [
    // North facade solid blocks (leaving alcoves at cols 5..7 and 18..20 walkable up to door frame)
    { x: 0, y: 0, width: COLS * TILE, height: TILE },
    { x: 0, y: TILE, width: 5 * TILE, height: TILE },
    { x: 8 * TILE, y: TILE, width: 10 * TILE, height: TILE },
    { x: 21 * TILE, y: TILE, width: 5 * TILE, height: TILE },
    // South balustrade
    { x: 0, y: (ROWS - 1) * TILE, width: COLS * TILE, height: TILE },
    // East balustrade
    { x: (COLS - 1) * TILE, y: 0, width: TILE, height: ROWS * TILE },
    // West balustrade north & south of archway (rows 7..10 open)
    { x: 0, y: 0, width: TILE, height: 7 * TILE },
    { x: 0, y: 11 * TILE, width: TILE, height: 7 * TILE },
  ],
  props: [
    {
      id: 'prop_lecture_arch',
      kind: 'lecture_arch',
      x: 6.5 * TILE,
      y: 2 * TILE,
      collider: { x: 5.5 * TILE, y: 1.15 * TILE, width: 2 * TILE, height: 0.75 * TILE },
    },
    {
      id: 'prop_library_arch',
      kind: 'library_arch',
      x: 19.5 * TILE,
      y: 2 * TILE,
      collider: { x: 18.5 * TILE, y: 1.15 * TILE, width: 2 * TILE, height: 0.75 * TILE },
    },
    {
      id: 'prop_eternal_font',
      kind: 'eternal_font',
      x: 13 * TILE,
      y: 10 * TILE,
      // Basin collider sits at lower rim so player can walk cleanly behind the fountain spire.
      collider: { x: 11.75 * TILE, y: 8.6 * TILE, width: 2.5 * TILE, height: 1.3 * TILE },
    },
    // Symmetrical white-marble pillars (foot collider only, tall column occludes player behind it)
    {
      id: 'prop_pillar_nw',
      kind: 'marble_pillar',
      x: 8.5 * TILE,
      y: 5.5 * TILE,
      collider: { x: 8.5 * TILE - 16, y: 5.5 * TILE - 20, width: 32, height: 20 },
    },
    {
      id: 'prop_pillar_ne',
      kind: 'marble_pillar',
      x: 17.5 * TILE,
      y: 5.5 * TILE,
      collider: { x: 17.5 * TILE - 16, y: 5.5 * TILE - 20, width: 32, height: 20 },
    },
    {
      id: 'prop_pillar_sw',
      kind: 'marble_pillar',
      x: 8.5 * TILE,
      y: 13.5 * TILE,
      collider: { x: 8.5 * TILE - 16, y: 13.5 * TILE - 20, width: 32, height: 20 },
    },
    {
      id: 'prop_pillar_se',
      kind: 'marble_pillar',
      x: 17.5 * TILE,
      y: 13.5 * TILE,
      collider: { x: 17.5 * TILE - 16, y: 13.5 * TILE - 20, width: 32, height: 20 },
    },
    // Courtyard study benches
    {
      id: 'prop_bench_west',
      kind: 'study_bench',
      x: 5 * TILE,
      y: 12 * TILE,
      collider: { x: 5 * TILE - 34, y: 12 * TILE - 18, width: 68, height: 18 },
    },
    {
      id: 'prop_bench_east',
      kind: 'study_bench',
      x: 21 * TILE,
      y: 12 * TILE,
      collider: { x: 21 * TILE - 34, y: 12 * TILE - 18, width: 68, height: 18 },
    },
  ],
  interactables: [
    {
      id: 'npc_courtyard_proctor',
      kind: 'npc',
      name: 'Courtyard Proctor [Provisional]',
      promptLabel: 'Speak to Courtyard Proctor',
      x: 10.5 * TILE,
      y: 11.5 * TILE,
      facing: 'S',
      interactRadius: 72,
      collider: { x: 10.5 * TILE - 14, y: 11.5 * TILE - 16, width: 28, height: 16 },
      sources: FONT_SOURCES,
      canonStatus: 'provisional_adaptation',
      adaptationNotes: 'Unnamed provisional orientation NPC conveying public campus geography from uid: 12.',
      dialoguePages: [
        '[PROVISIONAL NPC] Welcome to the Eternal Font Courts — the central academic district of the Imperial University of Aveldiris.',
        'To the north stand the Grand Lecture Halls and the multi-story Grand Library. Monday through Friday classes and Merit Score evaluations center around these courts.',
        'Take the western archway if you wish to inspect the approach toward Tempus Crucible Fields.',
      ],
    },
    {
      id: 'npc_library_runner',
      kind: 'npc',
      name: 'Library Runner [Provisional]',
      promptLabel: 'Speak to Library Runner',
      x: 19.5 * TILE,
      y: 3.7 * TILE,
      facing: 'S',
      interactRadius: 72,
      collider: { x: 19.5 * TILE - 14, y: 3.7 * TILE - 16, width: 28, height: 16 },
      sources: FONT_SOURCES,
      canonStatus: 'provisional_adaptation',
      adaptationNotes: 'Unnamed provisional student runner near Grand Library entrance; cites public facts from uid: 12.',
      dialoguePages: [
        '[PROVISIONAL NPC] Basic entry to the Grand Library is free for enrolled students, though borrowing rare texts runs 50 to 500 Campus Points.',
        'Keep your voice low near the blood-warded restricted sections — Cecil Maugham is often seen lurking among the upper stacks.',
      ],
    },
    {
      id: 'landmark_eternal_font',
      kind: 'landmark',
      name: 'The Eternal Font',
      promptLabel: 'Inspect Eternal Font',
      x: 13 * TILE,
      y: 9.75 * TILE,
      facing: 'S',
      interactRadius: 108,
      sources: FONT_SOURCES,
      canonStatus: 'canonical',
      adaptationNotes: 'Inspectable centerpiece reflecting public lore of Eternal Font Courts (uid: 12).',
      dialoguePages: [
        'Luminous mana ripples inside the white-marble basin. Headmistress Celestia named these courts the Eternal Font — an eternal source of knowledge flowing ceaselessly for the worthy.',
      ],
    },
    {
      id: 'landmark_lecture_doors',
      kind: 'landmark',
      name: 'Grand Lecture Halls',
      promptLabel: 'Inspect Lecture Hall Doors',
      x: 6.5 * TILE,
      y: 2.1 * TILE,
      facing: 'S',
      interactRadius: 78,
      sources: FONT_SOURCES,
      canonStatus: 'provisional_adaptation',
      adaptationNotes: 'Facade doorway placeholder; interior map deferred beyond M1.',
      dialoguePages: [
        'Carved marble doors leading into the Grand Lecture Halls, where tiered seating and floating spell-projection circles host daily classes. (Interior deferred beyond M1.)',
      ],
    },
    {
      id: 'landmark_library_doors',
      kind: 'landmark',
      name: 'Grand Library Portal',
      promptLabel: 'Inspect Grand Library Doors',
      x: 19.5 * TILE,
      y: 2.1 * TILE,
      facing: 'S',
      interactRadius: 78,
      sources: FONT_SOURCES,
      canonStatus: 'provisional_adaptation',
      adaptationNotes: 'Facade doorway placeholder; interior stacks deferred beyond M1.',
      dialoguePages: [
        'A cathedral of grimoires with floating ladders and blood-warded restricted archives lies beyond these doors. (Interior deferred beyond M1.)',
      ],
    },
  ],
  portals: [
    {
      id: asPortalId('exit_west_to_tempus'),
      label: 'To Tempus Crucible Fields (Approach)',
      triggerRect: { x: 0, y: 7 * TILE, width: 38, height: 4 * TILE },
      targetZoneId: asZoneId('tempus_crucible_approach'),
      targetSpawnX: 17 * TILE + 16,
      targetSpawnY: 7 * TILE,
      targetFacing: 'W',
    },
  ],
};
