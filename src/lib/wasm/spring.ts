/**
 * spring.ts — typed host binding for assembly.wasm (State layer).
 *
 * Owns the WebAssembly instance and a single Float32Array view over its linear
 * memory, partitioned into three contiguous bands — position, velocity, target —
 * of `n` lanes each:
 *
 *     [ pos₀…posₙ ][ vel₀…velₙ ][ tgt₀…tgtₙ ]
 *
 * The renderer calls `step(dt)` once per frame; the integrator mutates the field
 * in place inside wasm; `positions` reads straight back out of the same buffer
 * with zero copies. Stiffness `k` and damping `c` are tuned for a confident,
 * barely-overshooting settle (ζ ≈ 0.8).
 */

interface SpringExports {
  memory: WebAssembly.Memory;
  integrate: (
    pos: number,
    vel: number,
    tgt: number,
    n: number,
    k: number,
    c: number,
    dt: number
  ) => void;
}

export interface SpringTuning {
  /** Spring constant. Higher = snappier. */
  k: number;
  /** Viscous damping. */
  c: number;
}

export const DEFAULT_TUNING: SpringTuning = { k: 90, c: 17 };

export class SpringField {
  readonly n: number;
  #ex: SpringExports;
  #f32: Float32Array;
  readonly #posOff = 0;
  readonly #velOff: number;
  readonly #tgtOff: number;

  private constructor(ex: SpringExports, n: number) {
    this.#ex = ex;
    this.n = n;
    this.#velOff = n;
    this.#tgtOff = 2 * n;
    this.#f32 = new Float32Array(ex.memory.buffer, 0, 3 * n);
  }

  /** Fetch + instantiate the module, then seed every lane to `rest`. */
  static async create(url: string, n: number, rest: readonly number[]): Promise<SpringField> {
    const bytes = await (await fetch(url)).arrayBuffer();
    const { instance } = await WebAssembly.instantiate(bytes, {});
    const field = new SpringField(instance.exports as unknown as SpringExports, n);
    field.seed(rest);
    return field;
  }

  /** Place every part at rest with zero velocity (no animation). */
  seed(pos: readonly number[]): void {
    for (let i = 0; i < this.n; i++) {
      this.#f32[this.#posOff + i] = pos[i];
      this.#f32[this.#velOff + i] = 0;
      this.#f32[this.#tgtOff + i] = pos[i];
    }
  }

  /** Aim the field at new targets; the spring eases the rest. */
  setTargets(tgt: readonly number[]): void {
    for (let i = 0; i < this.n; i++) this.#f32[this.#tgtOff + i] = tgt[i];
  }

  /** Advance the whole field by `dt` seconds. */
  step(dt: number, { k, c }: SpringTuning = DEFAULT_TUNING): void {
    // Byte offsets: lanes are 4-byte f32.
    this.#ex.integrate(this.#posOff * 4, this.#velOff * 4, this.#tgtOff * 4, this.n, k, c, dt);
  }

  /** Live view of the positions band — read-only, no copy. */
  positions(): Float32Array {
    return this.#f32.subarray(this.#posOff, this.#posOff + this.n);
  }
}
