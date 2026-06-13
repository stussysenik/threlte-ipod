<!--
  Stage.svelte — the studio: camera, light rig, environment, ground, controls.

  Lighting follows the Apple-reveal model: the metal draws its brightness from a
  soft environment it mirrors (a procedural sky→floor gradient, built as an
  equirect CanvasTexture so it needs no HDR asset and runs on the WebGPU backend),
  while three hard lights only *shape* — warm key, cool fill, cool separation rim.

  Theatre owns the *look*: a `Look` sheet object exposes exposure + environment
  intensity, keyframable in the dev editor and played back through the sequence.
  The camera holds a fixed hero 3/4 angle; all motion (idle turntable + the Play
  cinematic) is applied to the model rig in Device.svelte, so it never fights the
  user's OrbitControls drag.
-->
<script lang="ts">
  import { T, useThrelte } from '@threlte/core';
  import { OrbitControls } from '@threlte/extras';
  import { SheetObject } from '@threlte/theatre';
  import { types } from '@theatre/core';
  import { onMount } from 'svelte';
  import {
    CanvasTexture,
    EquirectangularReflectionMapping,
    type PerspectiveCamera,
    type Texture,
    SRGBColorSpace
  } from 'three';

  import { mm, W } from '$lib/domain/spec';
  import { frame } from '$lib/state/frame.svelte';

  const { renderer, scene } = useThrelte();

  const groundY = -W.body.h / 2 - mm(1.5);

  let cam = $state<PerspectiveCamera | undefined>();
  let look = $state({ exposure: 1.18, env: 1.05 });
  let blob = $state<Texture | undefined>();

  // Procedural studio environment (equirect gradient — no HDR asset, WebGPU-safe)
  // plus a soft radial blob used as a fake contact shadow. WebGPU's r171
  // ShadowMaterial pipeline is broken (WGSL null), so we ground the device with a
  // texture instead of a shadow map — cheaper, and seamless on the white stage.
  onMount(() => {
    // env
    const ec = document.createElement('canvas');
    ec.width = 16;
    ec.height = 256;
    const ex = ec.getContext('2d')!;
    const g = ex.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0.0, '#ffffff');
    g.addColorStop(0.5, '#dfe5ec');
    g.addColorStop(0.5, '#cfd4da');
    g.addColorStop(1.0, '#9aa0a8');
    ex.fillStyle = g;
    ex.fillRect(0, 0, 16, 256);
    const env = new CanvasTexture(ec);
    env.mapping = EquirectangularReflectionMapping;
    env.colorSpace = SRGBColorSpace;
    scene.environment = env;

    // blob shadow
    const bc = document.createElement('canvas');
    bc.width = bc.height = 256;
    const bx = bc.getContext('2d')!;
    const rg = bx.createRadialGradient(128, 128, 8, 128, 128, 128);
    rg.addColorStop(0, 'rgba(20,22,28,0.55)');
    rg.addColorStop(0.55, 'rgba(20,22,28,0.22)');
    rg.addColorStop(1, 'rgba(20,22,28,0)');
    bx.fillStyle = rg;
    bx.fillRect(0, 0, 256, 256);
    const bt = new CanvasTexture(bc);
    bt.colorSpace = SRGBColorSpace;
    blob = bt;

    return () => {
      scene.environment = null;
      env.dispose();
      bt.dispose();
    };
  });

  // Apply the Theatre-authored look to the renderer + scene.
  $effect(() => {
    renderer.toneMappingExposure = look.exposure;
    scene.environmentIntensity = look.env;
  });
</script>

<SheetObject
  key="Look"
  props={{
    exposure: types.number(1.05, { range: [0.4, 2], nudgeMultiplier: 0.01 }),
    env: types.number(1.0, { range: [0, 2], nudgeMultiplier: 0.01 })
  }}
  onchange={(v) => (look = { exposure: v.exposure as number, env: v.env as number })}
>
  {#snippet children()}{/snippet}
</SheetObject>

<!-- Fixed hero 3/4 — a canonical exploded-illustration angle. The camera never
     auto-moves: idle turntable and the Play cinematic spin the model rig instead
     (see Device.svelte), so OrbitControls is purely the user's drag-to-inspect. -->
<T.PerspectiveCamera bind:ref={cam} makeDefault position={[13, 4.5, 12]} fov={32}>
  <OrbitControls
    enableDamping
    dampingFactor={0.07}
    enablePan={false}
    enableZoom={false}
    minPolarAngle={0.6}
    maxPolarAngle={2.2}
    target={[0, 0, 0]}
  />
</T.PerspectiveCamera>

<!-- Soft ambient floor of light -->
<T.AmbientLight intensity={0.45} color="#eef1f5" />

<!-- Warm key, top-right -->
<T.DirectionalLight intensity={2.6} color="#fff5e6" position={[7, 11, 8]} />

<!-- Cool fill, left -->
<T.DirectionalLight intensity={0.9} color="#dbe8ff" position={[-9, 4, 7]} />

<!-- Cool separation rim, upper-back-left -->
<T.DirectionalLight intensity={1.4} color="#e3edff" position={[-5, 7, -8]} />

<!-- Fake soft contact shadow (WebGPU-safe blob, not a shadow map). Tracks the
     auto-fit rig: scales with the model and rides under it as it recentres. -->
{#if blob}
  <T.Mesh
    rotation.x={-Math.PI / 2}
    position.y={(groundY - frame.centerY) * frame.scale}
    scale={[1.15 * frame.scale, 0.9 * frame.scale, frame.scale]}
  >
    <T.CircleGeometry args={[W.body.w * 1.1, 64]} />
    <T.MeshBasicMaterial map={blob} transparent depthWrite={false} toneMapped={false} />
  </T.Mesh>
{/if}
