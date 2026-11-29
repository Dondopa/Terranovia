# Roadmap and gates
## M0 — repository foundation
Scaffold TypeScript/Phaser/Vite, strict lint/typecheck, tests, CI build, source boundaries and decision log. No full content conversion.
## M1 — exploration prototype (first executable)
One small test map inspired by Eternal Font Courts; clearly marked placeholder geography/art. Player movement, collision, camera, directional idle/walk, interact prompt, adjacent test zone transition. Gate: keyboard play, no wall clipping, correct depth, no diagonal speed gain, build passes.
## M2 — combat vertical slice
One melee weapon, one ranged spell, stamina/mana, health, hit windows, dodge, enemy telegraph, basic enemy AI and defeat/reset. Use a documented tuning overlay. Gate: attacks have counterplay, costs enforced, no automatic scaling.
## M3 — magic and content
Validated definitions, shared effects, a few source-derived spells and enemy behaviors, item states, inventory. Gate: source provenance, resistance and dependency tests.
## M4 — living NPCs
World clock, one schedule, one offscreen event, dialogue choices and knowledge restrictions; save/load. Gate: NPC action independent of player, persists across transitions, reproducible tests.
## M5 — playable campus slice
Expand maps and characters, one training activity, one academic competency, one shop, Merit/Campus Points separation. Gate: complete small gameplay loop with consequence and recovery. Add approved sprites gradually.
## M6 — studio and regional expansion
Content editor with validation, preview and export; add crafting, artifice, companions, regional factions and travel in independent milestones. Full overworld is a long-term scope, not v1 guarantee.
## Release criteria
Stable playable loop, save migration, accessible controls, licensed assets, tested build and documented limitations. Director approves each milestone. No fixed dates assumed.
