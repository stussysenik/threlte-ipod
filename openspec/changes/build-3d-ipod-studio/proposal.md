# Build the 3D iPod Studio

## Why

`stussysenik/v0-ipod` is a polished 2D/Next.js iPod classic studio, but its "3D"
view is a 2400-line React-three-fiber monolith. We want the 3D experience rebuilt
the way a staff engineer would write it from scratch: minimal, functional,
expressive, and on a modern substrate — Threlte + WebGPU, with the assembly
physics in WebAssembly and a central state machine — while staying 1:1 with the
device's real millimetre spec so 2D and 3D can never drift apart.

## What Changes

- **New SvelteKit app** with `/3d` (focus) and `/2d` routes, SPA-rendered.
- **Pure domain core** projecting `IPOD_CLASSIC_MM` into world units (`spec.ts`),
  a closed `Finish` ADT, and an `assembly` model of per-part `rest → blown` poses.
- **WebGPU rendering** via `three/webgpu`, with a graceful WebGL fallback.
- **WASM motion core**: a hand-written WAT spring integrator advances a progress
  field per part each frame; the renderer lerps `rest → blown` and ghosts the
  shell to glass so internals read through it.
- **Central XState machine** owns finish + assembly mode; components only send
  events and read the snapshot. Stately inspector wired for debugging.
- **Theatre.js** (via `@threlte/theatre`) provides an authorable look + cinematic
  sequence, with a toggle so the editor never overlaps the stage by default.

## Impact

- Affected specs: `ipod-3d-studio` (new capability).
- Affected code: entire new repo (greenfield); no existing code modified.
- Risks: WebGPU node-material maturity (mitigated: dedupe `three`, blob shadow
  instead of the WebGPU-broken `ShadowMaterial`, WebGL fallback).
