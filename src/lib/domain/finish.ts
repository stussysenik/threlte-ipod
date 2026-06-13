/**
 * finish.ts — the colourway as a closed algebraic type.
 *
 * `Finish` is a sum of exactly two inhabitants; `FINISH` is the total function
 * from each tag to its physically-grounded surface record. Because the set is
 * closed, `next()` is a total rotation and the renderer can switch finishes
 * without ever reaching for a hex string of its own.
 *
 * Hexes are the authentic 6G anodised palette (see ipod-config.yaml provenance):
 * black case #1A1A1A with a dark wheel, silver #C8C9CB with a light wheel.
 */

export type Finish = 'black' | 'silver';

export interface FinishSpec {
  readonly label: string;
  /** Anodised aluminium front shell + side walls. */
  readonly case: string;
  /** Polished stainless-steel back plate. */
  readonly back: string;
  /** Click-wheel surface. */
  readonly wheel: string;
  /** Centre select button. */
  readonly center: string;
  /** Silk-screened wheel legend (MENU / transport). */
  readonly legend: string;
  /** Aluminium PBR — black anodise is duller than bright silver. */
  readonly metalness: number;
  readonly roughness: number;
}

export const FINISH: Record<Finish, FinishSpec> = {
  black: {
    label: 'Black',
    case: '#1a1a1a',
    back: '#d8dadd',
    wheel: '#1c1c1e',
    center: '#2c2c2e',
    legend: '#f2f2f7',
    metalness: 0.62,
    roughness: 0.46
  },
  silver: {
    label: 'Silver',
    case: '#c8c9cb',
    back: '#e3e5e8',
    wheel: '#f5f5f7',
    center: '#e9e9ec',
    legend: '#8e8e93',
    metalness: 0.86,
    roughness: 0.38
  }
};

/** The two finishes in display order. */
export const FINISHES: readonly Finish[] = ['black', 'silver'];

/** Total rotation through the closed set. */
export const next = (f: Finish): Finish => (f === 'black' ? 'silver' : 'black');
