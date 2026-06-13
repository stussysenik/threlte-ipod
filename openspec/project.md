# Project — Threlte iPod Studio

A faithful, interactive iPod classic (6th generation) rebuilt in **Threlte** on the
**WebGPU** backend, with the exploded-view assembly physics computed in
**WebAssembly**. It is the 3D companion to the Next.js `v0-ipod` studio
(`stussysenik/v0-ipod`) — same device, same millimetre spec, different runtime.

## Goals

- A minimally-essentialist, expressive, functional codebase — pure domain core,
  total functions, closed ADTs, no incidental state.
- 1:1 dimensional fidelity with the Next.js build: every size descends from the
  same Apple mechanical drawing (`IPOD_CLASSIC_MM`).
- Two routes, one truth: `/3d` (focus) and `/2d`, both pure projections of one
  `spec.ts`.

## Stack

| Layer | Choice | Role |
| --- | --- | --- |
| Framework | SvelteKit + Svelte 5 runes | routing, SPA (`ssr=false`) |
| 3D | Threlte 8 (`@threlte/core`, `@threlte/extras`) | declarative Three |
| Renderer | `three/webgpu` `WebGPURenderer` | WebGPU, WebGL fallback |
| Motion (interactive) | hand-written WAT → WASM spring field | per-frame explode physics |
| Motion (cinematic) | `@threlte/theatre` (Theatre.js) | authorable look + sequence, toggleable |
| State | XState 5 central machine | the single decision authority |
| Debug | `@statelyai/inspect` | Redux-DevTools-style time travel |

## Architecture (layered, 3D-relationship aware)

- **Data** — `lib/domain/spec.ts` (mm → world), `finish.ts`, `assembly.ts`, `easing.ts`. Pure.
- **State** — `lib/state/machine.ts` (XState), `studio.svelte.ts` (runes bridge), `theatre.svelte.ts`.
- **Motion** — `wasm/assembly.wat` + `lib/wasm/spring.ts` (typed host binding).
- **Presentation** — `lib/three/{renderer,materials}.ts`, `lib/components/*`.
- **Storage/Sync** — reactive runes flowing from the machine snapshot outward.

## Conventions

- Domain modules never import Three or Svelte. Components never hold authority —
  they send XState events and read the snapshot.
- Geometry is always a projection of `spec.ts`; no view hand-tunes dimensions.
- `npm run wasm` (auto-run on `predev`/`prebuild`) compiles the WAT with `wabt`.
