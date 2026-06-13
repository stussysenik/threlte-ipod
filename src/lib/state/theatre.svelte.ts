/**
 * theatre.svelte.ts — one owner for the Theatre.js editor lifecycle.
 *
 * Theatre's editor must be initialised BEFORE <Project> calls getProject (or the
 * project demands a serialised state), so `initTheatre()` runs synchronously from
 * the Studio component's module body. The editor starts hidden — it must never
 * overlap the stage by default — and `toggleTheatre()` shows/hides it on demand.
 */
import { browser, dev } from '$app/environment';
import theatre from '@theatre/studio';

let initialised = false;

export const theatreUI = $state({ available: browser && dev, open: false });

/** Boot the editor (dev only) and immediately hide its UI. Idempotent. */
export function initTheatre(): void {
  if (!theatreUI.available || initialised) return;
  theatre.initialize();
  theatre.ui.hide();
  initialised = true;
}

/** Flip the editor's visibility. */
export function toggleTheatre(): void {
  if (!initialised) return;
  theatreUI.open = !theatreUI.open;
  if (theatreUI.open) theatre.ui.restore();
  else theatre.ui.hide();
}
