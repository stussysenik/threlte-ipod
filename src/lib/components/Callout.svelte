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

<HTML pointerEvents="none">
  <!-- The anchor is a zero-size point at the part centre; the dot pins there and
       the leader + card extend outward to one margin, clearing the silhouette. -->
  <div class="anchor {side}" class:show={visible}>
    <span class="dot"></span>
    <div class="line"></div>
    <div class="card">
      <b>{label}</b>
      <em>{sub}</em>
    </div>
  </div>
</HTML>

<style>
  .anchor {
    position: absolute;
    top: 0;
    left: 0;
    width: 0;
    height: 0;
    opacity: 0;
    transition: opacity 0.45s ease;
    pointer-events: none;
    font-family: inherit;
    /* Leader length: long enough to carry the card past the widest part; shrinks
       on narrow viewports where the model auto-fits smaller. */
    --leader: 78px;
  }
  .anchor.show {
    opacity: 1;
  }
  @media (max-width: 720px) {
    .anchor {
      --leader: 40px;
    }
  }

  .dot {
    position: absolute;
    top: -3px;
    left: -3px;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #0f62fe;
    box-shadow: 0 0 0 3px rgba(15, 98, 254, 0.18);
  }
  .line {
    position: absolute;
    top: 0;
    height: 1px;
    width: var(--leader);
  }
  /* Leader + card grow to the RIGHT for right-side callouts, LEFT otherwise. */
  .anchor.right .line {
    left: 0;
    background: linear-gradient(90deg, #0f62fe, rgba(15, 98, 254, 0.25));
  }
  .anchor.left .line {
    right: 0;
    background: linear-gradient(270deg, #0f62fe, rgba(15, 98, 254, 0.25));
  }

  .card {
    position: absolute;
    top: 0;
    display: flex;
    flex-direction: column;
    line-height: 1.15;
    white-space: nowrap;
    /* A faint frosted pill so the type stays legible over the coloured internals. */
    padding: 4px 9px;
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.72);
    backdrop-filter: blur(6px);
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
  }
  .anchor.right .card {
    left: var(--leader);
    transform: translateY(-50%);
  }
  .anchor.left .card {
    right: var(--leader);
    transform: translateY(-50%);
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
