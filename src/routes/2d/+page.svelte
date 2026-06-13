<!--
  /2d — the flat face view. A spec-true CSS projection of the SAME spec.ts the
  3D studio reads, so the two views can never disagree. Scoped here as the
  companion to the 3D focus; the click wheel + screen are placed from the exact
  millimetre tokens.
-->
<script lang="ts">
  import { base } from '$app/paths';
  import { MM } from '$lib/domain/spec';
  import { FINISH, next, type Finish } from '$lib/domain/finish';

  let finish = $state<Finish>('black');
  const f = $derived(FINISH[finish]);

  // px-per-mm so the face fills a comfortable height.
  const K = 5.4;
  const px = (mm: number) => mm * K;
</script>

<svelte:head>
  <title>iPod classic · 2D flat</title>
</svelte:head>

<main>
  <header>
    <a class="back" href="{base}/">←</a>
    <nav>
      <a class="tab" href="{base}/3d">3D</a>
      <a class="tab active" href="{base}/2d">2D</a>
    </nav>
    <button class="ghost" onclick={() => (finish = next(finish))}>Finish · {f.label}</button>
  </header>

  <div class="stage">
    <div
      class="device"
      style:width="{px(MM.body.w)}px"
      style:height="{px(MM.body.h)}px"
      style:border-radius="{px(MM.body.r)}px"
      style:background={f.case}
    >
      <div
        class="screen"
        style:width="{px(MM.screen.w)}px"
        style:height="{px(MM.screen.h)}px"
        style:border-radius="{px(MM.screen.r) + 2}px"
        style:top="{px(MM.screen.fromTop - MM.screen.h / 2)}px"
      ></div>
      <div
        class="wheel"
        style:width="{px(MM.wheel.d)}px"
        style:height="{px(MM.wheel.d)}px"
        style:bottom="{px(MM.wheel.fromBottom - MM.wheel.d / 2)}px"
        style:background={f.wheel}
        style:color={f.legend}
      >
        <span class="menu">MENU</span>
        <span class="r">⏭</span>
        <span class="l">⏮</span>
        <span class="b">⏯</span>
        <div class="center" style:width="{px(MM.wheel.button)}px" style:height="{px(MM.wheel.button)}px" style:background={f.center}></div>
      </div>
      <!-- 30-pin dock connector on the bottom edge — same spec.ts token the 3D body carries. -->
      <div
        class="dock"
        style:width="{px(MM.dock.w)}px"
        style:height="{px(MM.dock.h)}px"
        style:border-radius="{px(MM.dock.h) / 2}px"
      ></div>
    </div>
  </div>

  <p class="note">Same <code>spec.ts</code> tokens as the 3D studio — {MM.body.w}×{MM.body.h} mm.</p>
</main>

<style>
  main {
    position: fixed;
    inset: 0;
    display: flex;
    flex-direction: column;
    background: radial-gradient(120% 90% at 50% 0%, #fff 0%, #eef1f5 60%, #e3e7ec 100%);
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px 22px;
  }
  .back {
    font-size: 18px;
    color: #525252;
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
  .ghost {
    border: 1px solid #e0e0e0;
    background: transparent;
    border-radius: 9px;
    padding: 8px 14px;
    font-size: 12.5px;
    font-weight: 550;
  }
  .stage {
    flex: 1;
    display: grid;
    place-items: center;
  }
  .device {
    position: relative;
    box-shadow:
      inset 0 0 0 1px rgba(255, 255, 255, 0.14),
      0 22px 60px rgba(0, 0, 0, 0.22);
  }
  .screen {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    background: #050507;
    box-shadow: inset 0 0 0 2px rgba(0, 0, 0, 0.5);
  }
  .wheel {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    border-radius: 50%;
    display: grid;
    place-items: center;
    box-shadow:
      inset 0 1px 2px rgba(255, 255, 255, 0.18),
      inset 0 -2px 6px rgba(0, 0, 0, 0.25);
    font-size: 11px;
    font-weight: 600;
  }
  .wheel span {
    position: absolute;
    opacity: 0.85;
  }
  .menu { top: 10px; }
  .b { bottom: 10px; }
  .l { left: 12px; }
  .r { right: 12px; }
  .center {
    border-radius: 50%;
    box-shadow:
      inset 0 1px 2px rgba(255, 255, 255, 0.2),
      inset 0 -2px 5px rgba(0, 0, 0, 0.3);
  }
  .dock {
    position: absolute;
    left: 50%;
    bottom: 6px;
    transform: translateX(-50%);
    background: rgba(0, 0, 0, 0.55);
    box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.6);
  }
  .note {
    text-align: center;
    color: var(--muted);
    font-size: 12px;
    padding-bottom: 20px;
  }
  code {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 11px;
  }
</style>
