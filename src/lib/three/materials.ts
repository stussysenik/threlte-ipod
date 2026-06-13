/**
 * materials.ts — finish → physically-based surface props (pure projection).
 *
 * Each export is a total function (or constant record) from a finish to a plain
 * prop bag spread straight into `<T.MeshPhysicalMaterial {...} />`. Keeping these
 * as data (not live material instances) lets Threlte own creation, reactivity and
 * disposal — the renderer stays declarative and finish swaps are just new props.
 *
 * The aluminium shell is intentionally NOT a chrome mirror: real anodised 6061
 * reads as dyed metal under a faint clearcoat, so metalness/roughness come from
 * the finish itself (silver brighter, black duller) with a thin clearcoat on top.
 */
import type { FinishSpec } from '../domain/finish';

export const shell = (f: FinishSpec) => ({
  color: f.case,
  metalness: f.metalness,
  roughness: f.roughness,
  clearcoat: 0.3,
  clearcoatRoughness: 0.45,
  envMapIntensity: 1.0
});

/** Polished stainless-steel back — the one true mirror surface. */
export const back = (f: FinishSpec) => ({
  color: f.back,
  metalness: 1.0,
  roughness: 0.15,
  envMapIntensity: 1.4
});

export const wheel = (f: FinishSpec) => ({
  color: f.wheel,
  metalness: 0.0,
  roughness: 0.5,
  clearcoat: 0.35,
  clearcoatRoughness: 0.5
});

export const center = (f: FinishSpec) => ({
  color: f.center,
  metalness: 0.0,
  roughness: 0.55,
  clearcoat: 0.3
});

/** Glossy black cover glass over the LCD. */
export const glass = {
  color: '#070708',
  metalness: 0.0,
  roughness: 0.08,
  clearcoat: 1.0,
  clearcoatRoughness: 0.08,
  envMapIntensity: 1.6
} as const;

/** Internal teardown parts — fixed finishes regardless of case colour. */
export const board = { color: '#15512f', metalness: 0.15, roughness: 0.6 } as const;
export const battery = { color: '#c7c9cd', metalness: 0.4, roughness: 0.42 } as const;
export const drive = {
  color: '#9a9da2',
  metalness: 0.85,
  roughness: 0.28,
  envMapIntensity: 1.2
} as const;
