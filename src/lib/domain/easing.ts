/** Small, total, pure easing helpers shared by both views. */

export const clamp = (x: number, lo = 0, hi = 1): number =>
  x < lo ? lo : x > hi ? hi : x;

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/** Hermite smoothstep — zero first-derivative at both ends. */
export const smoothstep = (t: number): number => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};

/** Ken Perlin's smootherstep — also zero second-derivative at the ends. */
export const smootherstep = (t: number): number => {
  const x = clamp(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
};
