const SAFE_ID_PATTERN = /^[a-z][a-z0-9_]*$/;

export type ZoneId = string & { readonly __brand: 'ZoneId' };
export type EntityId = string & { readonly __brand: 'EntityId' };
export type PortalId = string & { readonly __brand: 'PortalId' };

export function asZoneId(raw: string): ZoneId {
  assertValidId(raw, 'ZoneId');
  return raw as ZoneId;
}

export function asEntityId(raw: string): EntityId {
  assertValidId(raw, 'EntityId');
  return raw as EntityId;
}

export function asPortalId(raw: string): PortalId {
  assertValidId(raw, 'PortalId');
  return raw as PortalId;
}

export function assertValidId(raw: string, label = 'ID'): void {
  if (!SAFE_ID_PATTERN.test(raw)) {
    throw new Error(`Invalid ${label} "${raw}": must match ${SAFE_ID_PATTERN.source}`);
  }
}
