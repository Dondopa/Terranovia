import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { createDefaultZoneRegistry, validateZoneDefinitions } from '../../src/content/registry';
import { ETERNAL_FONT_COURTS_ZONE } from '../../src/content/zones/eternalFontCourts';
import { asPortalId, asZoneId } from '../../src/core/ids';

describe('content validation and architecture boundaries', () => {
  it('validates all provisional M1 zone definitions and cross-references', () => {
    const registry = createDefaultZoneRegistry();
    const zones = registry.listZones();
    expect(zones.length).toBe(2);

    for (const z of zones) {
      expect(z.schemaVersion).toBe(1);
      expect(z.sources.length).toBeGreaterThan(0);
      expect(z.canonStatus).toBe('provisional_adaptation');
    }
  });

  it('rejects broken portal targets and unsafe URLs', () => {
    const badZone = {
      ...ETERNAL_FONT_COURTS_ZONE,
      portals: [
        {
          id: asPortalId('broken_portal'),
          label: 'Nowhere',
          triggerRect: { x: 0, y: 0, width: 10, height: 10 },
          targetZoneId: asZoneId('nonexistent_zone'),
          targetSpawnX: 100,
          targetSpawnY: 100,
          targetFacing: 'N' as const,
        },
      ],
    };

    expect(() => validateZoneDefinitions([badZone])).toThrow(/missing zone/i);

    const unsafeZone = {
      ...ETERNAL_FONT_COURTS_ZONE,
      name: 'https://evil.example.com',
      portals: [],
    };
    expect(() => validateZoneDefinitions([unsafeZone])).toThrow(/Unsafe URL/i);
  });

  it('enforces zero Phaser imports in core, simulation, and content layers', () => {
    const dirs = ['src/core', 'src/simulation', 'src/content'];
    for (const relDir of dirs) {
      const absDir = path.resolve(process.cwd(), relDir);
      const walk = (dir: string): string[] => {
        const out: string[] = [];
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          const full = path.join(dir, entry.name);
          if (entry.isDirectory()) {
            out.push(...walk(full));
          } else if (entry.name.endsWith('.ts')) {
            out.push(full);
          }
        }
        return out;
      };
      for (const file of walk(absDir)) {
        const text = fs.readFileSync(file, 'utf8');
        expect(text).not.toMatch(/from\s+['"]phaser/);
        expect(text).not.toMatch(/import\s+['"]phaser/);
      }
    }
  });
});
