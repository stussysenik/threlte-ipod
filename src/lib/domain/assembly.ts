/**
 * assembly.ts — the exploded-view model (pure).
 *
 * Each part carries two full poses: where it rests when the iPod is whole, and
 * where it travels when blown apart. The WASM field springs a single progress
 * t∈[0,1] per part; the renderer lerps `rest → blown` by that t. Driving the
 * pose along a DIAGONAL (Y as well as Z) is deliberate: a pure depth explosion
 * hides every internal part behind the opaque shell and stacks the labels, so the
 * blown poses fan the stack across the screen — front parts up-and-toward-camera,
 * the steel back down-and-away — and the shell ghosts to glass so nothing
 * occludes. The spread is sized LARGER than the parts so adjacent layers fully
 * clear each other on screen; the auto-fit camera framing (see `framing.ts`)
 * zooms to keep the whole cascade in view. One clean cascade, every callout at
 * its own screen position.
 */
import { W } from './spec';

export interface Vec3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export type PartId = 'wheel' | 'display' | 'shell' | 'board' | 'battery' | 'drive' | 'back';

export interface Part {
  readonly id: PartId;
  readonly label: string;
  readonly sub: string;
  readonly side: 'left' | 'right';
  readonly rest: Vec3;
  readonly blown: Vec3;
}

const b = W.body;

/** Teardown order, front (+z, toward camera) to back. */
export const PARTS: readonly Part[] = [
  { id: 'wheel',   label: 'Click Wheel',    sub: 'capacitive touch ring', side: 'right',
    rest: { x: 0, y: W.wheel.y, z: 0.345 },  blown: { x: 0, y: 4.7, z: 2.6 } },
  { id: 'display', label: '2.5″ LCD',       sub: '320×240 · QVGA',        side: 'left',
    rest: { x: 0, y: W.screen.y, z: 0.342 }, blown: { x: 0, y: 3.05, z: 1.75 } },
  { id: 'shell',   label: 'Anodised Shell', sub: '6061 aluminium',        side: 'right',
    rest: { x: 0, y: 0, z: 0 },              blown: { x: 0, y: 1.25, z: 0.9 } },
  { id: 'board',   label: 'Logic Board',    sub: 'PortalPlayer SoC',      side: 'left',
    rest: { x: 0, y: 0, z: -0.08 },          blown: { x: 0, y: -0.55, z: 0.05 } },
  { id: 'battery', label: 'Battery',        sub: '3.7 V Li-ion',          side: 'right',
    rest: { x: 0, y: -b.h * 0.22, z: -0.16 }, blown: { x: 0, y: -2.35, z: -0.8 } },
  { id: 'drive',   label: '80 GB HDD',      sub: 'Toshiba 1.8″',          side: 'left',
    rest: { x: 0, y: b.h * 0.14, z: -0.24 }, blown: { x: 0, y: -4.15, z: -1.65 } },
  { id: 'back',    label: 'Steel Back',     sub: 'polished stainless',    side: 'right',
    rest: { x: 0, y: 0, z: -0.3 },           blown: { x: 0, y: -5.95, z: -2.5 } }
];

export const PART_COUNT = PARTS.length;
export const SHELL_INDEX = PARTS.findIndex((p) => p.id === 'shell');

/** Progress field seed — everything whole. */
export const REST_PROGRESS: readonly number[] = PARTS.map(() => 0);

export type AssemblyState = 'whole' | 'exploded';

/** Per-part spring targets: 0 = whole, 1 = exploded. */
export const targetsFor = (s: AssemblyState): readonly number[] =>
  PARTS.map(() => (s === 'exploded' ? 1 : 0));

export const toggle = (s: AssemblyState): AssemblyState =>
  s === 'whole' ? 'exploded' : 'whole';
