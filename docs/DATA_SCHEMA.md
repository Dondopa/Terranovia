# Data schema — proposed contracts
Use JSON definitions validated at build/import time with runtime validation and inferred TypeScript types. Stable IDs independent of display names. Definitions immutable during gameplay; save state separate. Schema versions and source provenance required. Null means unresolved, not zero. Examples below are design fields, not completed content.
| Entity | Required or relevant fields |
|---|---|
| All definitions | id, schemaVersion, name, sources[{path,uid}], canonStatus, adaptationNotes |
| Character | speciesId, age, appearance, factionIds, homeLocationId, attributes, proficiencies, abilities, goals, relationships, scheduleId, spriteId |
| Ability | type, domains, access, targeting, delivery, timing, costs, effects, dependencies, counters, mastery, prerequisites |
| Effect | operation, targetFilter, magnitude, duration, stacking, resistance, termination, resourceDelta |
| Creature | stats, affinities, behavior, attackIds, vulnerabilities, lifecycle, lootTableId |
| Item | slots, materialIds, properties, requirements, integrity, states, activation, effects, powerSource, maintenance |
| Recipe | inputs, quantities, process, station, conditions, outputs, failureModes |
| Location | parentId, worldCoordinates, mapId, exits, accessRules, terrain, factions, services |
| Faction | goals, relations, resources, territory, authority, eventRules |
| Schedule | actorId, timeWindows, locationId, activity, preconditions, fallback |
| Quest/event | trigger, prerequisites, participants, objectives, deadlines, outcomes, state |
| Academic | course, stage, competency, evidence, credits, practicalAuthorization, standing |
| Sprite | atlas, frameIds, directions, clips, origin, eventMarkers |

Use a closed registry of effect operations, not eval or arbitrary code in JSON. Cross-reference validation must reject missing IDs and unintended cycles. Keep unknown canonical numerical values separate from explicit `tuning` values. Runtime status includes resources, injuries, cooldowns, inventory ownership, active effects, knowledge and current location. Store public/secret knowledge separately. Source index is a navigation aid, not a compiled database; do not blindly import all entries.
