# iPod classic · 3D Studio

A from-scratch, minimally-essentialist **Threlte + WebGPU** studio that rebuilds the
iPod classic 6th generation in 3D — modelled to the millimetre, blown into its parts
by a hand-written **WebAssembly** spring field, and driven by a single **XState**
machine. A flat **2D** companion projects the *same* dimensional source, so the two
views can never drift apart.

> Engineered to a mechanical-drawing standard: every dimension descends from Apple's
> spec, every view is a pure projection of one source of truth, and illegal UI states
> are unrepresentable.

## Stack

| Layer | Tech |
|-------|------|
| Presentation | Threlte 8 (declarative Three.js), WebGPU renderer (`three/webgpu`) with WebGL fallback |
| Motion | Hand-written `assembly.wat` symplectic-Euler spring integrator (compiled to WASM) |
| Cinematics | Theatre.js via `@threlte/theatre` — dev editor, hidden by default, toggleable |
| State | Central XState machine + Svelte 5 runes bridge; Stately inspector (Redux-style devtools) |
| Data | `spec.ts` — canonical millimetres → world units; both 2D and 3D project from it |

## Architecture (layered, with 3D relationship awareness)

```
Data        src/lib/domain/     spec · finish · assembly · easing   (no Three, no Svelte — pure, total functions, closed ADTs)
State       src/lib/state/      machine (XState authority) · studio (runes bridge) · theatre (editor lifecycle)
Motion      src/lib/wasm/       spring — typed host binding, single Float32Array view, zero-copy reads
Three       src/lib/three/      renderer (WebGPU factory) · materials (finish → PBR prop bags)
Presentation src/lib/components/ Studio · Stage · Device · Callout · Overlay
Routes      src/routes/         landing · /3d focus studio · /2d spec-true flat companion
```

The domain core is framework-free: closed algebraic data types, total functions, no
hidden state. Components are pure views — every button is an event, every label a
snapshot read. The XState machine is the only authority for finish + assembly mode.

## Getting started

```bash
npm install
npm run dev      # predev compiles wasm/assembly.wat → static/assembly.wasm
```

Open the printed URL. The studio defaults to `/3d`.

| Command | Does |
|---------|------|
| `npm run dev` | Dev server (rebuilds WASM first) |
| `npm run build` | Production build (rebuilds WASM first) |
| `npm run preview` | Preview the production build |
| `npm run check` | `svelte-check` — type + a11y pass (0 errors, 0 warnings) |
| `npm run wasm` | Compile `wasm/assembly.wat` → `static/assembly.wasm` |

## How the explode works

Each part carries two full poses — `rest` (whole) and `blown` (exploded). The WASM
field springs one progress `t ∈ [0,1]` per part; a single `useTask` lerps each part
`rest → blown` by its own `t` and writes the pose straight onto the group — no
per-frame Svelte invalidation, no allocation. The blown poses fan along a **diagonal
cascade** (Y and Z), and the anodised shell ghosts to glass so every internal part
and its callout reads clear, with nothing overlapping.

## Engineering notes (the precision recovery)

Three WebGPU/Svelte traps solved during the build:

1. **Everything black** — duplicate `three` instances broke WebGPU's light-node
   identity. Fixed with `dedupe: ['three']` so Threlte and `three/webgpu` share one
   instance.
2. **Blank pipeline** — `ShadowMaterial` is broken on r171's WebGPU backend (WGSL
   null). Replaced the shadow map with a soft blob contact shadow — cheaper, seamless.
3. **Explode did nothing** — a Svelte 5 trap: `field?.setTargets(...)` short-circuits
   argument evaluation, so the state read was never tracked. Fixed by reading state
   unconditionally inside the effect.

## Spec authority

See [`openspec/`](openspec/) for the project definition, change proposal, spec deltas,
and task ledger.
