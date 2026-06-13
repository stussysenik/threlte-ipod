<!--
  Device.svelte — the assembled iPod, and the bridge from WASM to Three.

  Geometry is a faithful projection of `spec.ts`. Motion is owned by the WASM
  spring field: it integrates a progress t∈[0,1] per part, and one `useTask` lerps
  each part `rest → blown` by its own t and writes the pose straight onto the group
  — no per-frame Svelte invalidation, no allocation. The shell ghosts to glass as
  it blows apart so the internals read through it. Finish swaps flow in reactively.
-->
<script lang="ts">
  import { T, useTask, useThrelte } from '@threlte/core';
  import { base } from '$app/paths';
  import { onMount } from 'svelte';
  import {
    BoxGeometry,
    CylinderGeometry,
    type Group,
    type MeshPhysicalMaterial,
    type PerspectiveCamera
  } from 'three';
  import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

  import { PART_COUNT, PARTS, REST_PROGRESS, SHELL_INDEX, targetsFor } from '$lib/domain/assembly';
  import { clamp, lerp, smootherstep } from '$lib/domain/easing';
  import { boundsOf, fitScale } from '$lib/domain/framing';
  import { FINISH } from '$lib/domain/finish';
  import { mm, W } from '$lib/domain/spec';
  import { frame } from '$lib/state/frame.svelte';
  import { studio } from '$lib/state/studio.svelte';
  import * as M from '$lib/three/materials';
  import { SpringField } from '$lib/wasm/spring';
  import Callout from './Callout.svelte';

  const { camera, size } = useThrelte();

  const b = W.body;

  // Geometry — built once. Face sizes are spec projections; internals are scaled
  // down to their true relative footprint so the blown cascade stays uncluttered.
  const shellGeo = new RoundedBoxGeometry(b.w, b.h, b.d, 6, b.r);
  const backGeo = new RoundedBoxGeometry(b.w * 0.99, b.h * 0.99, mm(0.9), 4, b.r * 0.85);
  const glassGeo = new RoundedBoxGeometry(W.screen.w, W.screen.h, mm(0.5), 3, W.screen.r);
  const wheelGeo = new CylinderGeometry(W.wheel.outer, W.wheel.outer, mm(0.7), 96);
  const buttonGeo = new CylinderGeometry(W.wheel.button, W.wheel.button, mm(0.9), 64);
  const boardGeo = new BoxGeometry(b.w * 0.72, b.h * 0.5, mm(1.4));
  const batteryGeo = new BoxGeometry(b.w * 0.66, b.h * 0.34, mm(2.4));
  const driveGeo = new BoxGeometry(b.w * 0.6, b.h * 0.4, mm(5));

  const spec = $derived(FINISH[studio.finish]);
  const exploded = $derived(studio.assembly === 'exploded');

  let groups = $state<(Group | undefined)[]>([]);
  let rig = $state<Group | undefined>();
  let shellMat = $state<MeshPhysicalMaterial | undefined>();
  let field: SpringField | undefined;

  // Live auto-fit transform, damped toward the target each frame so explode
  // zooms out and assemble zooms back in smoothly (see framing.ts / frame state).
  let fit = 1;
  let centerY = 0;

  // Rig turntable / cinematic. The camera holds a fixed hero angle, so all
  // rotation is applied here: a gentle idle spin while whole, an ease back to the
  // canonical facing while exploded (so the annotated diagram holds still), and a
  // single authored 360° sweep + dolly for the Play cinematic that lands on hero.
  let spin = 0; // accumulated y-rotation, radians
  let seqT = 0; // cinematic progress 0→1
  let seqBase = 0; // spin angle captured when the take began
  let wasSequencing = false;
  const IDLE_RATE = 0.16; // rad/s idle turntable
  const TAKE_SECONDS = 5;

  onMount(async () => {
    field = await SpringField.create(`${base}/assembly.wasm`, PART_COUNT, REST_PROGRESS);
    field.setTargets(targetsFor(studio.assembly)); // seed to current state on load
  });

  // Re-aim the field whenever the machine's assembly state changes. Read the
  // state UNCONDITIONALLY (not inside `field?.`) so it is always tracked as a
  // dependency — otherwise the optional chain skips the read while the wasm is
  // still loading and the effect never re-fires.
  $effect(() => {
    const targets = targetsFor(studio.assembly);
    field?.setTargets(targets);
  });

  // Step the field, then lerp every part rest→blown by its own progress.
  useTask((dt) => {
    let t: Float32Array | null = null;
    if (field) {
      field.step(Math.min(dt, 1 / 30));
      t = field.positions();
    }
    for (let i = 0; i < PART_COUNT; i++) {
      const g = groups[i];
      if (!g) continue;
      const ti = t ? clamp(t[i]) : 0;
      const { rest, blown } = PARTS[i];
      g.position.set(lerp(rest.x, blown.x, ti), lerp(rest.y, blown.y, ti), lerp(rest.z, blown.z, ti));
    }
    if (shellMat) {
      const ts = t ? clamp(t[SHELL_INDEX]) : 0;
      shellMat.opacity = lerp(1, 0.14, ts);
      shellMat.depthWrite = ts < 0.5; // occlude internals while whole; see-through when blown
      shellMat.transparent = ts > 0.001;
    }

    // Auto-fit: scale + recentre the whole rig so its bounding sphere always
    // fills the frame at the live distance, fov and aspect — clip-proof at any
    // orbit angle and any viewport. Damped so explode/assemble glide.
    if (rig) {
      const cam = camera.current as PerspectiveCamera;
      const { width, height } = size.current;
      if (cam && width > 0 && height > 0) {
        const bounds = boundsOf(studio.assembly);
        let target = fitScale(bounds.radius, cam.position.length(), cam.fov, width / height);

        const step = Math.min(dt, 1 / 30);
        const k = 1 - Math.exp(-7 * step); // frame-rate-independent damping

        // Rig rotation: idle turntable / hold facing / authored cinematic.
        if (studio.sequencing) {
          if (!wasSequencing) {
            seqBase = spin;
            seqT = 0;
          }
          seqT = Math.min(1, seqT + step / TAKE_SECONDS);
          const e = smootherstep(seqT);
          spin = seqBase + e * Math.PI * 2; // exactly one turn, eased, lands on hero
          target *= 1 - 0.12 * Math.sin(Math.PI * seqT); // dolly punch-in mid-take
          if (seqT >= 1) studio.send({ type: 'sequence.done' });
        } else if (studio.assembly === 'exploded') {
          // Ease the spin to the nearest whole turn so the diagram faces hero.
          const facing = Math.round(spin / (Math.PI * 2)) * Math.PI * 2;
          spin += (facing - spin) * k;
        } else {
          spin += IDLE_RATE * step; // gentle idle turntable while whole
        }
        wasSequencing = studio.sequencing;
        rig.rotation.y = spin;

        fit += (target - fit) * k;
        centerY += (bounds.centerY - centerY) * k;
        rig.scale.setScalar(fit);
        rig.position.y = -centerY * fit;
        frame.scale = fit;
        frame.centerY = centerY;
      }
    }
  });
</script>

<!-- Auto-fit rig: scaled + recentred each frame so the model always frames cleanly. -->
<T.Group bind:ref={rig}>
<!-- 0 · Click wheel -->
<T.Group bind:ref={groups[0]}>
  <T.Mesh geometry={wheelGeo} rotation.x={Math.PI / 2}>
    <T.MeshPhysicalMaterial {...M.wheel(spec)} />
  </T.Mesh>
  <T.Mesh geometry={buttonGeo} rotation.x={Math.PI / 2} position.z={mm(0.25)}>
    <T.MeshPhysicalMaterial {...M.center(spec)} />
  </T.Mesh>
  <Callout label={PARTS[0].label} sub={PARTS[0].sub} side={PARTS[0].side} visible={exploded} />
</T.Group>

<!-- 1 · Display glass -->
<T.Group bind:ref={groups[1]}>
  <T.Mesh geometry={glassGeo}>
    <T.MeshPhysicalMaterial {...M.glass} />
  </T.Mesh>
  <Callout label={PARTS[1].label} sub={PARTS[1].sub} side={PARTS[1].side} visible={exploded} />
</T.Group>

<!-- 2 · Anodised shell (ghosts to glass when blown) -->
<T.Group bind:ref={groups[2]}>
  <T.Mesh geometry={shellGeo}>
    <T.MeshPhysicalMaterial bind:ref={shellMat} {...M.shell(spec)} />
  </T.Mesh>
  <Callout label={PARTS[2].label} sub={PARTS[2].sub} side={PARTS[2].side} visible={exploded} />
</T.Group>

<!-- 3 · Logic board -->
<T.Group bind:ref={groups[3]}>
  <T.Mesh geometry={boardGeo}>
    <T.MeshStandardMaterial {...M.board} />
  </T.Mesh>
  <Callout label={PARTS[3].label} sub={PARTS[3].sub} side={PARTS[3].side} visible={exploded} />
</T.Group>

<!-- 4 · Battery -->
<T.Group bind:ref={groups[4]}>
  <T.Mesh geometry={batteryGeo}>
    <T.MeshStandardMaterial {...M.battery} />
  </T.Mesh>
  <Callout label={PARTS[4].label} sub={PARTS[4].sub} side={PARTS[4].side} visible={exploded} />
</T.Group>

<!-- 5 · Hard drive -->
<T.Group bind:ref={groups[5]}>
  <T.Mesh geometry={driveGeo}>
    <T.MeshStandardMaterial {...M.drive} />
  </T.Mesh>
  <Callout label={PARTS[5].label} sub={PARTS[5].sub} side={PARTS[5].side} visible={exploded} />
</T.Group>

<!-- 6 · Steel back -->
<T.Group bind:ref={groups[6]}>
  <T.Mesh geometry={backGeo}>
    <T.MeshPhysicalMaterial {...M.back(spec)} />
  </T.Mesh>
  <Callout label={PARTS[6].label} sub={PARTS[6].sub} side={PARTS[6].side} visible={exploded} />
</T.Group>
</T.Group>
