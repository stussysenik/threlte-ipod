<!--
  Studio.svelte — the 3D composition root.

  Mounts the Threlte Canvas on a WebGPU renderer (`renderMode="always"` so the
  async backend's first lit frame self-heals), then wraps the scene in Theatre's
  Project → Sheet so look + motion are authorable. The device floats gently inside
  the rig; the dev-only Theatre editor is the visual motion-design surface.
-->
<script lang="ts">
  import { Canvas } from '@threlte/core';
  import { Float } from '@threlte/extras';
  import { Project, Sheet } from '@threlte/theatre';
  import { ACESFilmicToneMapping } from 'three';

  import { createRenderer } from '$lib/three/renderer';
  import { initTheatre } from '$lib/state/theatre.svelte';
  import Device from './Device.svelte';
  import Stage from './Stage.svelte';

  // Boot the Theatre editor (hidden) before <Project> mounts below.
  initTheatre();
</script>

<Canvas {createRenderer} renderMode="always" toneMapping={ACESFilmicToneMapping}>
  <Project name="iPod Studio">
    <Sheet name="Assembly">
      <Stage />
      <Float floatIntensity={0.5} rotationIntensity={0.15} speed={1.1} floatingRange={[-0.06, 0.06]}>
        <Device />
      </Float>
    </Sheet>
  </Project>
</Canvas>
