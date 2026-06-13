import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [sveltekit()],
  // The WebGPU node-lighting system keys light handlers by constructor identity,
  // so Threlte and three/webgpu MUST share one `three` instance — otherwise lights
  // resolve to "Light node not found" and every PBR surface renders black.
  resolve: { dedupe: ['three'] },
  optimizeDeps: { include: ['three', 'three/webgpu'] }
});
