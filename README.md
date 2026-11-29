# Terranovia — M0/M1 Exploration Prototype
Browser-first, pure 2D overhead action JRPG inspired by Seiken Densetsu 3. Original world, not a remake.

> **Status**: Milestones **M0 (Repository Foundation)** and **M1 (Exploration Prototype)** implemented with clearly labeled provisional maps, NPCs, and procedural placeholder art. Original lorebooks, world cards, and concept art under `lore/`, `data/`, and `assets/concepts/` remain untouched and are excluded from production builds (`dist/`).

## Prerequisites
- Node.js `>= 20` and npm
- Google Chrome (`/usr/bin/google-chrome`, or set `CHROME_BIN`) for `npm run test:browser`

## Setup & Commands
```bash
npm install
npm run dev           # Start Vite dev server at http://localhost:5173
npm run build         # Production bundle into dist/
npm run preview       # Preview production build at http://localhost:4173
npm run typecheck     # Strict TypeScript check (tsc --noEmit)
npm run lint          # ESLint + Phaser boundary enforcement
npm test              # Vitest unit tests (movement, collision, transitions, content)
npm run test:browser  # Headless Chrome smoke test against live Vite server
```

## Prototype Controls
- **Move (normalized 8-direction)**: `WASD` or `Arrow Keys`
- **Interact / Advance Dialogue**: `E`, `Space`, or `Enter`
- **Close Dialogue**: `Escape`
- **Toggle Debug Telemetry & Collider Overlay**: `F3`

## Architecture Boundaries
- `src/core/` — Deterministic clock, seeded RNG, event bus, normalized vector math, IDs, schema validation (no Phaser imports)
- `src/content/` — Validated provisional zone definitions with `{ path, uid }` provenance and explicit `tuning` overlays (no Phaser imports)
- `src/simulation/` — Fixed-tick exploration simulation, AABB collision + axis sliding, foot-anchor depth calculation, interaction, zone transitions (no Phaser imports)
- `src/presentation/` — Phaser 3 scene, procedural pixel-art placeholder textures, directional animations, camera follow, HUD & debug overlay

## Source Notes
The source index includes embedded card lore and standalone lore; counts are not unique content counts. No exhaustive reconciliation or balance testing has been performed. All proposed design constants require playtesting. The game does not require an LLM. See [AGENTS.md](AGENTS.md), [docs/DECISIONS.md](docs/DECISIONS.md), and [docs/DEVELOPMENT_ROADMAP.md](docs/DEVELOPMENT_ROADMAP.md).
