# Decision log
Accepted direction from conversation: Terranovia title; pure 2D action RPG inspired by Seiken Densetsu 3; world geography from lore; Aveldiris as major location; living world with NPC independence; browser first.
Proposed pending implementation approval: Phaser/TypeScript/Vite, 96 px target, fixed tick, first campus test map, source priority for duplicate copies, local save behavior.
Open: exact controls, global stat/XP formula, real-time timing conversions, campaign date, map scale, full animation standard, release audience, asset licensing, scope of mature narrative material, conflict resolutions. Record approval and rationale as work progresses.

## M0 / M1 Implementation Decisions (2026-11-28)
- **Toolchain (pinned)**: Phaser `3.90.0`, TypeScript `5.9.3` (strict mode + `noUncheckedIndexedAccess` + `exactOptionalPropertyTypes`), Vite `6.4.6`, Vitest `4.1.12`, ESLint `10.16.0` + `typescript-eslint` `8.74.0`, and `playwright-core` `1.65.1` for browser smoke verification.
- **Module isolation boundary**: `src/core/`, `src/simulation/`, and `src/content/` forbid `phaser` imports (enforced via ESLint `no-restricted-imports` and unit tests). Fixed 60 Hz simulation (`WorldClock` with max 5 catch-up steps) runs independently of `ExplorationScene`.
- **Source & asset exclusion**: `vite.config.ts` sets `publicDir: false`, and no files under `lore/`, `data/`, or `assets/concepts/` are imported into runtime bundles, keeping raw lore and un-sliced concept art out of `dist/`.
- **Provisional M1 geography & scale**: `48 px` tile size with `48x84` px procedural pixel-art character sprites (foot-anchored `origin(0.5, 1)`, Y-depth sorted by feet, 4 cardinal idle/walk clips mapped from 8-way normalized movement). Initial zone `eternal_font_courts` (`26x18` tiles, citing `uid: 12`) links via its western archway to `tempus_crucible_approach` (`20x14` tiles, citing `uid: 10`). All numerical speeds/radii/layouts are marked `provisional_adaptation` with explicit `tuning` overlays.
- **Input responsiveness**: Discrete interaction/UI keys (`E`, `Space`, `Enter`, `Escape`, `F3`) are latched via keyboard `keydown` listeners (ignoring OS key-repeat) so brief taps are never dropped between render frames.

