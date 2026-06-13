<!--
  Callout.svelte — a part's spec label, pinned to its 3D anchor.

  Rendered inside the part's group, so the HTML overlay tracks the part as the
  spring carries it out of the assembly. Screen-space (transform={false}) keeps
  the type crisp at any zoom; opacity fades in only when the device is exploded.
-->
<script lang="ts">
  import { HTML } from '@threlte/extras';

  let {
    label,
    sub,
    side = 'right',
    visible = false
  }: { label: string; sub: string; side?: 'left' | 'right'; visible?: boolean } = $props();
</script>

<HTML pointerEvents="none" center>
  <div class="callout {side}" class:show={visible}>
    <span class="dot"></span>
    <div class="line"></div>
    <div class="card">
      <b>{label}</b>
      <em>{sub}</em>
    </div>
  </div>
</HTML>

<style>
  .callout {
    position: relative;
    display: flex;
    align-items: center;
    gap: 0;
    opacity: 0;
    transform: translateY(4px);
    transition:
      opacity 0.45s ease,
      transform 0.45s ease;
    pointer-events: none;
    white-space: nowrap;
    font-family: inherit;
  }
  .callout.show {
    opacity: 1;
    transform: translateY(0);
  }
  .callout.left {
    flex-direction: row-reverse;
  }
  .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #0f62fe;
    box-shadow: 0 0 0 3px rgba(15, 98, 254, 0.18);
    flex: none;
  }
  .line {
    width: 34px;
    height: 1px;
    background: linear-gradient(90deg, #0f62fe, rgba(15, 98, 254, 0.2));
  }
  .left .line {
    background: linear-gradient(270deg, #0f62fe, rgba(15, 98, 254, 0.2));
  }
  .card {
    display: flex;
    flex-direction: column;
    line-height: 1.15;
  }
  .left .card {
    text-align: right;
  }
  .card b {
    font-size: 12.5px;
    font-weight: 600;
    letter-spacing: -0.01em;
    color: #161616;
  }
  .card em {
    font-style: normal;
    font-size: 10.5px;
    color: #8e8e93;
  }
</style>
