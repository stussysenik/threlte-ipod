<!--
  Landing — two doors into the same dimensional truth: the 3D studio (focus)
  and the 2D flat view (companion). Both project the one spec in spec.ts.
-->
<script lang="ts">
  import { base } from '$app/paths';
</script>

<main>
  <div class="hero">
    <p class="kicker">Threlte · WebGPU · WASM · Theatre · XState</p>
    <h1>iPod classic, taken apart.</h1>
    <p class="lede">
      A faithful iPod classic 6G, modelled to the millimetre and blown into its parts
      by a WebAssembly spring field — rendered on the WebGPU backend.
    </p>
    <div class="doors">
      <a class="door primary" href="{base}/3d">
        <strong>3D studio →</strong>
        <span>Exploded assembly, orbit, cinematic</span>
      </a>
      <a class="door" href="{base}/2d">
        <strong>2D flat →</strong>
        <span>The spec-true face view</span>
      </a>
    </div>
  </div>
</main>

<style>
  main {
    position: fixed;
    inset: 0;
    display: grid;
    place-items: center;
    background: radial-gradient(120% 90% at 50% 0%, #fff 0%, #eef1f5 60%, #e2e6ec 100%);
    padding: 24px;
  }
  .hero {
    max-width: 560px;
  }
  .kicker {
    font-size: 11.5px;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--accent);
    margin: 0 0 18px;
  }
  h1 {
    font-size: clamp(34px, 6vw, 56px);
    line-height: 1.02;
    letter-spacing: -0.03em;
    margin: 0 0 16px;
  }
  .lede {
    font-size: 16px;
    line-height: 1.5;
    color: #525252;
    margin: 0 0 32px;
  }
  .doors {
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
  }
  .door {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 16px 20px;
    border-radius: 14px;
    background: #fff;
    border: 1px solid #e3e6eb;
    min-width: 220px;
    transition:
      transform 0.12s ease,
      box-shadow 0.12s ease;
  }
  .door:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.09);
  }
  .door.primary {
    background: #161616;
    border-color: #161616;
    color: #fff;
  }
  .door strong {
    font-size: 15px;
  }
  .door span {
    font-size: 12.5px;
    color: var(--muted);
  }
  .door.primary span {
    color: #b9b9b9;
  }
</style>
