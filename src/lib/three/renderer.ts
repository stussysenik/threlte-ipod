/**
 * renderer.ts — the WebGPU renderer factory (Presentation substrate).
 *
 * Threlte's `<Canvas createRenderer>` hands us the canvas; we return a
 * `WebGPURenderer` from `three/webgpu`. Its backend initialises asynchronously,
 * so the first frames are no-ops until the device is live — `renderMode="always"`
 * keeps frames flowing and the first lit frame self-heals. `forceWebGL` is the
 * graceful fallback: on a browser without `navigator.gpu` the same renderer runs
 * on a WebGL backend, so the scene renders everywhere with one code path.
 */
import type { WebGLRenderer } from 'three';
import { WebGPURenderer } from 'three/webgpu';

export const hasWebGPU = (): boolean =>
  typeof navigator !== 'undefined' && navigator.gpu != null;

export function createRenderer(canvas: HTMLCanvasElement): WebGLRenderer {
  const renderer = new WebGPURenderer({
    canvas,
    antialias: true,
    alpha: true,
    forceWebGL: !hasWebGPU()
  });
  void renderer.init();
  // Threlte's renderer contract is typed against WebGLRenderer; WebGPURenderer is
  // duck-compatible for the surface Threlte touches (setSize/render/shadowMap/…).
  return renderer as unknown as WebGLRenderer;
}
