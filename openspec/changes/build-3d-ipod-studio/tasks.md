# Tasks — Build the 3D iPod Studio

## 1. Scaffolding & toolchain
- [x] 1.1 SvelteKit + Svelte 5 + Vite, SPA (`ssr=false`)
- [x] 1.2 `dedupe: ['three']` so Threlte and `three/webgpu` share one instance
- [x] 1.3 WAT → WASM build (`wabt`) wired into `predev`/`prebuild`

## 2. Domain core (pure)
- [x] 2.1 `spec.ts` — `IPOD_CLASSIC_MM` → world units, vertical placement resolved
- [x] 2.2 `finish.ts` — closed `Finish` ADT + total rotation
- [x] 2.3 `assembly.ts` — per-part `rest → blown` Vec3 poses, diagonal cascade
- [x] 2.4 `easing.ts` — clamp / lerp / smoothstep

## 3. Motion core (WASM)
- [x] 3.1 `assembly.wat` — symplectic-Euler spring integrator over a progress field
- [x] 3.2 `spring.ts` — typed host binding, single Float32Array view, zero-copy reads

## 4. State (XState)
- [x] 4.1 `machine.ts` — finish + assembly authority (whole / exploded / sequencing)
- [x] 4.2 `studio.svelte.ts` — runes bridge + lazy Stately inspector
- [x] 4.3 `theatre.svelte.ts` — Theatre editor lifecycle, hidden by default + toggle

## 5. Presentation (Threlte / WebGPU)
- [x] 5.1 `renderer.ts` — WebGPU factory with WebGL fallback
- [x] 5.2 `materials.ts` — finish → PBR prop bags (anodised, steel, glass, internals)
- [x] 5.3 `Stage.svelte` — camera, light rig, procedural env, blob contact shadow
- [x] 5.4 `Device.svelte` — geometry + WASM driver + shell ghosting
- [x] 5.5 `Callout.svelte` — anchored, non-overlapping part labels
- [x] 5.6 `Studio.svelte` — Canvas + Theatre Project/Sheet composition
- [x] 5.7 `Overlay.svelte` — explode / play / finish / theatre / debug controls

## 6. Routes
- [x] 6.1 Landing with two doors
- [x] 6.2 `/3d` focus studio
- [x] 6.3 `/2d` spec-true flat companion

## 7. Verification
- [x] 7.1 WebGPU lit render confirmed in-browser
- [x] 7.2 Explode/assemble spring cascade confirmed, labels separated
- [x] 7.3 Finish toggle (black ↔ silver) visual pass — verified in 3D + 2D
- [x] 7.4 Cinematic "Play" sequence polish — authored eased 360° + dolly take that lands on hero
- [x] 7.5 Mobile / responsive framing pass — bounding-sphere auto-fit, verified at 390×844
- [x] 7.6 Production build + WebGL-fallback smoke test — `npm run build` green; WebGL backend confirmed in-browser

## 8. Finishing pass (precision QA)
- [x] 8.1 Auto-fit framing (`framing.ts`) — clip-proof at any orbit angle / viewport; recentres the active composition
- [x] 8.2 Widened explode cascade so layers fully clear; callouts pinned at the part with leaders out to the margin (no overlap)
- [x] 8.3 Camera holds a fixed hero 3/4; idle turntable + cinematic move the model rig, never fighting OrbitControls
- [x] 8.4 `hasWebGPU` corrected to a truthy capability check so the badge + `forceWebGL` path are accurate
- [x] 8.5 Deeper /2d parity — 30-pin dock connector rendered from the shared `MM.dock` spec token
