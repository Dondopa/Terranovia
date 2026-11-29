import { assertValidId } from './ids';

export interface SourceRef {
  readonly path: string;
  readonly uid: number;
}

export type CanonStatus = 'canonical' | 'provisional_adaptation';

export interface BaseDefinition {
  readonly id: string;
  readonly schemaVersion: number;
  readonly name: string;
  readonly sources: readonly SourceRef[];
  readonly canonStatus: CanonStatus;
  readonly adaptationNotes: string;
}

const UNSAFE_URL_SCHEME = /^\s*(https?:|javascript:|data:|vbscript:)/i;

export function assertNoUnsafeUrl(value: string, context: string): void {
  if (UNSAFE_URL_SCHEME.test(value)) {
    throw new Error(`Unsafe URL or protocol detected in ${context}: "${value}"`);
  }
}

export function validateBaseDefinition(def: BaseDefinition): void {
  assertValidId(def.id, 'definition id');
  if (!Number.isInteger(def.schemaVersion) || def.schemaVersion < 1) {
    throw new Error(`Definition ${def.id} has invalid schemaVersion: ${def.schemaVersion}`);
  }
  if (def.name.trim().length === 0) {
    throw new Error(`Definition ${def.id} must have a non-empty name`);
  }
  assertNoUnsafeUrl(def.name, `${def.id}.name`);
  assertNoUnsafeUrl(def.adaptationNotes, `${def.id}.adaptationNotes`);

  if (def.sources.length === 0) {
    throw new Error(`Definition ${def.id} must cite at least one source { path, uid }`);
  }
  for (const src of def.sources) {
    if (!src.path.startsWith('lore/')) {
      throw new Error(`Definition ${def.id} source path must cite lore/: "${src.path}"`);
    }
    assertNoUnsafeUrl(src.path, `${def.id}.sources.path`);
    if (!Number.isInteger(src.uid) || src.uid < 0) {
      throw new Error(`Definition ${def.id} has invalid source uid: ${src.uid}`);
    }
  }
}
