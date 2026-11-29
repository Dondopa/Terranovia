# Technical design (proposed)
Phaser + TypeScript + Vite; Tiled JSON maps; IndexedDB versioned saves; no server or LLM needed for core gameplay. Pin dependencies at implementation time. Use strict TS and a unit test runner plus browser smoke tests. Browser desktop first; touch and gamepad later.
## Boundaries
- core: clock, seeded RNG, event bus, IDs, commands, validation; no Phaser imports.
- simulation: entity state, schedules, knowledge, faction events, travel and persistence.
- combat: state machine, hit detection, damage/effects, resource accounting; magic uses shared effect resolution.
- content: validated definitions, registry, reference checks and migration.
- presentation: Phaser scenes, input, animation, tile collision adapters, HUD, dialogue, audio.
- editor: separate development UI over shared schemas, later milestone.
## Simulation
Proposed fixed 60 Hz local combat tick with bounded catch-up, slower NPC decisions and scheduled offscreen events; rendering interpolates. Store absolute world time and local time modifiers separately. Use coarse travel/schedule state for distant NPCs, not thousands of active sprites. No real-time progress while game closed by default. Web Workers only after profiling. Event ordering and seeded randomness must be reproducible in tests.
## Save contract
Version, content version, world seed, clock, player, inventory, quests, faction state, NPC changes, current zone and pending events. Keep static definitions out of saves. Validate load, migrate explicitly, preserve previous save on failure; export/import JSON backup. No secrets in client build.
## Performance and security
Chunk or transition between maps, cull offscreen sprites, pool effects if needed, lazy-load art. Measure on target hardware before committing budgets. Validate imported JSON, reject executable content and unsafe URLs. Render text safely. Do not include source archives in production output. Optional AI dialogue later uses bounded validated commands; cannot directly mutate state.
## Tests
Movement diagonal normalization, collision, transitions, resource limits, cooldowns, hit timing, effects, deterministic simulation, save round-trip, content references, NPC knowledge constraints and no automatic difficulty scaling.
