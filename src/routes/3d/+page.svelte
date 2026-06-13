<!--
  /3d — the WebGPU exploded-view studio.
-->
<script lang="ts">
  import Overlay from '$lib/components/Overlay.svelte';
  import Studio from '$lib/components/Studio.svelte';
</script>

<svelte:head>
  <title>iPod classic · 3D studio</title>
</svelte:head>

<main>
  <Studio />
  <Overlay />
</main>

<style>
  main {
    position: fixed;
    inset: 0;
    background:
      radial-gradient(120% 90% at 50% 0%, #ffffff 0%, #f3f5f8 55%, #e7eaef 100%);
  }
  main :global(canvas) {
    display: block;
  }
</style>
