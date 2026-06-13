/**
 * spec.ts — the dimensional authority (Data layer).
 *
 * Every number here descends from Apple's mechanical drawing of the iPod
 * classic 6th generation, in millimetres. The 2D and 3D views are both *pure
 * projections* of this single source, so they can never drift apart: change a
 * millimetre here and both worlds move together.
 *
 * `MM` is the spec verbatim. `mm()` is the one bridge into Three world units
 * (1 unit ≈ 16.6 mm), and `W` is the spec already projected — a frozen record
 * the renderer reads directly. No view ever hand-tunes geometry.
 */

/** Apple iPod classic 6G — canonical millimetres (thin 80GB body). */
export const MM = {
  body: { w: 61.8, h: 103.5, d: 10.5, r: 6.4 },
  /** Screen aperture, centred 24.7 mm down from the top edge. */
  screen: { w: 52.0, h: 39.5, fromTop: 24.7, r: 1.0 },
  /** Click wheel, centred 30.4 mm up from the bottom edge. */
  wheel: { d: 38.0, button: 13.7, fromBottom: 30.4 },
  /** 30-pin dock opening on the bottom wall. */
  dock: { w: 21.8, h: 2.8 }
} as const;

/** World units per millimetre. Anchors body height to 6.23 units. */
export const SCALE = 0.0602;

/** Project a millimetre measure into Three world units. Total, pure. */
export const mm = (v: number): number => v * SCALE;

const halfH = MM.body.h / 2;

/**
 * The spec projected into world units, with vertical placement resolved.
 * `screenY` / `wheelY` are signed offsets from the body centre (+y up).
 */
export const W = Object.freeze({
  body: { w: mm(MM.body.w), h: mm(MM.body.h), d: mm(MM.body.d), r: mm(MM.body.r) },
  screen: {
    w: mm(MM.screen.w),
    h: mm(MM.screen.h),
    r: mm(MM.screen.r),
    y: mm(halfH - MM.screen.fromTop - MM.screen.h / 2)
  },
  wheel: {
    outer: mm(MM.wheel.d / 2),
    button: mm(MM.wheel.button / 2),
    y: mm(-(halfH - MM.wheel.fromBottom))
  },
  dock: { w: mm(MM.dock.w), h: mm(MM.dock.h) },
  /** Front and back faces in z (front toward the camera). */
  faceZ: mm(MM.body.d / 2)
});

export type World = typeof W;
