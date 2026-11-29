/**
 * Computes Y-sorted depth value from an entity or prop's foot anchor Y coordinate.
 * Higher foot Y renders in front of lower foot Y in three-quarter overhead 2D space.
 */
export function computeFootDepth(footY: number, subLayerBias = 0): number {
  return Math.round(footY * 10) + subLayerBias;
}
