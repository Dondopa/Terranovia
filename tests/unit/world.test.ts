import { describe, expect, it } from 'vitest';
import { createDefaultZoneRegistry } from '../../src/content/registry';
import { asZoneId } from '../../src/core/ids';
import { EMPTY_INPUT, WorldSimulation } from '../../src/simulation/world';

describe('WorldSimulation exploration, interaction, and zone transitions', () => {
  it('moves player deterministically with fixed steps and no diagonal speed gain', () => {
    const sim = new WorldSimulation(createDefaultZoneRegistry());
    const start = sim.getSnapshot().player;

    // 10 fixed steps East
    for (let i = 0; i < 10; i += 1) {
      sim.stepFixed(1 / 60, { up: false, down: false, left: false, right: true });
    }
    const afterEast = sim.getSnapshot().player;
    const eastDist = Math.hypot(afterEast.x - start.x, afterEast.y - start.y);

    // Reset via new simulation and move 10 fixed steps South-East
    const simDiag = new WorldSimulation(createDefaultZoneRegistry());
    for (let i = 0; i < 10; i += 1) {
      simDiag.stepFixed(1 / 60, { up: false, down: true, left: false, right: true });
    }
    const afterDiag = simDiag.getSnapshot().player;
    const diagDist = Math.hypot(afterDiag.x - start.x, afterDiag.y - start.y);

    expect(eastDist).toBeGreaterThan(0);
    expect(diagDist).toBeCloseTo(eastDist, 6);
  });

  it('blocks player movement against the Eternal Font collider without clipping', () => {
    const sim = new WorldSimulation(createDefaultZoneRegistry());
    const fontCollider = sim
      .getSnapshot()
      .activeZone.props.find((p) => p.id === 'prop_eternal_font')?.collider;
    expect(fontCollider).toBeDefined();

    // Move North straight into the Eternal Font basin for 2 seconds
    for (let i = 0; i < 120; i += 1) {
      sim.stepFixed(1 / 60, { up: true, down: false, left: false, right: false });
    }

    const player = sim.getSnapshot().player;
    const minAllowedY =
      (fontCollider?.y ?? 0) + (fontCollider?.height ?? 0) + player.footprintHeight;
    expect(player.y).toBeGreaterThanOrEqual(minAllowedY);
  });

  it('opens, advances, and closes NPC dialogue while pausing movement', () => {
    const sim = new WorldSimulation(createDefaultZoneRegistry());

    // Courtyard Proctor is to the west-northwest of spawn (10.5*48=504, 11.5*48=552 vs spawn 624,600)
    for (let i = 0; i < 45; i += 1) {
      sim.stepFixed(1 / 60, { up: true, down: false, left: true, right: false });
    }

    const nearby = sim.getNearbyInteractable();
    expect(nearby?.id).toBe('npc_courtyard_proctor');

    const firstPage = sim.interact();
    expect(firstPage).not.toBeNull();
    expect(firstPage?.pageIndex).toBe(0);
    expect(firstPage?.sourceCite).toContain('uid: 12');

    // Movement should be frozen while dialogue is open
    const frozenPos = { x: sim.getSnapshot().player.x, y: sim.getSnapshot().player.y };
    sim.stepFixed(1 / 60, { up: false, down: false, left: false, right: true });
    expect(sim.getSnapshot().player.x).toBe(frozenPos.x);
    expect(sim.getSnapshot().player.y).toBe(frozenPos.y);

    // Advance through remaining pages then close
    const totalPages = firstPage?.pages.length ?? 0;
    for (let p = 1; p < totalPages; p += 1) {
      const next = sim.interact();
      expect(next?.pageIndex).toBe(p);
    }
    const closed = sim.interact();
    expect(closed).toBeNull();
    expect(sim.getSnapshot().activeDialogue).toBeNull();
  });

  it('transitions cleanly from Eternal Font Courts to Tempus Crucible Approach and back', () => {
    const sim = new WorldSimulation(createDefaultZoneRegistry());
    const events: string[] = [];
    sim.events.on('zoneChanged', (ev) => {
      events.push(`${ev.fromZoneId}->${ev.toZoneId}`);
    });

    // Walk North slightly to align with West archway (rows 7..10 -> y=336..528; spawn y=600)
    for (let i = 0; i < 60; i += 1) {
      sim.stepFixed(1 / 60, { up: true, down: false, left: false, right: false });
    }
    // Walk West through the archway into exit_west_to_tempus
    for (let i = 0; i < 240; i += 1) {
      sim.stepFixed(1 / 60, { up: false, down: false, left: true, right: false });
      if (sim.getSnapshot().activeZone.id === asZoneId('tempus_crucible_approach')) {
        break;
      }
    }

    expect(sim.getSnapshot().activeZone.id).toBe(asZoneId('tempus_crucible_approach'));
    expect(sim.getSnapshot().player.facing).toBe('W');

    // Idle step should NOT immediately trigger return portal
    sim.stepFixed(1 / 60, EMPTY_INPUT);
    expect(sim.getSnapshot().activeZone.id).toBe(asZoneId('tempus_crucible_approach'));

    // Now walk East back through exit_east_to_font_courts
    for (let i = 0; i < 120; i += 1) {
      sim.stepFixed(1 / 60, { up: false, down: false, left: false, right: true });
      if (sim.getSnapshot().activeZone.id === asZoneId('eternal_font_courts')) {
        break;
      }
    }

    expect(sim.getSnapshot().activeZone.id).toBe(asZoneId('eternal_font_courts'));
    expect(sim.getSnapshot().player.facing).toBe('E');
    expect(events).toEqual([
      'eternal_font_courts->tempus_crucible_approach',
      'tempus_crucible_approach->eternal_font_courts',
    ]);
  });
});
