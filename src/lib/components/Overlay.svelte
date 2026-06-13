<!--
  Overlay.svelte — the DOM control surface over the canvas.

  Pure view of the central machine: every button is an event, every label a
  snapshot read. No control owns state of its own.
-->
<script lang="ts">
  import { base } from '$app/paths';
  import { FINISH } from '$lib/domain/finish';
  import { studio } from '$lib/state/studio.svelte';
  import { theatreUI, toggleTheatre } from '$lib/state/theatre.svelte';
  import { hasWebGPU } from '$lib/three/renderer';
  import { dev } from '$app/environment';

  const exploded = $derived(studio.assembly === 'exploded');
  const backend = hasWebGPU() ? 'WebGPU' : 'WebGL';
</script>

<header>
  <div class="brand">
    <span class="mark" style:background={FINISH[studio.finish].case}></span>
    <div>
      <strong>iPod classic</strong>
      <small>6th generation · exploded view</small>
    </div>
  </div>

  <nav>
    <a class="tab active" href="{base}/3d">3D</a>
    <a class="tab" href="{base}/2d">2D</a>
  </nav>
</header>

<footer>
  <div class="group">
    <button
      class="btn primary"
      onclick={() => studio.send({ type: 'explode.toggle' })}
      aria-pressed={exploded}
    >
      {exploded ? 'Assemble' : 'Explode'}
    </button>
    <button
      class="btn"
      onclick={() => studio.send({ type: 'sequence.play' })}
      disabled={studio.sequencing}
    >
      {studio.sequencing ? 'Filming…' : 'Play'}
    </button>
  </div>

  <div class="group finish">
    <button
      class="btn ghost"
      onclick={() => studio.send({ type: 'finish.toggle' })}
    >
      Finish · {FINISH[studio.finish].label}
    </button>
  </div>

  <div class="group meta">
    <span class="badge" class:gpu={backend === 'WebGPU'}>{backend}</span>
    <span class="badge wasm">WASM springs</span>
    {#if theatreUI.available}
      <button class="btn ghost" onclick={toggleTheatre} aria-pressed={theatreUI.open}>
        Theatre {theatreUI.open ? '· on' : '· off'}
      </button>
    {/if}
    {#if dev}
      <button class="btn ghost" onclick={() => studio.openInspector()} disabled={studio.debugging}>
        {studio.debugging ? 'Inspecting' : 'Debug'}
      </button>
    {/if}
  </div>
</footer>

<style>
  header,
  footer {
    position: fixed;
    left: 0;
    right: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 22px;
    pointer-events: none;
    z-index: 10;
  }
  header {
    top: 0;
  }
  footer {
    bottom: 0;
    gap: 12px;
    flex-wrap: wrap;
  }
  header :global(*),
  footer :global(*) {
    pointer-events: auto;
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .mark {
    width: 26px;
    height: 26px;
    border-radius: 7px;
    box-shadow:
      inset 0 0 0 1px rgba(0, 0, 0, 0.12),
      0 1px 3px rgba(0, 0, 0, 0.15);
  }
  .brand strong {
    display: block;
    font-size: 14px;
    letter-spacing: -0.01em;
  }
  .brand small {
    color: var(--muted);
    font-size: 11px;
  }

  nav {
    display: flex;
    gap: 2px;
    background: #f4f4f4;
    padding: 3px;
    border-radius: 9px;
  }
  .tab {
    padding: 5px 14px;
    border-radius: 7px;
    font-size: 12.5px;
    color: #525252;
    font-weight: 500;
  }
  .tab.active {
    background: #fff;
    color: #161616;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
  }

  .group {
    display: flex;
    gap: 8px;
    align-items: center;
  }
  .meta {
    margin-left: auto;
  }

  .btn {
    border: 1px solid transparent;
    border-radius: 9px;
    padding: 9px 16px;
    font-size: 12.5px;
    font-weight: 550;
    background: #f4f4f4;
    color: #161616;
    transition:
      transform 0.08s ease,
      background 0.15s ease,
      opacity 0.15s ease;
  }
  .btn:hover {
    background: #ececec;
  }
  .btn:active {
    transform: translateY(1px);
  }
  .btn:disabled {
    opacity: 0.5;
    cursor: default;
  }
  .btn.primary {
    background: #161616;
    color: #fff;
  }
  .btn.primary:hover {
    background: #000;
  }
  .btn.ghost {
    background: transparent;
    border-color: #e0e0e0;
  }

  .badge {
    font-size: 10.5px;
    font-weight: 600;
    letter-spacing: 0.02em;
    padding: 5px 9px;
    border-radius: 7px;
    background: #f0f0f0;
    color: #6f6f6f;
    text-transform: uppercase;
  }
  .badge.gpu {
    background: #d7f0e3;
    color: #0e6245;
  }
  .badge.wasm {
    background: #e6e9ff;
    color: #2a3aa3;
  }
</style>
