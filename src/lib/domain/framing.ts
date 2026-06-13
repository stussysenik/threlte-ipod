/**
 * framing.ts — auto-fit the model to the frame (pure, total).
 *
 * The studio presents the device perfectly framed at every viewport: orbit to
 * inspect, never zoom-and-clip. Given the live camera distance, vertical fov and
 * viewport aspect, `fitScale` returns the largest uniform scale whose bounding
 * SPHERE still fits with margin — a sphere is chosen deliberately, because it
 * subtends the same screen radius at every orbit angle, so the framing can never
 * clip as the user rotates. `boundsOf` returns the active composition's sphere
 * (the whole body, or the exploded cascade) and the vertical centre to recentre
 * on, both derived from the same `assembly.ts` poses the renderer animates.
 */
import { PARTS, type AssemblyState } from './assembly';
import { W } from './spec';

export interface Bounds {
  /** Signed vertical centre of the composition, world units. */
  readonly centerY: number;
  /** Bounding-sphere radius about that centre, world units. */
  readonly radius: number;
}

const b = W.body;
/** Half-diagonal of the body box — a conservative per-part bounding radius. */
const PART_RADIUS = Math.hypot(b.w / 2, b.h / 2, b.d / 2);

/** The exploded cascade's sphere, computed from the blown poses. */
const explodedBounds = (): Bounds => {
  const ys = PARTS.map((p) => p.blown.y);
  const zs = PARTS.map((p) => p.blown.z);
  const centerY = (Math.max(...ys) + Math.min(...ys)) / 2;
  const centerZ = (Math.max(...zs) + Math.min(...zs)) / 2;
  let reach = 0;
  for (const p of PARTS) {
    const d = Math.hypot(p.blown.y - centerY, p.blown.z - centerZ);
    if (d > reach) reach = d;
  }
  return { centerY, radius: reach + PART_RADIUS };
};

/** Whole device: a single body box centred on the origin. */
export const WHOLE: Bounds = { centerY: 0, radius: PART_RADIUS };
export const EXPLODED: Bounds = explodedBounds();

export const boundsOf = (s: AssemblyState): Bounds => (s === 'exploded' ? EXPLODED : WHOLE);

/**
 * Largest uniform scale that fits a sphere of `radius` (world units) inside a
 * perspective view, leaving `margin` of breathing room. Width-limited on narrow
 * (portrait / mobile) viewports, height-limited on wide ones.
 */
export const fitScale = (
  radius: number,
  distance: number,
  fovDeg: number,
  aspect: number,
  margin = 0.84
): number => {
  const halfH = distance * Math.tan((fovDeg * Math.PI) / 360);
  const halfW = halfH * aspect;
  return (margin * Math.min(halfH, halfW)) / radius;
};
